/* Idlewick: life on still screens, the rules (polish stage 4, owner 28 Nov 2026: "Alive at rest"; docs/polish-pass.md).
   Screens the player looks at without acting move gently: cloud shadows, chimney smoke, boats, birds and the sea's glint
   on the map; a shopkeeper behind each town's counter; quest givers who blink, breathe and look expectant when a quest
   is ready; the selected field-guide entry breathing, swaying, rustling or glinting; a slow glint on what you have
   found in the Collection and the Museum; a quiet brass shimmer on maxed skill bars.
   This file is only the timings table (seconds, read by the picture and any sound alike: there is no sound in this
   stage) and the decisions, as pure functions: no DOM, no audio, no Math.random, nothing read from or written to the
   save (callers pass in what the player knows), so Node can test them (tests/polish-life.cjs). js/life.js draws and
   wires what these decide. */
(() => {
const DQ = window.DQ;

/* ---------- the timings, in seconds ---------- */
const T = {
  /* how often the screen is looked over for new pictures (after a redraw it is at once); never every frame */
  rescan: 1.5,
  /* the map (js/pixelmap.js): cloud shadows drift west to east across the whole map (units of the 980 x 500 map, per
     second); smoke rises from the chimneys of towns you have restored; a boat you own bobs at Saltmere; now and then a
     few birds cross; the sea glints in a few places at a time; the hero on their town blinks */
  map: {
    cloud: { n: 3, speed: [5, 9], alpha: .2 },
    smoke: { period: 3.4, puffs: 3, rise: 26, drift: 7 },
    boat: { bob: 2.8 },
    birds: { slot: 34, cross: 10, flap: .32 },
    glint: { slots: 6, slot: 4.2, on: .7 },
    blink: { slot: 5.5, dur: .16 }
  },
  /* the shopkeeper (each town's own): blinks; between customers they polish a mug or glance about; a purchase gets a
     nod, a sale a wave. Reactions start at once and never hold anything back */
  keeper: {
    blink: { slot: 4.6, dur: .15 },
    act: { slot: 9, polish: 3.2, glance: 1.8, beat: .36 },
    nod: { dip: .12, hold: .55 },
    wave: { beat: .2, beats: 6 }
  },
  /* quest givers' portraits: a blink every few seconds, a slow breath (shoulders up a pixel, then down), and an
     expectant look while one of their quests is ready to hand in (brows up, a smile, a quicker double blink) */
  portrait: { blink: { slot: 5.2, dur: .13 }, breath: 3.8, inhale: 1.6, eager: { slot: 3.2, dur: .11, gap: .16 } },
  /* the selected field-guide entry: a creature or animal breathes and now and then hops or leans; a fish sways; a tree
     rustles in a gust; ore glints */
  guide: {
    breath: 3.2, inhale: 1.3,
    idle: { slot: 7.5, dur: .5 },
    sway: 3.0,
    rustle: { slot: 6.5, beat: .2, beats: 4 },
    glint: { slot: 3.6, dur: .7 }
  },
  /* the Collection and the Museum: one found thing at a time catches the light, the selected one more often */
  shelf: { slot: 3.8, dur: .8, big: 2.6 },
  /* a maxed skill bar: a brass shimmer crosses it now and then (CSS, css/hearthside.css) */
  shimmer: { every: 9, sweep: 1.4 },
  /* interface motion elsewhere in the polish pass: ease-out, about a quarter second */
  ui: .25,
  /* a frame of life must stay cheap: the work of one frame, in milliseconds, that the tests hold it to */
  budget: 1.5
};

/* ---------- when life may run ---------- */
/* off: nothing (a simulation, a forecast, a hidden window); still: one resting frame, nothing moves (Reduce effects or the
   device's reduced motion); live: move */
const gate = ({ sim = false, forecasting = false, hidden = false, calm = false } = {}) => sim || forecasting || hidden ? 'off' : calm ? 'still' : 'live';

/* ---------- its own randomness: a hash of a seed and a number, never Math.random or the game's rolls ---------- */
const hash = (a, b = 0) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const seedOf = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h | 0; };
/* events in slots: in each slot of the given length one event of length dur starts at a seeded moment. Returns the
   phase (0..1) inside the event, or -1 when none is happening at time t (seconds) */
const inSlot = (seed, t, slot, dur) => { if (!(slot > 0) || !(dur > 0) || !(t >= 0)) return -1; const k = Math.floor(t / slot), off = hash(seed, k) * Math.max(0, slot - dur), u = t - k * slot - off; return u >= 0 && u < dur ? u / dur : -1; };
const slotIndex = (t, slot) => Math.floor(Math.max(0, t) / slot);

/* ---------- the map ---------- */
/* what the map may show, from what the player knows: towns: [{ id, open, done, total }] (finished, undamaged
   restorations of the town and how many it has), boats: tiers of the boats owned, here: the town the hero is in.
   Smoke rises only from towns you have restored something in: one chimney while mending, two once restored. A locked
   town is under fog and shows nothing. */
const smokeFor = (done, total) => !(done > 0) || !(total > 0) ? 0 : done / total >= .75 ? 2 : 1;
const mapPlan = ({ towns = [], boats = [], here = null } = {}) => ({
  smoke: towns.filter(t => t.open).map(t => ({ id: t.id, chimneys: smokeFor(t.done, t.total) })).filter(s => s.chimneys > 0),
  boats: Math.min(2, (boats || []).filter(b => b > 0).length),
  fog: towns.filter(t => !t.open).map(t => t.id),
  here
});
/* a cloud shadow: where it is at time t (map units); clouds wrap from the east edge to the west */
const cloudAt = (i, t, W = 980, H = 500) => { const S = T.map.cloud, sp = S.speed[0] + hash(71, i) * (S.speed[1] - S.speed[0]), span = W + 240;
  return { x: ((hash(72, i) * span + sp * t) % span) - 200, y: Math.round(40 + hash(73, i) * (H - 160)), w: 120 + Math.round(hash(74, i) * 70) }; };
/* the cells of a cloud's shadow: a lumpy blob, in map cells (5 units each), the same every time for a seed */
const cloudCells = (seed, w = 24, h = 9) => { const out = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const nx = (x + .5 - w / 2) / (w / 2), ny = (y + .5 - h / 2) / (h / 2), lump = .18 * Math.sin(x * .9 + seed) + .14 * Math.sin(y * 1.7 + seed * 2);
    if (nx * nx + ny * ny * 1.1 <= .86 + lump) out.push([x, y]); }
  return out; };
