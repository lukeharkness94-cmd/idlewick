/* Idlewick: things to poke, the rules (polish stage 2, owner 28 Nov 2026: "Things to poke"; docs/polish-pass.md).
   A few objects in the game's pictures answer a click or a key and do nothing else: the fire, the mantel clock, the
   candle and the sleeping companion in the hearth; the town's bell, the passers-by and the animals in a town scene; the
   crows on the farm fence; a beast at the ranch. This file is only the timings table (seconds, read by the picture and
   the sound alike), the layout of the targets and the decisions, as pure functions: no DOM, no audio, no Math.random,
   nothing read from or written to the save, so Node can test them (tests/polish-poke.cjs). js/pokes.js draws and wires
   what these decide; js/audio.js holds the sounds they name. */
(() => {
const DQ = window.DQ;

/* ---------- the timings, in seconds ---------- */
const T = {
  /* rate limits: one poke answers at most once per gap; across every poke at most burst.n answers carry a sound in any
     burst.win seconds (mashing gets the picture, never a wall of noise) */
  gap: { fire: .9, clock: 3.2, lamp: .45, pet: 1.1, bell: 1.4, wave: 1.6, animal: 1.1, crows: 1.2, beast: 1.1 },
  burst: { n: 5, win: 4 },
  /* the fire: it flares to its peak, settles stoked, then slowly back to how it was; sparks rise for a moment;
     the sound's whoosh lands with the flare and the crackle carries on under it */
  fire: { peak: .12, flare: 1.4, settle: .35, warm: 30, sparks: 1.3, whoosh: .04, crackle: .12 },
  /* the mantel clock: three turns of the key, then the hands run on to the hour, then it ticks and chimes */
  clock: { clicks: [0, .28, .56], sweep: [.75, 1.55], ticks: [1.6, 2.1, 2.6], chime: 3.0 },
  /* the candle on the mantel: up, down, back; the light eases to its new level */
  lamp: { ease: .3, levels: [1, 1.7, .45] },
  /* a pat: the ear flicks, then the kind's own move (a hop, a bob, a wiggle), then it curls up again; the voice comes
     with the flick */
  pet: { voice: .06, flick: .14, move: [.14, .7], curl: [.72, 2.4] },
  /* the bell: one stroke, the bell swings out and settles; under calm it hangs tilted for a moment */
  bell: { strike: 0, swing: 1.8, still: 2 },
  /* a passer-by: turns to you at once, waves (four beats), says hello, then stands a moment before walking on */
  wave: { beat: .2, waves: 4, hold: 2.8, say: [.1, 2.4], voice: .12 },
  /* animals: look up, or scatter for a moment (a few feathers drift down where a chicken was) */
  animal: { look: 1.8, scatter: 1.2, voice: 0, feathers: .9 },
  /* the crows: up and off, away a while, back to the fence; under calm they are simply gone for a moment */
  crows: { caw: 0, away: 1.3, gone: 5, back: 1.5, still: 5 },
  /* a beast at the ranch: a hop and a heart; under calm the heart shows still */
  beast: { voice: .06, hop: .56, heart: 1.1, still: 2 },
  /* interface motion elsewhere in the polish pass: ease-out, about a quarter of a second */
  ui: .25
};

/* ---------- rate limits ---------- */
/* hist: { last: { id: seconds }, sounds: [seconds] } (or null); now in seconds. ok: answer at all; sound: with a sound */
const rate = (hist, id, now) => {
  const h = hist || { last: {}, sounds: [] }, gap = T.gap[id] != null ? T.gap[id] : 1;
  if (h.last[id] != null && now - h.last[id] < gap) return { ok: false, sound: false, hist: h };
  const recent = h.sounds.filter(t => now - t < T.burst.win), sound = recent.length < T.burst.n;
  return { ok: true, sound, hist: { last: Object.assign({}, h.last, { [id]: now }), sounds: sound ? recent.concat(now) : recent } };
};

/* ---------- greetings ---------- */
const HELLO = {
  morning: ['Morning!', 'Mornin’!', 'Lovely morning.', 'Up early, are we?'],
  afternoon: ['Afternoon!', 'Hello there!', 'Afternoon. Busy one?', 'Good day!'],
  evening: ['Evening!', 'Evening! Lamps are on.', 'Nice evening for it.', 'Evening, all.'],
  night: ['Evening! Late one.', 'Can’t sleep either?', 'Mind the dark, love.', 'Night!'],
  rain: ['Wet one!', 'Bring a hat!'], snow: ['Cold one!', 'Mind the ice!'], mist: ['Can’t see a thing!', 'Thick out, isn’t it?']
};
const dayPart = hour => { const h = ((Math.floor(+hour || 0) % 24) + 24) % 24; return h < 5 || h >= 22 ? 'night' : h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening'; };
/* the hour's own hello; now and then (one passer-by in three) the weather instead. seed: a walker's own number */
const greeting = (hour, seed = 0, weather = 'clear') => {
  const s = Math.abs(Math.floor(seed)) || 0, wx = HELLO[weather];
  if (wx && s % 3 === 0) return wx[Math.floor(s / 3) % wx.length];
  const L = HELLO[dayPart(hour)]; return L[s % L.length];
};
/* three voices for passers-by (low, middle, high), fixed for each walker */
const voiceOf = seed => 'poke_hello' + (Math.abs(Math.floor(seed)) % 3);

/* ---------- a beast's voice and its happy move, from what kind of beast it is ---------- */
const VOICES = [
  [/\bcat\b/, 'purr', 'curl'],
  [/slime|custard|pudding/, 'blorp', 'bob'],
  [/golem|pebble/, 'grind', 'wiggle'],
  [/wyrm|dragon|basilisk|kraken|serpent|salamander|troll|sphinx|lion|\bcub\b/, 'rumble', 'wiggle'],
  [/sprite|shade|wisp|\blight\b|nixie|spirit|ghost/, 'twinkle', 'bob'],
  [/brownie|\bimp\b|goblin|dryad|inkling|whelp/, 'giggle', 'hop'],
  [/bird|\broc\b|chick|kite|cockatrice|griff|phoenix|hatchling|\bowl\b/, 'chirp', 'hop'],
  [/stag|unicorn|kelpie|kirin|horse|goat|grazer|deer|horn/, 'whicker', 'wiggle'],
  [/toad|frog/, 'croak', 'hop'],
  [/fox|hare|skitter|seal|selkie|rabbit|mouse/, 'squeak', 'hop']
];
/* a captured beast's kind of capture (D.MYTHS: small, winged, spirit, hoofed, fierce) when its name says nothing */
const BY_CAPTURE = { small: ['squeak', 'hop'], winged: ['chirp', 'hop'], spirit: ['twinkle', 'bob'], hoofed: ['whicker', 'wiggle'], fierce: ['rumble', 'wiggle'] };
const beastVoice = ({ kind = '', name = '', capture = '' } = {}) => {
  const k = String(kind).toLowerCase(), n = String(name).toLowerCase();
  /* its kind first ("Fire sprite"), then its name ("Thimblefox"), then how it is caught */
  for (const s of [k, n]) for (const [re, sound, move] of VOICES) if (re.test(s)) return { sound: 'poke_' + sound, move };
  const c = BY_CAPTURE[capture]; return c ? { sound: 'poke_' + c[0], move: c[1] } : { sound: 'poke_squeak', move: 'hop' };
};
/* town animals: chickens scatter clucking (one in three just looks up), sheep look up and bleat, ducks paddle off,
   the cat looks round and mews, a mountain goat looks up and bleats, geese flap off honking and a frog hops off with a
   croak; crabs, dogs, herons, cranes and birds are left alone */
const animalAnswer = (kind, seed = 0) => {
  const s = Math.abs(Math.floor(seed)) || 0;
  if (kind === 'chicken') return { how: s % 3 === 2 ? 'look' : 'scatter', sound: 'poke_cluck', feathers: s % 3 !== 2 };
  if (kind === 'sheep') return { how: 'look', sound: 'poke_baa', feathers: false };
  if (kind === 'duck') return { how: 'scatter', sound: 'poke_quack', feathers: false };
  if (kind === 'cat') return { how: 'look', sound: 'poke_mew', feathers: false };
  if (kind === 'goat') return { how: 'look', sound: 'poke_baa', feathers: false }; /* Cold Edge's and Highstairs' goats bleat like the sheep */
  if (kind === 'goose') return { how: 'scatter', sound: 'poke_quack', feathers: s % 2 === 0 };
  if (kind === 'frog') return { how: 'scatter', sound: 'poke_croak', feathers: false };
  return null;
};
const ANIMAL_LABEL = { chicken: 'Shoo the chickens', sheep: 'Call to the sheep', duck: 'Splash at the ducks', cat: 'Say hello to the cat', goat: 'Call to the goat', goose: 'Shoo the geese', frog: 'Say hello to the frog' };

/* ---------- the fire ---------- */
/* how stoked the fire is s seconds after a poke: 0 (as it was) to 1 (the flare). Under calm it is simply brighter for
   the warm spell and then back, with no flare */
const fireLevel = (s, calm = false) => {
  const F = T.fire; if (!(s >= 0) || s >= F.warm) return 0;
  if (calm) return F.settle;
  if (s < F.peak) return s / F.peak;
  if (s < F.flare) return 1 - (1 - F.settle) * (s - F.peak) / (F.flare - F.peak);
  return F.settle * (1 - (s - F.flare) / (F.warm - F.flare));
};
/* sparks rising off the stoked logs: [{ x, y, a }] room pixels from the fire's centre at the base of the flames */
const sparks = (s, seed = 1) => {
  if (!(s >= 0) || s >= T.fire.sparks) return [];
  let r = (seed >>> 0) || 1; const rn = () => { r ^= r << 13; r >>>= 0; r ^= r >>> 17; r ^= r << 5; r >>>= 0; return r / 4294967296; };
  const out = [];
  for (let i = 0; i < 9; i++) { const d = rn() * .35, life = .6 + rn() * .6, vx = (rn() - .5) * 18, vy = 22 + rn() * 26, k = (s - d) / life;
    if (k < 0 || k >= 1) { rn(); continue; } const w = rn();
    out.push({ x: Math.round(vx * k * life + Math.sin(k * 6 + w * 6) * 1.5), y: -Math.round(vy * k * life), a: +(1 - k).toFixed(2) }); }
  return out;
};

/* ---------- the mantel clock ---------- */
/* the hands as pixels on its 6 x 6 face, from the face's own top-left; the centre is the pixel at (2, 2) */
const DIRS = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
const handOf = (turn, len) => { const d = DIRS[((Math.round(turn * 8) % 8) + 8) % 8], out = [];
  for (let i = 1; i <= len; i++) { const x = 2 + d[0] * i, y = 2 + d[1] * i; if (x >= 0 && x < 6 && y >= 0 && y < 6) out.push([x, y]); } return out; };
const clockHands = hour => { const h = ((+hour % 12) + 12) % 12; return { minute: handOf(h % 1, 3), hour: handOf(h / 12, 2), centre: [2, 2] }; };
/* the clock as it was found: stopped at half past three */
const CLOCK_STOPPED = 3.5;
/* the hour the hands show s seconds after winding: they run forward from where they were to the hour (eased), at once
   under calm */
const clockShown = (s, from, to, calm = false) => {
  const target = to >= from ? to : to + 12; if (calm || s >= T.clock.sweep[1]) return target % 12;
  if (s <= T.clock.sweep[0]) return from % 12;
  const k = (s - T.clock.sweep[0]) / (T.clock.sweep[1] - T.clock.sweep[0]), e = 1 - Math.pow(1 - k, 3);
  return (from + (target - from) * e) % 12;
};

/* ---------- the candle on the mantel ---------- */
const lampNext = level => { const L = T.lamp.levels, i = L.findIndex(v => Math.abs(v - level) < 1e-6); return L[(i + 1) % L.length]; };
const lampLabel = level => lampNext(level) > level ? 'Turn the candle up' : 'Turn the candle down';
const lampAt = (s, from, to, calm = false) => { if (calm || s >= T.lamp.ease) return to; if (s <= 0) return from; const k = s / T.lamp.ease, e = 1 - Math.pow(1 - k, 3); return from + (to - from) * e; };

/* ---------- the bell ---------- */
/* its tilt in whole pixels (-1, 0, 1) s seconds after a stroke: a damped swing; under calm it hangs out for a moment */
const bellTilt = (s, calm = false) => {
  if (!(s >= 0)) return 0; if (calm) return s < T.bell.still ? 1 : 0; if (s >= T.bell.swing) return 0;
  return Math.max(-1, Math.min(1, Math.round(1.6 * Math.exp(-s * 1.8) * Math.sin(s * 6.283 * 1.3 + .4))));
};
/* each town's bell (D.TOWN_BELLS kinds) and what you do to it */
const BELLS = {
  church: { label: 'Ring the bell', art: 'bell' }, farm: { label: 'Ring the yard bell', art: 'smallbell' }, harbour: { label: 'Ring the harbour bell', art: 'bell' },
  gong: { label: 'Strike the gong', art: 'gong' }, knock: { label: 'Knock the wooden bell', art: 'block' }, clang: { label: 'Ring the bronze bell', art: 'bell' },
  chimes: { label: 'Ring the chimes', art: 'chimes' }, cracked: { label: 'Ring the cracked bell', art: 'cracked' }
};

/* ---------- the crows on the farm fence ---------- */
/* where each crow is s seconds after it was shooed: { x, y, flap } (district pixels, feet) or null while away */
const CROWS = [{ x: 159, y: 67 }, { x: 177, y: 67 }];
const crowAt = (i, s, calm = false) => {
  const c = CROWS[i], C = T.crows; if (!c) return null;
  if (!(s >= 0)) return { x: c.x, y: c.y, flap: 0 };
  if (calm) return s < C.still ? null : { x: c.x, y: c.y, flap: 0 };
  const up = (i ? .1 : 0), fl = s2 => Math.floor(s2 / .09) % 2 + 1;
  if (s < C.away) { const k = Math.max(0, (s - up) / (C.away - up)); return { x: Math.round(c.x + 70 * k * k + 6 * k), y: Math.round(c.y - 60 * k), flap: fl(s) }; }
  const back = C.away + C.gone; if (s < back) return null;
  if (s < back + C.back) { const k = (s - back) / C.back, e = 1 - Math.pow(1 - k, 2); return { x: Math.round(c.x - 60 * (1 - e)), y: Math.round(c.y - 50 * (1 - e)), flap: k < .9 ? fl(s) : 0 }; }
  return { x: c.x, y: c.y, flap: 0 };
};

/* ---------- the hearth's targets (room pixels, the room's own coordinates as js/hearth.js SPOTS) ---------- */
const HEARTH = {
  fire: { x: 72, y: 128, w: 56, h: 44, label: 'Stoke the fire' },
  clock: { x: 95, y: 87, w: 12, h: 12, label: 'Wind the mantel clock' },
  /* the candle on the mantel (the hanging lantern sits under Home's own buttons on a phone) */
  lamp: { x: 57, y: 81, w: 10, h: 18 },
  /* the companion on the rug: its body keeps the way to its pen, its head (it faces the fire) takes the pat */
  pen: { x: 92, y: 196, w: 22, h: 26 },
  pat: { x: 114, y: 196, w: 18, h: 26 },
  /* the house cat, when no companion is home */
  cat: { x: 98, y: 203, w: 24, h: 15, label: 'Stroke the cat' }
};
/* the town bell's post in every town scene (scene pixels): the top-left corner of the square, which every framing of the
   picture shows (Home's crop on a phone keeps x 142 to 498, y 96 to 294) and no restoration site, lane or street uses */
const BELL_SPOT = { x: 270, y: 166, w: 16, h: 24 };
/* the crows' perch on the farm (district pixels): two fence posts that every desktop framing of the farm shows */
const CROW_SPOT = { x: 152, y: 56, w: 32, h: 13 };

/* ---------- touch targets that never overlap ----------
   list: [{ key, x, y, w, h, poke }] boxes of the things themselves (css px). Each target grows to at least min square
   round its own box; where a poke's target meets another, they share the gap between the two things at its middle. The
   things themselves stay inside their own targets. Returns { key: { x, y, w, h } }. */
const fitTargets = (list, min = 48) => {
  const H = list.map(r => { const w = Math.max(min, r.w), h = Math.max(min, r.h); return { key: r.key, poke: !!r.poke, d: r, x: r.x - (w - r.w) / 2, y: r.y - (h - r.h) / 2, w, h }; });
  const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  for (let pass = 0; pass < 2; pass++) for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) {
    const a = H[i], b = H[j]; if (!(a.poke || b.poke) || !hit(a, b)) continue;
    const A = a.d, B = b.d, gx = Math.max(B.x - (A.x + A.w), A.x - (B.x + B.w)), gy = Math.max(B.y - (A.y + A.h), A.y - (B.y + B.h));
    if (gx < 0 && gy < 0) continue; /* the things themselves overlap: nothing to share */
    if (gx >= gy) { const [l, r] = A.x < B.x ? [a, b] : [b, a], s = ((l.d.x + l.d.w) + r.d.x) / 2;
      if (l.x + l.w > s) l.w = s - l.x; if (r.x < s) { r.w -= s - r.x; r.x = s; } }
    else { const [t, u] = A.y < B.y ? [a, b] : [b, a], s = ((t.d.y + t.d.h) + u.d.y) / 2;
      if (t.y + t.h > s) t.h = s - t.y; if (u.y < s) { u.h -= s - u.y; u.y = s; } }
  }
  return Object.fromEntries(H.map(r => [r.key, { x: r.x, y: r.y, w: r.w, h: r.h }]));
};

/* ---------- when a poke may answer ---------- */
/* never in a simulation or forecast or while the window is hidden; under calm it answers still */
const gate = ({ sim = false, forecasting = false, hidden = false, calm = false } = {}) => sim || forecasting || hidden ? 'drop' : calm ? 'still' : 'show';

DQ.POKE = { T, rate, HELLO, dayPart, greeting, voiceOf, beastVoice, animalAnswer, ANIMAL_LABEL, fireLevel, sparks, clockHands, CLOCK_STOPPED, clockShown,
  lampNext, lampLabel, lampAt, bellTilt, BELLS, CROWS, crowAt, HEARTH, BELL_SPOT, CROW_SPOT, fitTargets, gate };
})();
