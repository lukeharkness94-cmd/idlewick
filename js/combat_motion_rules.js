/* Idlewick: combat motion, the rules (owner, 28 Nov 2026: "I want combat to feel immersive and like I'm watching a real
   fight between myself and these creatures. Consider numerous animations, smoothing etc and how each monster might react
   differently, flinch, die, move etc etc"; docs/combat-motion.md).
   This file is only data and decisions, as pure functions (no DOM, no audio, no randomness, nothing read from or written
   to the save), so Node can test them (tests/combat-motion.cjs). js/combat_motion.js draws and plays what they decide.

   - Every creature has an archetype (how its body moves) and a tier (normal, mini-boss, boss): archetypeOf.
   - Every archetype has one timings table in seconds (T.arch) that the picture and the sound both read, and the same set
     of states (STATES): idle, approach, windup, attack, recover, flinch, dodge, block, telegraph, death, dead.
   - creaturePose(arch, state, t, o) and heroPose(style, state, t, o) give the pose at time t (seconds into the state):
     plain numbers (root movement, lean, squash, head, legs, tail, wings, rotation, flash...) that the drawing turns into
     pixels. The same t always gives the same pose: no clock, no randomness.
   - stillAt(...) is the one moment each state shows under Reduce effects and reduced motion: a clear still pose.
   - plan(...) turns an engine event (a splat) into what each fighter does and when its blow lands. */