/* a puff of chimney smoke: offset from the chimney (map units), its size in cells and how opaque */
const puff = (chimney, j, t) => { const S = T.map.smoke, ph = ((t / S.period) + j / S.puffs + hash(81, chimney)) % 1;
  return { dx: Math.round(Math.sin(ph * Math.PI * 1.4 + chimney) * 2 + ph * S.drift), dy: -Math.round(ph * S.rise), cells: ph < .4 ? 1 : 2, a: +(Math.min(1, ph * 5) * (1 - ph) * .9).toFixed(3) }; };
/* the boat at Saltmere: up and down a unit or so, rocking between two frames */
const boatBob = (t, i = 0) => { const ph = ((t / T.map.boat.bob) + i * .37) % 1; return { dy: Math.round(Math.sin(ph * Math.PI * 2) * 1.5), tilt: ph < .5 ? 0 : 1 }; };
/* birds: in each slot one small flock may cross the map (seven slots in ten); null when none is in the air */
const birdsAt = (t, W = 980, H = 500) => { const S = T.map.birds, k = slotIndex(t, S.slot), go = hash(91, k) < .7; if (!go) return null;
  const ph = inSlot(91 + k, t, S.slot, S.cross); if (ph < 0) return null; const ltr = hash(92, k) < .5, y0 = 50 + hash(93, k) * (H - 180), n = 2 + Math.floor(hash(94, k) * 2);
  const x = ltr ? -40 + ph * (W + 80) : W + 40 - ph * (W + 80);
  return Array.from({ length: n }, (_, i) => ({ x: Math.round(x + (ltr ? -1 : 1) * i * 16), y: Math.round(y0 + Math.sin(ph * 6 + i) * 6 + i * 7), flap: Math.floor((t + i * .11) / S.flap) % 2, ltr })); };