(() => {
const DQ = window.DQ, D = DQ.data || {};

/* ---------- archetypes ---------- */
const ARCH = ['biped', 'beast', 'flier', 'crawler', 'blob', 'plant', 'spirit', 'swarm', 'giant'];
const LABEL = { biped: 'Biped (humanoid)', beast: 'Quadruped beast', flier: 'Flier', crawler: 'Slitherer or crawler', blob: 'Blob', plant: 'Plant or treant',
  spirit: 'Spirit or ghost', swarm: 'Swarm or insect', giant: 'Giant' };
const STATES = ['idle', 'approach', 'windup', 'attack', 'recover', 'flinch', 'dodge', 'block', 'telegraph', 'death', 'dead'];
const HERO_STATES = ['idle', 'approach', 'track', 'windup', 'attack', 'recover', 'flinch', 'stagger', 'dodge', 'block', 'eat', 'victory', 'defeat', 'retreat'];

/* the creatures whose drawing says more than their data (looked at one by one, 28 Nov 2026) */
const BY_ID = {
  chicken: 'beast', rat: 'beast', goblin: 'biped', grubnash: 'biped', boar: 'beast', wolf: 'beast', scarecrow: 'biped', oldtusk: 'beast',
  bandit: 'biped', smuggler: 'biped', pirate: 'biped', barnacle: 'biped', bat: 'flier', icewolf: 'beast', raider: 'biped', troll: 'giant',
  frostmaw: 'giant', zombie: 'biped', skeleton: 'biped', bogsnapper: 'crawler', wraith: 'spirit', morwenna: 'biped', imp: 'flier', hound: 'beast',
  drake: 'beast', emberlord: 'biped', pyrrhax: 'beast', golem: 'giant', wyvern: 'flier', zephyrion: 'flier', voidknight: 'biped', shade: 'spirit',
  horror: 'blob', hollowking: 'biped',
  brambleback: 'beast', lanternmoth: 'flier', rilljaw: 'crawler', tattercap: 'plant', rootbound: 'plant', kelplantern: 'spirit', wreckling: 'biped',
  snowcoil: 'crawler', cairnmimic: 'crawler', rimewing: 'flier', murkbell: 'blob', reedstalker: 'swarm', siltmarionette: 'biped', ashveil: 'spirit',
  cinderloom: 'swarm', furnacemite: 'swarm', thunderloom: 'flier', galehermit: 'biped', echohusk: 'blob', paleorbit: 'spirit', threadsaint: 'spirit',
  nullbloom: 'plant', thicket_spider: 'swarm', mossback_spider: 'swarm', barrow_ghoul: 'biped', sea_hag: 'biped', reef_serpent: 'crawler',
  seal: 'crawler', giant_leech: 'crawler', fen_ghoul: 'beast', ember_wraith: 'spirit', storm_elemental: 'spirit', void_stalker: 'swarm',
  hollow_wight: 'spirit', ice_wight: 'spirit', yeti: 'giant', giant_eland: 'beast', bramble_witch: 'biped', bog_hag: 'biped', pirate_bosun: 'biped', sky_pirate: 'biped', pheasant: 'beast', magma_golem: 'giant', cloud_giant: 'giant', mudling: 'blob',
  gnarlroot: 'plant', rookmother: 'flier', brinemaw: 'swarm', lanternjack: 'biped', hoarfang: 'beast', cairnwarden: 'giant', bellringer: 'spirit',
  gallowmoth: 'flier', slagmaw: 'blob', ashmatriarch: 'flier', stormram: 'beast', cloudbreaker: 'flier',
  tw_squeak: 'biped', tw_greenknight: 'biped', tw_keeper: 'biped', tw_rimebeard: 'giant', tw_abbot: 'biped', tw_ashka: 'biped', tw_bellringer: 'biped',
  tw_shadow: 'spirit', walrus: 'crawler', elephant_seal: 'crawler'
};
/* by the data's body type, then by name: what a new creature falls into without anyone listing it */
const BODY = { humanoid: 'biped', beast: 'beast', winged: 'flier', spectral: 'spirit', clawed: 'swarm' };
const WORDS = [
  [/\b(giant|troll|ogre|golem|yeti|colossus|titan)\b/i, 'giant'],
  [/\b(serpent|snake|coil|leech|worm|eel|seal|slug)s?\b/i, 'crawler'],
  [/\b(spider|mite|beetle|ant|wasp|swarm|crab|scorpion|mantis|locust)s?\b/i, 'swarm'],
  [/\b(slime|ooze|blob|mud|jelly|horror)\b/i, 'blob'],
  [/\b(root|bramble|bloom|treant|thorn|vine|shroom|fungus|tree)s?\b/i, 'plant'],
  [/\b(ghost|wraith|shade|wight|spirit|spectre|phantom|wisp|elemental)s?\b/i, 'spirit'],
  [/\b(bat|moth|wyvern|drake|dragon|roc|harpy|hawk|crow|rook|eagle|owl|imp)s?\b/i, 'flier'],
  [/\b(wolf|hound|boar|bear|deer|rat|fox|goat|ram|ox|bull|cat|lynx|hare|rabbit|sheep|elk|moose|bison|buffalo|yak)s?\b/i, 'beast'],
];
const tierOf = m => !m ? 'normal' : m.boss ? 'boss' : m.mini ? 'mini' : 'normal';
/* the camera (owner, 29 Nov 2026: "have the character and smaller animals appear a little larger and only when a large
   boss comes do we have him appear small again"): an ordinary creature no taller than CLOSE.maxH metres is fought in
   close-up, the whole stage one whole step larger (CLOSE.step) and small creatures never under CLOSE.floor of the
   hero's scale; bosses, mini-bosses, tower floors and anything taller keep the wide stage so they tower */
const CLOSE = { maxH: 2.4, step: 1, floor: .5 };
/* one pixel size on the stage (owner, 5 Dec 2026): the hero is one hand-drawn 72 x 96 figure, three art pixels to its
   24 x 32 logical pixel, fought at 1x or 2x of it. The stage's scale (page px per logical hero px) is therefore 3 or 6:
   the stylesheet's --k for the window and the camera (3 to 6) is snapped to the nearer, a tie going up (4 -> 6, owner
   5 Dec 2026: laptops fight one size up and crop more of the scene rather than shrink the fighters). A creature's scale is then a whole multiple of the hero's art pixel (pixelUnit: 1 or 2 page px), so its
   drawing, made at scale / unit times the detail, shows its pixels at the hero's size. */
const HERO_UNIT = 3;
const heroStageK = cssK => ((+cssK || 4) < 4 ? 3 : 6);
const pixelUnit = k => Math.max(1, Math.round((+k || HERO_UNIT) / HERO_UNIT));
const snapFoeScale = (s, k, drawn = 0, maxPx = Infinity) => { const u = pixelUnit(k); let v = Math.max(u, Math.round(s / u) * u);
  if (v > s && drawn && v * drawn > maxPx) v -= u; return Math.max(u, v); };
/* a boss painted at its exact height (owner, 13 Dec 2026: "Paint each boss at its exact height"): bosses, mini-bosses
   and tower floors are not snapped to a whole step (one step moves a 60-row drawing by about a sixth); their drawing is
   painted at a fractional detail instead, Fd fine pixels a design pixel, to a 32nd, and shown at the hero's pixel
   (`unit` page px each), so it stands within a pixel or two of its real height. `s` is the wanted scale in page px a
   design pixel (DQ.stageScale with exact); the stage's cap (maxPx) still wins, and Fd is never under DETAIL.min (a
   drawing painted far coarser than its design would lose its face). */
const DETAIL = { step: 32, min: .75 };
const exactTier = m => tierOf(m) !== 'normal';
const foeDetail = (s, k, drawn = 0, maxPx = Infinity) => { const u = pixelUnit(k), q = DETAIL.step; let d = Math.round((+s || u) / u * q) / q;
  while (d > DETAIL.min && drawn && d * u * drawn > maxPx + 1e-9) d -= 1 / q; return Math.max(DETAIL.min, d); };
const closeUp = (m, size) => !!m && tierOf(m) === 'normal' && !!size && size.h <= CLOSE.maxH;
const archetypeOf = (m, data = D) => {
  if (!m) return { arch: 'biped', tier: 'normal', by: 'default' };
  const id = String(m.id || ''), tier = tierOf(m);
  if (BY_ID[id]) return { arch: BY_ID[id], tier, by: 'id' };
  /* a tower's floor fights as the creature it is made from */
  const base = m.base && data.MON && data.MON[m.base]; if (base && base !== m) return { arch: archetypeOf(base, data).arch, tier, by: 'base' };
  const name = String(m.name || id), words = id.replace(/_/g, ' ');
  for (const [re, a] of WORDS) if (re.test(name) || re.test(words)) return { arch: a, tier, by: 'name' };
  const ex = data.EXTRA_CREATURES && data.EXTRA_CREATURES[id], body = (ex && ex.body) || m.body;
  /* game birds walk: a hunting animal with wings is a beast on the ground */
  if (m.hl != null && body === 'winged') return { arch: 'beast', tier, by: 'body' };
  if (body && BODY[body]) return { arch: BODY[body], tier, by: 'body' };
  return { arch: m.hl != null ? 'beast' : 'biped', tier, by: 'default' };
};
/* casters and slingers fight from where they stand: a bolt or a stone crosses to the hero */
const CASTER = /hexer|witch|hag\b|cultist|shaman|mage|sorcer|abbot|keeper|elemental|morwenna|kelplantern|murkbell|paleorbit|threadsaint|ashveil|bellringer|galehermit|storm/i;
const SLINGER = /slinger|archer|bow/i;
const attackKind = (m, arch) => { const s = String((m && (m.id + ' ' + m.name)) || '');
  if (SLINGER.test(s)) return 'sling'; if (CASTER.test(s)) return 'cast';
  return { biped: 'swing', beast: 'bite', flier: 'dive', crawler: 'strike', blob: 'slam', plant: 'lash', spirit: 'swoop', swarm: 'scuttle', giant: 'smash' }[arch] || 'swing'; };
/* who can block a missed blow (raise a shield or a forearm) instead of dodging it */
const BLOCKERS = /knight|warden|golem|cairn|raider|kobold|skeleton|emberlord|rimebeard|hollowking|greenknight|bosun/i;

/* ---------- the timings, in seconds: the picture and the sound both read these ---------- */
/* per archetype: breath (one idle cycle), windup, strike (the blow until it lands), recover, flinch, dodge, block,
   approach (walking, flying or oozing in), telegraph (one cycle of the boss's tell, it loops), death (to lying still),
   land (into the death, when the body hits the ground: the thud) */
const T = {
  arch: {
    biped:   { breath: 3.0, windup: .34, strike: .14, recover: .42, flinch: .34, dodge: .38, block: .36, approach: .80, telegraph: .90, death: 1.15, land: .78 },
    beast:   { breath: 2.4, windup: .30, strike: .12, recover: .40, flinch: .32, dodge: .36, block: .34, approach: .70, telegraph: .80, death: 1.30, land: .62 },
    flier:   { breath: 1.4, windup: .30, strike: .14, recover: .46, flinch: .30, dodge: .34, block: .32, approach: .90, telegraph: .70, death: 1.10, land: .70 },
    crawler: { breath: 2.8, windup: .38, strike: .12, recover: .44, flinch: .30, dodge: .34, block: .34, approach: 1.0, telegraph: .90, death: 1.20, land: .50 },
    blob:    { breath: 1.6, windup: .40, strike: .16, recover: .40, flinch: .34, dodge: .36, block: .34, approach: .90, telegraph: .80, death: .95, land: .30 },
    plant:   { breath: 3.6, windup: .44, strike: .16, recover: .48, flinch: .36, dodge: .40, block: .36, approach: .90, telegraph: 1.0, death: 1.40, land: 1.0 },
    spirit:  { breath: 2.2, windup: .38, strike: .14, recover: .46, flinch: .32, dodge: .34, block: .30, approach: 1.0, telegraph: .80, death: 1.30, land: 0 },
    swarm:   { breath: .90, windup: .26, strike: .10, recover: .36, flinch: .26, dodge: .30, block: .30, approach: .60, telegraph: .70, death: 1.00, land: .30 },
    giant:   { breath: 3.6, windup: .52, strike: .18, recover: .56, flinch: .40, dodge: .44, block: .42, approach: 1.20, telegraph: 1.10, death: 1.60, land: 1.10 }
  },
  /* a mini-boss and a boss move like their archetype, bigger, slower and heavier; a boss's death is long */
  tier: { normal: { time: 1, amp: 1, death: 1 }, mini: { time: 1.15, amp: 1.15, death: 1.25 }, boss: { time: 1.3, amp: 1.3, death: 1.6 } },
  /* the creature's blow lands where the engine has always shown it (its splat delay 0.9 s - 0.18 s + 0.39 s) */
  foeImpact: 1.11,
  /* the hero, per way of fighting: from the moment the engine strikes (0) */
  hero: {
    slash: { windup: [0, .22], strike: [.22, .39], follow: [.39, .52], recover: [.52, .84], impact: .39, step: [.04, .30], back: [.52, .84], swish: .22 },
    stab:  { windup: [0, .24], strike: [.24, .39], follow: [.39, .48], recover: [.48, .80], impact: .39, step: [.06, .34], back: [.48, .80], swish: .26 },
    crush: { windup: [0, .30], strike: [.30, .48], follow: [.48, .62], recover: [.62, .98], impact: .48, step: [.06, .40], back: [.62, .98], swish: .32 },
    bow:   { windup: [0, .30], strike: [.30, .42], follow: [.42, .56], recover: [.56, .88], release: .42, flight: 260, impactMin: .53 },
    staff: { windup: [0, .20], strike: [.20, .36], follow: [.36, .56], recover: [.56, .88], release: .36, flight: 200, impactMin: .46 },
    /* the three newer kinds (5 Dec 2026, js/weapon_kinds.js) keep the bow's and the staff's phases exactly: a throw and a
       crossbow shot loose when an arrow would, a wand flicks when a staff releases, so no blow lands at a new time */
    throw:    { windup: [0, .30], strike: [.30, .42], follow: [.42, .56], recover: [.56, .88], release: .42, flight: 260, impactMin: .53 },
    crossbow: { windup: [0, .30], strike: [.30, .42], follow: [.42, .56], recover: [.56, .88], release: .42, flight: 260, impactMin: .53 },
    wand:     { windup: [0, .20], strike: [.20, .36], follow: [.36, .56], recover: [.56, .88], release: .36, flight: 200, impactMin: .46 },
    /* reactions: from the creature's blow landing (flinch, stagger) or before it (dodge, block start this early) */
    flinch: .34, stagger: .66, dodgeLead: .18, dodge: .52, blockLead: .16, block: .50,
    eat: { total: .80, mouth: .28, bite: .34, lower: .62, sparkle: [.34, .95] },
    approach: .72, victory: 1.0, defeat: 1.5, defeatLand: 1.05, retreat: .62, blink: [2.6, 6.4]
  },
  /* sizes of the moves, in sprite pixels at the fighter's own drawing (scaled by the tier's amp) */
  gap: { melee: 10, ranged: 26, magic: 24 },
  /* the stage waits this long after the killing blow before it shows the next creature: the death plays out */
  deathHold: { normal: 1.15, mini: 1.5, boss: 1.9 },
  /* and never less than the creature's own death plus a moment lying still (stage 10: a giant's 1.6 s fall was cut off by
     the 1.15 s hold, so the next one walked in before it lay down) */
  lie: .5
};
const timesOf = (arch, tier = 'normal') => { const a = T.arch[arch] || T.arch.biped, k = T.tier[tier] || T.tier.normal, o = {};
  for (const n in a) o[n] = +(a[n] * (n === 'death' || n === 'land' ? k.death : n === 'breath' ? 1 : k.time)).toFixed(3); return o; };

/* ---------- easing and keyframes ---------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const EASE = { lin: k => k, in: k => k * k, out: k => 1 - (1 - k) * (1 - k), io: k => k < .5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k),
  in3: k => k * k * k, out3: k => 1 - (1 - k) ** 3, back: k => { const c = 1.6; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; }, hold: () => 0, step: k => k >= 1 ? 1 : 0 };
const lerp = (a, b, k) => a + (b - a) * k;
/* the neutral pose: nothing moved */
const ZERO = { x: 0, y: 0, lean: 0, sx: 1, sy: 1, hx: 0, hy: 0, legs: 0, tx: 0, ty: 0, wing: 0, arm: 0, rot: 0, piv: 0, flip: 0, alpha: 1, flash: 0, tint: 0, dissolve: 0, scatter: 0, shadow: 1, kneel: 0 };
const NUMS = Object.keys(ZERO);
/* keys: [[fraction, {params}, ease into it], ...]; params missing from a key keep the previous key's value */
const keyed = (keys, k) => {
  const full = []; let prev = { ...ZERO }; for (const [at, p, e] of keys) { prev = { ...prev, ...p }; full.push([at, prev, e || 'io']); }
  let i = 0; while (i < full.length - 2 && full[i + 1][0] <= k) i++;
  const [t0, a] = full[i], [t1, b, e] = full[Math.min(i + 1, full.length - 1)]; const f = t1 > t0 ? (EASE[e] || EASE.io)(clamp((k - t0) / (t1 - t0))) : 1, o = {};
  for (const n of NUMS) o[n] = lerp(a[n], b[n], f); return o; };
const add = (p, q) => { const o = { ...p }; for (const n in q) o[n] = (n === 'sx' || n === 'sy' || n === 'alpha' || n === 'shadow') ? (o[n] ?? 1) * q[n] : (o[n] || 0) + q[n]; return o; };
const TAU = Math.PI * 2;
/* a smooth deterministic wobble from a number (a tremor that never draws from Math.random) */
const wob = (t, f, ph = 0) => Math.sin(t * f * TAU + ph) * .6 + Math.sin(t * f * 2.31 * TAU + ph * 1.7) * .4;

/* ---------- creatures ---------- */
/* o: { reach: sprite px forward to touch the hero, w: weight of the hit taken (1 normal .. 2.4 a killing blow), amp, kind } */
const idlePose = (arch, t, tm, amp = 1) => {
  const b = tm.breath, s = Math.sin(t / b * TAU), c = Math.cos(t / b * TAU);
  switch (arch) {
    case 'beast': { const flick = Math.max(0, Math.sin(t / 3.1 * TAU)) ** 10; return { sy: 1 + .025 * s, hy: .6 * s, ty: -1.5 * flick, tx: .8 * flick, lean: .2 * s }; }
    case 'flier': { const beat = Math.sin(t / .42 * TAU); return { y: 2 * Math.sin(t / b * TAU), wing: 2.2 * beat, sy: 1 + .02 * beat, hy: .4 * c }; }
    case 'crawler': return { sx: 1 + .03 * s, hx: .8 * Math.sin(t / b * 2 * TAU), hy: .5 * c, tx: -.8 * s };
    case 'blob': return { sy: 1 + .07 * s, sx: 1 - .05 * s };
    case 'plant': return { lean: 1.2 * s, hx: .5 * c, sy: 1 + .01 * c };
    case 'spirit': return { y: 2.2 * s, lean: .8 * c, alpha: .88 + .1 * c };
    case 'swarm': return { legs: .9 * Math.sin(t / .24 * TAU), x: .5 * wob(t, .7), hy: .4 * Math.sin(t / .31 * TAU) };
    case 'giant': return { sy: 1 + .02 * s, lean: .5 * s, hy: .5 * s, arm: 2 * s };
    default: return { sy: 1 + .02 * s, lean: .3 * s, hy: .4 * s, arm: 1.5 * c };
  }
};
/* the windup, the blow and the recovery are one movement, keyed over windup + strike + recover; contact is the end of
   the strike */
const attackKeys = (arch, kind, R, A, H = 0) => {
  const r = R, a = A, dip = H * .5; /* a flier dives from its height to the hero's chest */
  if (kind === 'cast' || kind === 'sling') return [[0, {}], [.55, { lean: -2 * a, y: arch === 'spirit' || arch === 'flier' ? 2 : 0, arm: -10 * a, sy: 1.04, flash: kind === 'cast' ? .35 : 0 }, 'out'], [.7, { lean: 2.5 * a, arm: 16 * a, sy: .97, x: 1.5, flash: 0 }, 'in'], [1, {}, 'io']];
  switch (arch) {
    case 'beast': return [[0, {}], [.5, { x: -2 * a, sy: .9, sx: 1.06, lean: -1.2 * a, hy: 1.5, legs: -.8 }, 'out'], [.58, { x: r * .5, y: 2 * a, lean: 1 * a, hy: -1, legs: 1.5 }, 'in'], [.7, { x: r, y: 0, sy: 1.02, sx: 1.04, lean: 2 * a, hx: 2.5 * a, hy: 1.5, legs: .5 }, 'out'], [.82, { x: r * .6, hx: 0, hy: 0, lean: .5 }, 'io'], [1, {}, 'io']];
    case 'flier': return [[0, {}], [.5, { y: 6 * a, x: -3 * a, wing: 4, lean: -2 * a, sy: 1.04 }, 'out'], [.7, { y: -dip, x: r, wing: -3.5, lean: 3 * a, hx: 2 * a }, 'in'], [.85, { y: 4 * a, x: r * .3, wing: 2.5, hx: 0, lean: 0 }, 'out'], [1, {}, 'io']];
    case 'crawler': return [[0, {}], [.55, { x: -3 * a, sx: .8, sy: 1.12, hy: -3 * a, hx: -2 * a, lean: -2 * a }, 'out'], [.7, { x: r, sx: 1.22, sy: .92, hy: 1, hx: 4 * a, lean: 2 * a }, 'in3'], [.84, { x: r * .5, sx: 1.05, hx: 1 }, 'out'], [1, {}, 'io']];
    case 'blob': return [[0, {}], [.5, { sy: .72, sx: 1.22, x: -1 }, 'out'], [.6, { sy: 1.25, sx: .84, y: 9 * a, x: r * .5 }, 'out'], [.7, { sy: .7, sx: 1.3, y: 0, x: r }, 'in'], [.82, { sy: 1.08, sx: .95, x: r * .7 }, 'out'], [1, {}, 'io']];
    case 'plant': return [[0, {}], [.55, { lean: -5 * a, hx: -2 * a, sy: 1.04, arm: -18 * a }, 'out'], [.7, { lean: 6 * a, hx: 4 * a, hy: 2, x: r * .55, arm: 24 * a }, 'in3'], [.84, { lean: 2 * a, hx: 1, x: r * .3, arm: 6 }, 'out'], [1, {}, 'io']];
    case 'spirit': return [[0, {}], [.5, { y: 9 * a, x: -2, lean: -2.5 * a, alpha: .7 }, 'out'], [.7, { y: 3, x: r, lean: 3 * a, alpha: 1, sx: 1.08, sy: .94 }, 'in'], [.85, { y: 6, x: r * .4, alpha: .85 }, 'out'], [1, {}, 'io']];
    case 'swarm': return [[0, {}], [.45, { x: -2 * a, sy: .9, legs: 1.5 }, 'out'], [.55, { x: r * .4, legs: -1.5 }, 'lin'], [.62, { x: r * .7, legs: 1.5, y: 2 }, 'lin'], [.7, { x: r, legs: -1, y: 0, hx: 2.5 * a, hy: 1 }, 'in'], [.84, { x: r * .5, hx: 0, legs: 1 }, 'out'], [1, {}, 'io']];
    case 'giant': return [[0, {}], [.55, { lean: -3 * a, arm: -30 * a, sy: 1.05, x: -1 }, 'out'], [.7, { lean: 4.5 * a, arm: 34 * a, sy: .93, x: r * .8, legs: 1.2, hy: 2 }, 'in3'], [.8, { lean: 3.5 * a, arm: 30 * a, sy: .95, x: r * .8 }, 'hold'], [.9, { lean: 1, arm: 6, x: r * .4, sy: 1, legs: .3 }, 'io'], [1, {}, 'io']];
    /* a biped: weight back and the arm up, then a skipping step in (the front foot reaches, the body rides up a pixel), the blow, a step back */
    default: return [[0, {}], [.55, { x: -1.5, lean: -2.5 * a, arm: -24 * a, sy: 1.03, legs: -1.4 }, 'out'], [.6, { x: r * .3, y: 1.5, legs: .4, sy: 1.02 }, 'in'], [.64, { x: r * .62, y: 1, legs: 2.6 }, 'lin'], [.7, { x: r, y: 0, lean: 3 * a, arm: 30 * a, sy: .95, legs: 2.8, hx: 1 }, 'out'], [.8, { x: r * .7, legs: 1.6, lean: 1.5, arm: 14 }, 'io'], [.9, { x: r * .3, y: .8, legs: -.8, lean: .4, arm: 4 }, 'io'], [1, {}, 'io']];
  }
};
const flinchKeys = (arch, w, a) => {
  const k = Math.min(2.6, w || 1), kb = arch === 'giant' ? .45 : arch === 'blob' ? .8 : 1;
  switch (arch) {
    case 'blob': return [[0, { flash: 1 }], [.18, { sy: .78, sx: 1.18, x: -1.5 * k, flash: .4 }, 'out'], [.5, { sy: 1.08, sx: .94, flash: 0 }, 'io'], [1, {}, 'io']];
    case 'spirit': return [[0, { flash: 1, alpha: .5 }], [.2, { x: -3 * k, y: 2 * k, alpha: .45, lean: -2, flash: .3 }, 'out'], [.45, { alpha: .9, flash: 0 }, 'io'], [1, {}, 'io']];
    case 'flier': return [[0, { flash: 1 }], [.2, { x: -3 * k, y: 4 * k, wing: 3, lean: -2.5 * k, flash: .3 }, 'out'], [.6, { y: 1 * k, wing: -1, flash: 0 }, 'io'], [1, {}, 'io']];
    case 'plant': return [[0, { flash: 1 }], [.22, { lean: -4 * k, hx: -1.5 * k, flash: .3 }, 'out'], [.55, { lean: 1.2 * k, flash: 0 }, 'io'], [1, {}, 'io']];
    case 'swarm': return [[0, { flash: 1 }], [.15, { x: -3 * k, legs: 2, sy: .88, flash: .3 }, 'out'], [.45, { x: -1 * k, legs: -1.5, sy: 1, flash: 0 }, 'io'], [1, {}, 'io']];
    case 'crawler': return [[0, { flash: 1 }], [.2, { x: -2 * k, sx: .86, sy: 1.08, hx: -2 * k, hy: -1.5, flash: .3 }, 'out'], [.55, { sx: 1.02, sy: 1, flash: 0 }, 'io'], [1, {}, 'io']];
    default: return [[0, { flash: 1 }], [.2, { x: -2.2 * k * kb, lean: -2.2 * k * kb, hx: -1.2 * k, hy: -.8 * k, sy: .96, legs: -.5, flash: .3 }, 'out'], [.55, { x: -.6 * k * kb, lean: .6 * kb, sy: 1.01, flash: 0 }, 'io'], [1, {}, 'io']];
  }
};
const dodgeKeys = (arch, a, block) => {
  if (block) return [[0, {}], [.3, { arm: -26 * a, lean: -1.5, x: -1, sy: .97 }, 'out'], [.45, { arm: -26 * a, lean: -2.2, x: -2, flash: .25 }, 'out'], [.7, { arm: -20 * a, flash: 0 }, 'hold'], [1, {}, 'io']];
  switch (arch) {
    case 'beast': return [[0, {}], [.18, { sy: .9, legs: -1 }, 'out'], [.45, { x: -7 * a, y: 5 * a, sy: 1.04, lean: -1.5, legs: 1 }, 'out'], [.7, { x: -6 * a, y: 0, sy: .94, legs: 0 }, 'in'], [1, {}, 'io']];
    case 'flier': return [[0, {}], [.4, { y: 10 * a, x: -4 * a, wing: 4, lean: -2 }, 'out'], [1, {}, 'io']];
    case 'crawler': return [[0, {}], [.35, { x: -5 * a, sx: .8, sy: 1.12, hy: -2 }, 'out'], [1, {}, 'io']];
    case 'blob': return [[0, {}], [.3, { sy: .8, sx: 1.15, x: -2 }, 'out'], [.55, { sy: 1.15, sx: .9, x: -6 * a, y: 5 }, 'out'], [.75, { sy: .9, sx: 1.08, y: 0, x: -5 * a }, 'in'], [1, {}, 'io']];
    case 'plant': return [[0, {}], [.35, { lean: -7 * a, hx: -3 }, 'out'], [1, {}, 'io']];
    case 'spirit': return [[0, {}], [.2, { alpha: .25, x: -2 }, 'out'], [.5, { alpha: .2, x: -7 * a, y: 3 }, 'io'], [.75, { alpha: .9 }, 'io'], [1, {}, 'io']];
    case 'swarm': return [[0, {}], [.3, { x: -8 * a, legs: 2, y: 1 }, 'out'], [.45, { legs: -2 }, 'lin'], [1, {}, 'io']];
    case 'giant': return [[0, {}], [.4, { lean: -3, x: -2, arm: -20 }, 'out'], [1, {}, 'io']];
    default: return [[0, {}], [.18, { legs: -1, sy: .96 }, 'out'], [.42, { x: -6 * a, lean: -3, legs: 1.2, sy: 1 }, 'out'], [.7, { x: -5 * a, lean: -1, legs: -.6 }, 'io'], [1, {}, 'io']];
  }
};
/* death to stillness; piv: where it turns (-1 the rear foot, 0 the middle, 1 the front foot); rot in degrees, positive
   tips it backwards (away from the hero) */
/* seconds the stage holds the next creature back after a death: the tier's hold, or the death itself and a beat lying still */
const holdFor = (tier, times) => Math.max(T.deathHold[tier] || T.deathHold.normal, ((times && times.death) || 0) + T.lie);
const deathKeys = (arch, a, land, H = 0) => {
  const L = land;
  switch (arch) {
    /* a beast: the blow rocks it, the front legs go, then the back, and it drops onto its side; the head sinks last */
    case 'beast': return [[0, { flash: 1 }], [.12, { x: -2, lean: -2, flash: .3, legs: -1 }, 'out'], [L * .6, { kneel: .45, lean: 1.5, hy: 2, legs: 0, flash: 0 }, 'io'], [L, { kneel: .92, lean: 0, rot: 9, piv: -1, sx: 1.06, hy: 3, tint: .12 }, 'in'], [L + .07, { kneel: .85, y: 1 }, 'out'], [L + .14, { kneel: .92, y: 0 }, 'in'], [.8, { hy: 4.5, tint: .25 }, 'io'], [1, { kneel: .92, rot: 9, hy: 4.5, tint: .3, shadow: 1.25 }, 'io']];
    /* a flier: the wings stop, it drops out of the air, bounces once and lies crumpled */
    case 'flier': return [[0, { flash: 1, y: H }], [.12, { y: H + 4, x: -3, wing: 4, flash: .3 }, 'out'], [L, { y: 0, x: -5, wing: -2.5, rot: 16, piv: 0, flash: 0, sy: .92 }, 'in'], [L + .06, { y: 1.5, rot: 22 }, 'out'], [L + .13, { y: 0, rot: 24, kneel: .55, sy: .9 }, 'in'], [1, { rot: 24, kneel: .6, wing: -2.5, tint: .3, sy: .9 }, 'io']];
    case 'crawler': return [[0, { flash: 1 }], [.15, { sx: .8, sy: 1.15, hy: -3, flash: .2 }, 'out'], [L, { sx: 1.15, sy: .7, hy: 2, hx: 1, flash: 0 }, 'in'], [L + .1, { sy: .78 }, 'out'], [1, { sx: 1.18, sy: .66, tint: .3, flip: 0 }, 'io']];
    case 'blob': return [[0, { flash: 1 }], [.2, { sy: 1.2, sx: .86, flash: .3 }, 'out'], [L, { sy: .3, sx: 1.6, flash: 0 }, 'in3'], [L + .1, { sy: .38, sx: 1.5 }, 'out'], [1, { sy: .26, sx: 1.7, tint: .35, alpha: .85 }, 'io']];
    case 'plant': return [[0, { flash: 1 }], [.15, { lean: -3, flash: .3 }, 'out'], [.3, { lean: 2, flash: 0 }, 'io'], [L, { rot: 90, piv: -1, lean: 0 }, 'in3'], [L + .06, { rot: 82 }, 'out'], [L + .14, { rot: 90 }, 'in'], [1, { rot: 90, tint: .35 }, 'io']];
    case 'spirit': return [[0, { flash: 1, y: H }], [.15, { y: H + 3, flash: .6 }, 'out'], [.85, { dissolve: 1, y: H + 8, alpha: .9, flash: 0 }, 'in'], [1, { dissolve: 1, alpha: 0, y: H + 10 }, 'io']];
    case 'swarm': return [[0, { flash: 1 }], [.12, { y: 6, flash: .3 }, 'out'], [L, { y: 0, flip: 1, flash: 0, legs: 2 }, 'in'], [L + .08, { legs: -2 }, 'lin'], [L + .16, { legs: 1.5 }, 'lin'], [.62, { legs: 0, scatter: 0 }, 'lin'], [1, { scatter: 1, alpha: 0 }, 'in']];
    /* a giant and a biped crumple rather than topple like a plank (stage 10, owner, 29 Nov 2026: "lying-down death poses"):
       the knees fold and stay folded, the body goes over backwards a little short of flat (the bent legs hold it up), the
       head lolls back, the arm flops out, and the body settles a touch squashed into the ground */
    case 'giant': return [[0, { flash: 1 }], [.14, { x: -3, lean: -3, flash: .3 }, 'out'], [.4, { x: -1, kneel: .55, lean: 2.5, legs: -1.2, hy: 1, arm: 16, flash: 0 }, 'io'], [.52, { kneel: .6, lean: 1.5, tint: .05 }, 'hold'], [L, { rot: 82, piv: -1, kneel: .72, lean: -2, hy: 2.5, arm: 40, sy: .94 }, 'in3'], [L + .06, { rot: 76, y: 1.5, arm: 48 }, 'out'], [L + .12, { rot: 82, y: 0, arm: 40 }, 'in'], [1, { rot: 82, kneel: .72, lean: -2, hy: 3, arm: 40, sy: .92, tint: .3, shadow: 1.3 }, 'io']];
    default: return [[0, { flash: 1 }], [.14, { x: -2, lean: -3, flash: .3 }, 'out'], [.34, { kneel: .55, legs: -1, lean: 2, hy: 1, arm: 18, flash: 0 }, 'io'], [L, { rot: 84, piv: -1, kneel: .7, lean: -2, hy: 2.5, arm: 40, sy: .94 }, 'in3'], [L + .07, { rot: 78, y: 1, arm: 46 }, 'out'], [L + .14, { rot: 84, y: 0, arm: 38 }, 'in'], [1, { rot: 84, kneel: .7, lean: -2, hy: 3, arm: 38, sy: .92, tint: .3, shadow: 1.2 }, 'io']];
  }
};
const approachKeys = (arch, from) => {
  switch (arch) {
    case 'flier': return [[0, { x: -from, y: 10 }], [1, { x: 0, y: 0 }, 'out']];
    case 'spirit': return [[0, { x: -from * .6, alpha: 0, y: 6 }], [1, { x: 0, alpha: 1, y: 0 }, 'out']];
    case 'plant': return [[0, { sy: .05, alpha: 1 }], [.7, { sy: 1.08 }, 'out'], [1, { sy: 1 }, 'io']];
    case 'blob': return [[0, { x: -from }], [.25, { x: -from * .66, y: 6, sy: 1.15, sx: .9 }, 'out'], [.4, { x: -from * .4, y: 0, sy: .8, sx: 1.15 }, 'in'], [.65, { x: -from * .14, y: 5, sy: 1.12, sx: .92 }, 'out'], [.8, { x: 0, y: 0, sy: .85, sx: 1.12 }, 'in'], [1, {}, 'io']];
    default: return [[0, { x: -from }], [1, { x: 0 }, 'out']];
  }
};
const telegraphKeys = (arch, a) => [[0, {}], [.3, { lean: -2.5 * a, sy: 1.06, sx: .98, tint: 0, flash: .35, arm: -18 * a, hy: -1.5, y: arch === 'flier' || arch === 'spirit' ? 4 : 0 }, 'out'], [.6, { lean: -2 * a, sy: 1.05, flash: .1, arm: -14 * a }, 'io'], [1, {}, 'io']];

/* the attack keys are written on one clock: the windup ends at .55, the blow lands at .7, the recovery ends at 1; this
   maps seconds into it from the archetype's own windup, strike and recover times */
const CONTACT = .7, WOUND = .55;
const attackClock = (t, tm) => { if (t <= tm.windup) return WOUND * clamp(t / tm.windup); const s = t - tm.windup; if (s <= tm.strike) return WOUND + (CONTACT - WOUND) * (s / tm.strike);
  return Math.min(1, CONTACT + (1 - CONTACT) * ((s - tm.strike) / tm.recover)); };
/* the creature's pose: t is seconds into the state; o.reach sprite px forward to the hero; o.w the hit's weight */
const creaturePose = (arch, state, t, o = {}) => {
  const tier = o.tier || 'normal', tm = o.times || timesOf(arch, tier), a = (T.tier[tier] || T.tier.normal).amp * (o.amp || 1), idle = idlePose(arch, o.idleT != null ? o.idleT : t, tm, a);
  /* fliers and spirits keep off the ground: H sprite px (the stage works it out from the real hover height) */
  const H = arch === 'flier' || arch === 'spirit' ? (o.hover != null ? o.hover : arch === 'flier' ? 8 : 3) : 0, up = { y: H, shadow: arch === 'flier' ? .7 : arch === 'spirit' ? .55 : 1 };
  const walk = (k, n) => ({ legs: 1.3 * Math.sin(k * n * Math.PI), hy: .7 * Math.abs(Math.sin(k * n * Math.PI)), y: arch === 'swarm' || arch === 'crawler' ? 0 : .6 * Math.abs(Math.sin(k * n * Math.PI)) });
  switch (state) {
    case 'idle': return add(add(ZERO, idle), H ? up : {});
    case 'approach': { const k = clamp(t / tm.approach), p = keyed(approachKeys(arch, o.from || 40), k); const g = arch === 'flier' ? { wing: 2.5 * Math.sin(t / .2 * TAU) } : arch === 'spirit' || arch === 'plant' || arch === 'blob' ? {} : walk(k, 6);
      return add(add(p, g), H ? up : {}); }
    case 'windup': case 'attack': case 'recover': {
      /* one movement: windup + strike + recover; t counts from the start of the windup */
      const k = attackClock(t, tm), keys = attackKeys(arch, o.kind || 'swing', o.reach || 8, a, H);
      return add(add(keyed(keys, k), arch === 'flier' ? { wing: 1.5 * Math.sin(t / .16 * TAU) } : {}), H ? up : {}); }
    case 'flinch': { const k = clamp(t / tm.flinch); return add(add(keyed(flinchKeys(arch, o.w || 1, a), k), arch === 'flier' ? { wing: idle.wing } : {}), H ? up : {}); }
    case 'dodge': case 'block': { const k = clamp(t / (state === 'block' ? tm.block : tm.dodge)); return add(add(keyed(dodgeKeys(arch, a, state === 'block'), k), arch === 'flier' ? { wing: idle.wing } : {}), H ? up : {}); }
    case 'telegraph': { const k = (t % tm.telegraph) / tm.telegraph, base = keyed(telegraphKeys(arch, a), k); return add(add(base, { x: .6 * wob(t, 7), wing: arch === 'flier' ? idle.wing : 0 }), H ? up : {}); }
    case 'death': case 'dead': { const len = tm.death, k = state === 'dead' ? 1 : clamp(t / len), land = clamp(tm.land / len, .05, .95), p = keyed(deathKeys(arch, a, land, H), k);
      /* a boss's last breaths are a tremor that stops */
      if (state === 'death' && k < land && tier !== 'normal') return add(p, { x: .7 * wob(t, 9) * (1 - k / land) });
      return p; }
  }
  return { ...ZERO };
};
/* the creature's still pose for each state under Reduce effects: the moment that says what it is doing */
const STILL = { idle: 0, approach: 1, flinch: .2, dodge: .45, block: .45, telegraph: .3, death: 1, dead: 1 };
const stillAt = (arch, state, tier = 'normal') => { const tm = timesOf(arch, tier);
  if (state === 'windup' || state === 'attack' || state === 'recover') return tm.windup + tm.strike; /* the blow, landing */
  return (STILL[state] ?? 0) * stateLen(arch, state, tier); };
const stateLen = (arch, state, tier = 'normal') => { const tm = timesOf(arch, tier);
  return { idle: tm.breath, approach: tm.approach, windup: tm.windup + tm.strike + tm.recover, attack: tm.windup + tm.strike + tm.recover, recover: tm.windup + tm.strike + tm.recover, flinch: tm.flinch,
    dodge: tm.dodge, block: tm.block, telegraph: tm.telegraph, death: tm.death, dead: 0 }[state] ?? 0; };

/* ---------- the hero ---------- */
/* the way the hero fights from what they hold: slash (swords, cutlasses), stab (daggers), crush (warhammers), bow, staff,
   and the newer kinds: throw (throwing knives), crossbow, wand */
const KIND_MOVE = { knives: 'throw', crossbow: 'crossbow', wand: 'wand' };
const SHOOTS = new Set(['bow', 'staff', 'throw', 'crossbow', 'wand']);
const heroMove = (weapon, data = D) => { const it = weapon && data.ITEMS && data.ITEMS[weapon];
  if (!it) return 'slash'; if (KIND_MOVE[it.wtype]) return KIND_MOVE[it.wtype]; if (it.style === 'ranged') return 'bow'; if (it.style === 'magic') return 'staff';
  const t = it.wtype || (/dagger/.test(weapon) ? 'dagger' : /hammer/.test(weapon) ? 'hammer' : 'sword'); return t === 'dagger' ? 'stab' : t === 'hammer' ? 'crush' : 'slash'; };
/* hero poses in the work rig's body coordinates (24 x 32 profile, facing right): hx, hy the weapon hand, a the weapon's
   angle (deg, 0 points ahead, -90 straight up), nx, ny the near hand, x the root (hero px forward), lean (px at the head),
   step (walk frame 0..3 or -1 standing), crouch (0 stand, 1 crouch, 2 kneel), smear (the blade's trail), draw (bow string
   pulled 0..1), glow (the staff's gathered light 0..1), arrow (an arrow on the string) */
const HZ = { hx: 16, hy: 19, a: -60, nx: 14, ny: 20, x: 0, y: 0, lean: 0, rot: 0, sy: 1, step: -1, crouch: 0, smear: 0, draw: 0, glow: 0, arrow: 0, flash: 0, tint: 0, mouth: 0, sparkle: 0, shield: 0 };
const HNUM = Object.keys(HZ).filter(k => k !== 'step' && k !== 'crouch');
const hkeyed = (keys, k, base) => {
  const full = []; let prev = { ...base }; for (const [at, p, e] of keys) { prev = { ...prev, ...p }; full.push([at, prev, e || 'io']); }
  let i = 0; while (i < full.length - 2 && full[i + 1][0] <= k) i++;
  const [t0, a] = full[i], [t1, b, e] = full[Math.min(i + 1, full.length - 1)]; const f = t1 > t0 ? (EASE[e] || EASE.io)(clamp((k - t0) / (t1 - t0))) : 1, o = {};
  for (const n of HNUM) o[n] = lerp(a[n], b[n], f);
  /* stepped values: the walk frame and the posture change at the key, never in between */
  o.step = f >= 1 || k >= t1 ? b.step : a.step; o.crouch = f >= .5 ? b.crouch : a.crouch; return o; };
/* the guard each way of fighting stands in */
const READY = {
  slash: { hx: 16, hy: 19, a: -58, nx: 14, ny: 20 }, stab: { hx: 17, hy: 20, a: -12, nx: 14, ny: 19 }, crush: { hx: 15, hy: 20, a: -78, nx: 14, ny: 21 },
  bow: { hx: 14, hy: 21, a: -70, nx: 17, ny: 21 }, staff: { hx: 19, hy: 20, a: -84, nx: 14, ny: 20 },
  /* a knife low in the throwing hand; the crossbow at the hip, loaded; the wand pointed down and ahead */
  throw: { hx: 17, hy: 20, a: -35, nx: 14, ny: 20, arrow: 1 }, crossbow: { hx: 14, hy: 20, a: -18, nx: 19, ny: 20, arrow: 1 }, wand: { hx: 18, hy: 20, a: -28, nx: 14, ny: 20 }
};
/* seconds -> fraction keys: the timings table above decides where each key falls */
const heroAttackKeys = (move, R, L) => { const H = T.hero[move], f = s => s;
  if (move === 'bow') return [
    [0, {}], [.11, { hx: 14, hy: 18, nx: 19, ny: 18, a: -83, arrow: 1 }, 'out'],
    [H.windup[1], { hx: 8, hy: 15, nx: 21, ny: 15, a: -90, draw: 1, lean: -.5 }, 'io'],
    [H.release - .001, {}, 'hold'],
    [H.release, { hx: 6, draw: 0, arrow: 0, lean: -.9 }, 'step'],
    [H.follow[1], { hx: 5, hy: 16, nx: 21, ny: 15, a: -88, lean: -.5 }, 'out'],
    [H.recover[1], { ...R, draw: 0, arrow: 0, lean: 0 }, 'io']
  ];
  /* a throw: the knife comes back over the shoulder as the free hand points the way, then the arm whips through and
     lets go at the release; the hand follows through low and takes the next knife from the belt */
  if (move === 'throw') return [
    [0, {}], [H.windup[1], { hx: 9, hy: 10, a: -150, nx: 19, ny: 16, lean: -1.4, arrow: 1 }, 'out'],
    [H.release - .001, { hx: 13, hy: 9, a: -105, lean: -.6 }, 'in'],
    [H.release, { hx: 22, hy: 15, a: -8, nx: 16, ny: 19, lean: 1.8, arrow: 0, smear: 1 }, 'step'],
    [H.follow[1], { hx: 21, hy: 20, a: 30, lean: 1.2, smear: 0 }, 'out'],
    [H.recover[1] - .12, { hx: 16, hy: 21, a: -20, lean: .2, arrow: 1 }, 'io'],
    [H.recover[1], { ...R, lean: 0 }, 'io']
  ];
  /* a crossbow: brought up to the shoulder and levelled, a breath to aim along the stock, the trigger squeezed at the
     release (the stock kicks up a little), lowered and spanned again with a fresh bolt */
  if (move === 'crossbow') return [
    [0, {}], [.12, { hx: 14, hy: 16, nx: 19, ny: 16, a: -6 }, 'out'],
    [H.windup[1], { hx: 13, hy: 13, nx: 19, ny: 13, a: 0, lean: -.4, draw: 1 }, 'io'],
    [H.release - .001, {}, 'hold'],
    [H.release, { hx: 12, hy: 12, nx: 18, ny: 12, a: -9, lean: -1.2, arrow: 0, draw: 0 }, 'step'],
    [H.follow[1], { hx: 13, hy: 13, nx: 19, ny: 13, a: -3, lean: -.5 }, 'out'],
    [H.recover[1] - .1, { hx: 14, hy: 19, nx: 18, ny: 19, a: -20, lean: 0 }, 'io'],
    [H.recover[1], { ...R, arrow: 1, lean: 0 }, 'io']
  ];
  /* a wand: raised and held while the light gathers at its tip, then flicked down at the creature as the bolt leaves */
  if (move === 'wand') return [[0, {}], [H.windup[1], { hx: 14, hy: 12, a: -118, nx: 15, ny: 18, glow: .35, lean: -1 }, 'out'], [H.strike[1], { hx: 15, hy: 11, a: -124, glow: 1, lean: -1.2, y: .5 }, 'io'], [H.strike[1] + .06, { hx: 22, hy: 15, a: -12, glow: 0, lean: 1.5, x: 1, y: 0, smear: 1 }, 'out'], [H.follow[1], { hx: 21, hy: 17, a: -18, lean: .8, smear: 0 }, 'io'], [H.recover[1], {}, 'io']];
  if (move === 'staff') return [[0, {}], [H.windup[1], { hx: 15, hy: 13, a: -100, nx: 16, ny: 16, glow: .35, lean: -1 }, 'out'], [H.strike[1], { hx: 17, hy: 12, a: -105, glow: 1, lean: -1.4, y: .5 }, 'io'], [H.strike[1] + .06, { hx: 21, hy: 17, a: -62, nx: 20, ny: 17, glow: 0, lean: 1.6, x: 1.5, y: 0 }, 'out'], [H.follow[1], { hx: 20, hy: 18, a: -66, lean: 1 }, 'io'], [H.recover[1], {}, 'io']];
  if (move === 'stab') return [[0, {}], [H.windup[1], { hx: 11, hy: 19, a: -6, nx: 15, ny: 18, lean: -1.4, x: L * .45, step: 1 }, 'out'], [H.strike[1], { hx: 22, hy: 18, a: 0, nx: 13, ny: 20, lean: 2.4, x: L, step: 2, smear: 1 }, 'in'], [H.follow[1], { hx: 21, hy: 18.5, a: 2, smear: 0 }, 'hold'], [H.recover[1] - .14, { hx: 18, hy: 19, a: -8, lean: .4, x: L * .3, step: 3 }, 'io'], [H.recover[1], { x: 0, step: -1 }, 'out']];
  if (move === 'crush') return [[0, {}], [H.windup[1], { hx: 11, hy: 7, a: -118, nx: 12, ny: 9, lean: -2.2, x: L * .5, step: 1 }, 'out'], [H.strike[1], { hx: 19, hy: 21, a: 28, nx: 18, ny: 20, lean: 3.4, x: L, step: 2, smear: 1, crouch: 1 }, 'in3'], [H.follow[1], { hx: 19, hy: 21, a: 30, lean: 3, smear: 0 }, 'hold'], [H.recover[1] - .16, { hx: 16, hy: 20, a: -40, lean: .6, x: L * .3, step: 3, crouch: 0 }, 'io'], [H.recover[1], { x: 0, step: -1 }, 'out']];
  /* slash: the blade back over the shoulder as the front foot steps in, then through the target from high to low */
  return [[0, {}], [H.windup[1], { hx: 11, hy: 9, a: -152, nx: 15, ny: 18, lean: -1.6, x: L * .5, step: 1 }, 'out'], [H.strike[1], { hx: 20, hy: 20, a: 22, nx: 13, ny: 21, lean: 2.6, x: L, step: 2, smear: 1 }, 'in'], [H.follow[1], { hx: 19, hy: 21, a: 36, lean: 1.8, smear: 0 }, 'out'], [H.recover[1] - .14, { hx: 16, hy: 20, a: -30, lean: .4, x: L * .3, step: 3 }, 'io'], [H.recover[1], { x: 0, step: -1 }, 'out']];
};
const heroLen = move => T.hero[move].recover[1];
const heroPose = (move, state, t, o = {}) => {
  const R = { ...HZ, ...READY[move] || READY.slash }, H = T.hero, br = Math.sin(t / 3.2 * TAU);
  const idle = { ...R, sy: 1 + .02 * br, hy: R.hy + .3 * br, lean: .2 * br, shield: o.shield ? 1 : 0 };
  switch (state) {
    case 'idle': return idle;
    case 'track': return { ...R, crouch: 1, lean: .8 + .4 * br, hy: R.hy + 2, ny: R.ny + 2 };
    case 'approach': { const k = clamp(t / H.approach); return { ...R, x: -(o.from || 30) * (1 - EASE.out(k)), step: k >= 1 ? -1 : Math.floor(t / .12) % 4, y: 0, walk: 1 }; }
    case 'retreat': { const k = clamp(t / H.retreat); return { ...R, x: -(o.from || 14) * EASE.io(k), step: k >= 1 ? -1 : 3 - Math.floor(t / .12) % 4, lean: -.8, walk: 1, hy: R.hy - 2, a: R.a - 10 }; }
    case 'windup': case 'attack': case 'recover': { const k = clamp(t, 0, heroLen(move)); return hkeyed(heroAttackKeys(move, R, o.lunge != null ? o.lunge : T.gap.melee - 3), k, R); }
    case 'flinch': { const k = clamp(t / H.flinch), w = Math.min(2.4, o.w || 1);
      return hkeyed([[0, { flash: 1 }], [.2, { x: -1.6 * w, lean: -1.8 * w, hy: R.hy + 1, flash: .2, tint: .5 }, 'out'], [.6, { x: -.4 * w, lean: .3, tint: 0, flash: 0 }, 'io'], [1, {}, 'io']], k, R); }
    case 'stagger': { const k = clamp(t / H.stagger), w = Math.min(2.4, o.w || 1.6);
      return hkeyed([[0, { flash: 1 }], [.18, { x: -3.2 * w, lean: -3, hy: R.hy + 2, a: R.a + 25, flash: .2, tint: .6, crouch: 1 }, 'out'], [.5, { x: -2.4 * w, lean: -1, tint: .2, flash: 0 }, 'io'], [1, { crouch: 0 }, 'io']], k, R); }
    case 'dodge': { const k = clamp(t / H.dodge);
      return hkeyed([[0, {}], [.3, { x: -6, lean: -2.6, step: 3, hy: R.hy - 1 }, 'out'], [.6, { x: -5, lean: -1, step: 0 }, 'io'], [1, { x: 0, lean: 0, step: -1 }, 'io']], k, R); }
    case 'block': { const k = clamp(t / H.block), sh = o.shield;
      return hkeyed([[0, {}], [.3, sh ? { nx: 18, ny: 16, shield: 1, lean: -1, crouch: 0 } : { hx: 17, hy: 15, a: -100, nx: 16, ny: 16, lean: -1 }, 'out'], [.55, { x: -1.2, lean: -1.4 }, 'out'], [.8, {}, 'io'], [1, { x: 0, lean: 0 }, 'io']], k, { ...R, shield: sh ? 1 : 0 }); }
    case 'eat': { const E = H.eat, k = clamp(t / E.total), far = move === 'bow'; /* the free hand: the near one, or the drawing hand of an archer whose near hand holds the bow */
      const at = (x, y, m) => far ? { hx: x, hy: y, mouth: m } : { nx: x, ny: y, mouth: m };
      return hkeyed([[0, {}], [E.mouth / E.total, { ...at(16, 12, 1), lean: -.4 }, 'out'], [E.bite / E.total, at(16.5, 12, 1), 'io'], [E.lower / E.total, at(15, 14, .4), 'io'], [1, { mouth: 0 }, 'io']], k, R); }
    case 'victory': { const k = clamp(t / H.victory), boss = o.boss;
      return hkeyed(boss ? [[0, {}], [.35, { hx: 14, hy: 6, a: -95, lean: -.6 }, 'out'], [.65, { hx: 14, hy: 6, a: -92 }, 'hold'], [1, { hx: 15, hy: 23, a: 40, lean: .4, sy: .98 }, 'io']]
        : [[0, {}], [.4, { hx: 15, hy: 23, a: 45, nx: 13, ny: 22, lean: .6, sy: .97 }, 'out'], [.7, { sy: 1.01, lean: -.2 }, 'io'], [1, { hx: 15, hy: 23, a: 45, sy: 1 }, 'io']], k, R); }
    case 'defeat': { const k = clamp(t / H.defeat), L = H.defeatLand / H.defeat;
      /* the blow lands, they reel back, the knees go, and they fall flat on their back, the weapon slipping */
      return hkeyed([[0, { flash: 1 }], [.12, { x: -3, lean: -2.4, flash: 0, tint: .45 }, 'out'], [.34, { crouch: 1, hy: 24, a: 10, lean: .6, tint: .1 }, 'io'], [.48, { crouch: 1, tint: 0 }, 'hold'], [L, { rot: 90, crouch: 0, hy: 22, a: 40, lean: 0 }, 'in3'], [L + .05, { rot: 84 }, 'out'], [L + .1, { rot: 90 }, 'in'], [1, { rot: 90 }, 'io']], k, R); }
  }
  return idle;
};
const HERO_STILL = { idle: 0, track: 0, approach: 1, windup: .2, attack: null, recover: null, flinch: .2, stagger: .2, dodge: .3, block: .5, eat: .34, victory: .5, defeat: 1, retreat: 1 };
/* the moment a still pose shows: for an attack, the blow at the instant it lands (or the arrow loosed) */
const heroStill = (move, state, o = {}) => { const H = T.hero;
  if (state === 'windup' || state === 'attack' || state === 'recover') return move === 'bow' || move === 'throw' || move === 'crossbow' ? H[move].strike[1] - .002 : move === 'staff' || move === 'wand' ? H[move].strike[1] : H[move].impact;
  if (state === 'flinch') return H.flinch * .2; if (state === 'stagger') return H.stagger * .2; if (state === 'dodge') return H.dodge * .3; if (state === 'block') return H.block * .5;
  if (state === 'eat') return H.eat.bite; if (state === 'victory') return H.victory; if (state === 'defeat') return H.defeat; if (state === 'retreat') return H.retreat; if (state === 'approach') return H.approach;
  return 0; };
/* when the hero's blow lands, from the engine's strike (s); arrows and spells: release + the flight across `dist` hero px */
const heroImpact = (move, dist = 30) => { const H = T.hero[move];
  if (SHOOTS.has(move)) return +Math.max(H.impactMin, H.release + dist / H.flight).toFixed(3);
  return H.impact; };

/* ---------- events into actions ---------- */
/* a splat from the engine (side: whose number it is, 'foe' or 'you'; delay ms): who moves, how, and when it lands.
   The engine's own numbers keep their times: the hero's blow at 0 + its impact, the creature's at T.foeImpact */
const plan = (side, text, kind = '', delay = 0, ctx = {}) => {
  const s = String(text), num = /^\d/.test(s), n = num ? parseInt(s, 10) || 0 : 0, miss = String(kind).includes('miss'), heal = String(kind).includes('heal') || /^\+/.test(s);
  if (side === 'foe') {
    if (num && !delay) return { who: 'hero', act: 'attack', hit: !miss && n > 0, n, at: 0, impact: heroImpact(ctx.move || 'slash', ctx.dist), react: !miss && n > 0 ? 'flinch' : (ctx.blocker ? 'block' : 'dodge') };
    if (num && n > 0) return { who: 'foe', act: 'flinch', at: Math.max(0, delay - 180) / 1000 + .39, n, extra: true };
    return null; /* a label (Cleave, Echo, Stunned...) rides on the blow it belongs to */
  }
  if (side === 'you') {
    if (heal) return { who: 'hero', act: 'sparkle', at: Math.max(0, delay - 180) / 1000 + .39 };
    if (num && delay >= 900) { const special = /!$/.test(s); return { who: 'foe', act: 'attack', hit: n > 0, n, special, at: 0, impact: T.foeImpact, react: n > 0 ? (ctx.shield || ctx.defensive ? 'block' : (ctx.maxHp && n >= ctx.maxHp * .25) || special ? 'stagger' : 'flinch') : (ctx.shield ? 'block' : 'dodge') }; }
    if (!num && miss) return { who: 'hero', act: 'block', at: Math.max(0, delay - 180) / 1000 + .2, parry: true };
  }
  return null;
};
/* the weight of a blow on the creature, as the stage reads it (1 a light hit .. 2.4 a killing blow); js/weight_rules.js
   decides crits and kills, this only turns its tier into how far the body is pushed */
const hitWeight = tier => ({ normal: 1, big: 1.5, crit: 2, kill: 2.4, boss: 2.4 }[tier] || 1);

DQ.COMBAT_MOTION = { CLOSE, closeUp, HERO_UNIT, heroStageK, pixelUnit, snapFoeScale, DETAIL, exactTier, foeDetail, holdFor, ARCH, LABEL, STATES, HERO_STATES, BY_ID, T, EASE, ZERO, archetypeOf, attackKind, BLOCKERS, timesOf, creaturePose, stillAt, stateLen,
  heroMove, heroPose, heroStill, heroImpact, heroLen, READY, plan, hitWeight, keyed, wob, attackClock, CONTACT };
})();