/* the sea's glints: a few at a time, each in its own slot at a seeded sea cell (cells: [[i, j], ...] in map cells) */
const glintsAt = (t, cells) => { const S = T.map.glint, out = []; if (!cells || !cells.length) return out;
  for (let g = 0; g < S.slots; g++) { const tt = t + g * S.slot / S.slots, ph = inSlot(101 + g, tt, S.slot, S.on); if (ph < 0) continue;
    const k = slotIndex(tt, S.slot), c = cells[Math.floor(hash(102 + g, k) * cells.length) % cells.length]; out.push({ i: c[0], j: c[1], a: +Math.sin(ph * Math.PI).toFixed(3), big: ph > .3 && ph < .7 }); }
  return out; };
/* sea cells to glint on: away from the fog over towns not yet reached (fog radii in map cells, as js/pixelmap.js draws) */
const clearSea = (cells, fogTowns, cell = 5) => (cells || []).filter(([i, j]) => !(fogTowns || []).some(t => Math.hypot((i - t.x / cell) / 17, (j - t.y / cell) / 15) <= 1));
/* the nearest sea cell to a place (a harbour for the boats) */
const nearestSea = (cells, x, y, cell = 5) => { let best = null, bd = Infinity; for (const c of cells || []) { const d = (c[0] + .5 - x / cell) ** 2 + (c[1] + .5 - y / cell) ** 2; if (d < bd) { bd = d; best = c; } } return best; };

/* ---------- the shopkeeper ---------- */
/* each town's own keeper: a hero-style chibi (js/pixelart.js hero) with their own face, hair, clothes and apron or hood,
   and the shelf behind them stocked with what the town is known for */
const KEEPERS = {
  willowbrook: { face: 'freckled', skin: 0, hair: 3, tunic: '#5f7f43', apron: '#d8c8a0', goods: ['loaf', 'jar', 'loaf', 'jar', 'pot'] },
  mossbarrow: { face: 'bearded', skin: 1, hair: 1, tunic: '#8a6a3a', apron: '#4f6e3a', goods: ['sack', 'sack', 'jar', 'wheat', 'sack'] },
  saltmere: { face: 'bright', skin: 2, hair: 0, tunic: '#2e4a6c', hood: ['coif', '#c8b890'], goods: ['fish', 'rope', 'bottle', 'fish', 'rope'] },
  ironpeak: { face: 'bearded', skin: 0, hair: 4, tunic: '#5a5a66', apron: '#7a4e28', goods: ['lamp', 'ingot', 'pick', 'ingot', 'lamp'] },
  gloomfen: { face: 'bright', skin: 1, hair: 0, tunic: '#3a4a3a', hood: ['hood', '#4a5e3a'], goods: ['bottle', 'jar', 'bottle', 'mush', 'bottle'] },
  emberfall: { face: 'bearded', skin: 3, hair: 0, tunic: '#7a3a2a', apron: '#3e2c22', goods: ['ingot', 'ember', 'ingot', 'ember', 'ingot'] },
  skyreach: { face: 'bright', skin: 0, hair: 2, tunic: '#7a90bc', hood: ['hood', '#e4eaf2'], goods: ['scroll', 'crystal', 'scroll', 'crystal', 'scroll'] },
  hollow: { face: 'freckled', skin: 0, hair: 4, tunic: '#3a2e4a', hood: ['hood', '#2e2640'], goods: ['candle', 'skull', 'candle', 'bottle', 'candle'] }
};
const keeperOf = town => KEEPERS[town] || KEEPERS.willowbrook;
/* the frames a keeper is drawn in */
const KEEPER_FRAMES = ['idle', 'blink', 'down', 'polish1', 'polish2', 'side', 'nod', 'wave1', 'wave2'];
/* the frame at time t (seconds), seeded by the town; react: { kind: 'nod' | 'wave', t0 } the last purchase or sale.
   still: the resting frame (idle) and nothing else */
const keeperFrame = (seed, t, react = null, still = false) => {
  if (still) return 'idle';
  const K = T.keeper;
  if (react && t >= react.t0) { const u = t - react.t0;
    if (react.kind === 'nod' && u < K.nod.dip + K.nod.hold) return 'nod';
    if (react.kind === 'wave' && u < K.wave.beat * K.wave.beats) return Math.floor(u / K.wave.beat) % 2 ? 'wave2' : 'wave1'; }
  const k = slotIndex(t, K.act.slot), kind = hash(seed + 7, k) < .55 ? 'polish' : 'glance', dur = kind === 'polish' ? K.act.polish : K.act.glance, ph = inSlot(seed + 7, t, K.act.slot, dur);
  if (ph >= 0) { const u = ph * dur;
    if (kind === 'polish') return u < .2 || u > dur - .2 ? 'down' : Math.floor(u / K.act.beat) % 2 ? 'polish2' : 'polish1';
    return u < dur * .45 ? 'side' : u < dur * .55 ? 'blink' : 'idle'; }
  return inSlot(seed + 3, t, K.blink.slot, K.blink.dur) >= 0 ? 'blink' : 'idle';
};
/* where the keeper's picture fits in the shop's header without covering anything: the largest whole-number scale (of
   those given) and the lowest place at the right edge that clears every obstacle. panel and obstacles are boxes
   { x, y, w, h } in the same units; pad keeps a margin to the panel's frame. null: nowhere (the picture is left out) */
const fitBox = (panel, obstacles, w, h, scales = [3, 2, 1], pad = 6, step = 2, reach = .5) => {
  if (!panel) return null;
  const clear = b => !(obstacles || []).some(o => b.x < o.x + o.w + 4 && b.x + b.w > o.x - 4 && b.y < o.y + o.h + 2 && b.y + b.h > o.y - 2);
  /* the biggest scale first; at each, the right edge first, then a little further left (at most `reach` of the panel) */
  for (const k of scales) { const W = w * k, H = h * k; if (W > panel.w - pad * 2 || H > panel.h - pad * 2) continue;
    const x0 = panel.x + panel.w - pad - W, xMin = Math.max(panel.x + pad, panel.x + panel.w * (1 - reach) - pad);
    for (let x = x0; x >= xMin; x -= step * 4) for (let y = panel.y + panel.h - pad - H; y >= panel.y + pad; y -= step) { const b = { x, y, w: W, h: H }; if (clear(b)) return { ...b, k }; } }
  return null;
};

/* ---------- quest givers' portraits ---------- */
/* their mood from what you can see in the journal: eager while one of their quests is ready to hand in */
const portraitMood = states => (states || []).includes('ready') ? 'eager' : 'calm';
/* the frame at time t: { blink, breathe, eager } for the painter (js/folk.js DQ.folkFrameUrl); still: the plain face */
const portraitFrame = (seed, t, mood = 'calm', still = false) => {
  const eager = mood === 'eager'; if (still) return { blink: false, breathe: false, eager };
  const P = T.portrait, breathe = (((t + hash(seed, 1) * P.breath) % P.breath) < P.inhale);
  let blink = inSlot(seed, t, P.blink.slot, P.blink.dur) >= 0;
  /* expectant: a quicker double blink, as if waiting for you */
  if (eager && !blink) { const ph = inSlot(seed + 11, t, P.eager.slot, P.eager.dur * 2 + P.eager.gap); if (ph >= 0) { const u = ph * (P.eager.dur * 2 + P.eager.gap); blink = u < P.eager.dur || u > P.eager.dur + P.eager.gap; } }
  return { blink, breathe, eager };
};
const portraitKey = f => (f.eager ? 'e' : '') + (f.blink ? 'b' : '') + (f.breathe ? 'r' : '');

/* ---------- the field guide ---------- */
/* how the selected entry lives, from what you know of it: locked entries (a silhouette, ???) never move, so nothing about
   them shows by how they move. kind: the guide's kind (creature, fish, wood, mine, ...) */
const guideLife = ({ kind, locked = false, known = true } = {}) => {
  if (locked) return null;
  if (kind === 'creature') return known ? 'breathe' : null;
  if (kind === 'fish') return 'sway';
  if (kind === 'wood') return 'rustle';
  if (kind === 'mine') return 'glint';
  return null;
};
/* a creature at time t: the breath frame, and a little hop or lean now and then (in art pixels) */
const creatureAt = (seed, t, still = false) => {
  if (still) return { breathe: false, dx: 0, dy: 0 };
  const G = T.guide, breathe = ((t + hash(seed, 2) * G.breath) % G.breath) < G.inhale, ph = inSlot(seed + 5, t, G.idle.slot, G.idle.dur);
  if (ph < 0) return { breathe, dx: 0, dy: 0 };
  const hop = hash(seed + 5, slotIndex(t, G.idle.slot)) < .5, s = Math.sin(ph * Math.PI);
  return { breathe, dx: hop ? 0 : Math.round(s), dy: hop ? -Math.round(s) : 0 };
};
/* a fish: a slow sway, continuous, at most one art pixel each way */
const swayAt = (seed, t, still = false) => { if (still) return { dx: 0, dy: 0 }; const ph = (t / T.guide.sway + hash(seed, 3)) % 1, a = ph * Math.PI * 2; return { dx: +Math.sin(a).toFixed(3), dy: +(Math.sin(a * 2) * .5).toFixed(3) }; };
/* a tree: in a gust the crown leans a pixel with the wind and back, a few beats */
const rustleAt = (seed, t, still = false) => { if (still) return 0; const R = T.guide.rustle, ph = inSlot(seed, t, R.slot, R.beat * R.beats); return ph < 0 ? 0 : Math.floor(ph * R.beats) % 2 ? 0 : 1; };
/* a glint: the phase (0..1) of a sparkle now, or -1; slot and dur from the table */
const glintPhase = (seed, t, slot, dur, still = false) => still ? -1 : inSlot(seed, t, slot, dur);
/* where a glint sits: on a lit pixel near the top left of the art (light comes from the top left). px: { w, h, at(x, y)
   -> [r, g, b, a] }. Returns [x, y] in art pixels, or null when the art has nothing bright */
const glintSpot = (px, seed = 0) => { if (!px || !px.w) return null; const cand = [];
  for (let y = 0; y < px.h; y++) for (let x = 0; x < px.w; x++) { const c = px.at(x, y); if (!c || c[3] < 200) continue; const l = .299 * c[0] + .587 * c[1] + .114 * c[2];
    cand.push({ x, y, s: l - (x + y) * 2.2 }); }
  if (!cand.length) return null; cand.sort((a, b) => b.s - a.s || a.y - b.y || a.x - b.x); const top = cand.filter(c => c.s >= cand[0].s - 24).slice(0, 6); /* among the few brightest */
  const c = top[Math.floor(hash(seed, 9) * top.length) % top.length]; return [c.x, c.y]; };

/* ---------- the Collection and the Museum ---------- */
/* only what you have found may glint; which one now: one at a time, in turn, seeded */
const shelfPick = (t, n, seed = 0, still = false) => { if (still || !(n > 0)) return null; const S = T.shelf, ph = inSlot(seed, t, S.slot, S.dur); if (ph < 0) return null;
  return { i: Math.floor(hash(seed + 1, slotIndex(t, S.slot)) * n) % n, ph }; };

/* ---------- skill bars ---------- */
const shimmerOn = (lvl, max = 99) => lvl >= max;

DQ.LIFE = { T, gate, hash, seedOf, inSlot, slotIndex,
  smokeFor, mapPlan, cloudAt, cloudCells, puff, boatBob, birdsAt, glintsAt, clearSea, nearestSea,
  KEEPERS, keeperOf, KEEPER_FRAMES, keeperFrame, fitBox,
  portraitMood, portraitFrame, portraitKey,
  guideLife, creatureAt, swayAt, rustleAt, glintPhase, glintSpot,
  shelfPick, shimmerOn };
})();
