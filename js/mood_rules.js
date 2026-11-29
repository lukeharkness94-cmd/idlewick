/* Idlewick: music follows the mood, the rules (polish stage 6, owner 28 Nov 2026: "The music follows the mood (season,
   time of day, tension), composed or arranged to rest between phrases"; docs/polish-pass.md).
   - Night arrangements: at dusk and night by the player's clock (DQ.townHour / DQ.townLight, the same hour the towns
     use; "Always daytime" keeps the day), each region's theme is arranged sparser, softer, lower and slower, with
     longer rests. A pure transform of the theme's own data (nightTheme), never a new theme. The change waits for a
     phrase boundary and crossfades. Seasons add one small touch (seasonTouch): a winter bell, a spring harp.
   - The boss fight builds: a boss's or mini-boss's music starts thin and gains layers as its health falls (percussion,
     then the bass ostinato, then the full arrangement), each change on a bar line; a victory resolves to a cadence, a
     defeat fades out. Ordinary fights keep the combat theme as it is.
   - Music dips while reading: the conversation screen, a letter, a quest's detail or a long tooltip lowers the music
     only (never ambience) a little, with a mild low-pass. It never stacks with the pop-up hush (D.HUSH): the deeper of
     the two wins, as one state (duck).
   - Phrase rests: the sequencer leaves a bar (at night one or two) of near-silence every few bars, placed by the
     stage's own seeded hash, so a long session never drones.
   This file is only the timings table (seconds) and the decisions, as pure functions: no DOM, no audio, no use of the game's random roll,
   nothing read from or written to the save, so Node can test them (tests/polish-mood.cjs). js/audio.js plays what these
   decide; js/mood.js reads what is on screen for the reading dip. */
(() => {
const DQ = window.DQ;

/* ---------- the timings, in seconds ---------- */
const T = {
  /* a day/night change waits for the phrase boundary, then the old arrangement fades out as the new one rises in over
     about this long (the time a fade takes to be most of the way there) */
  night: { crossfade: 2.4 },
  /* a change of theme (a new town, a fight starting) still crossfades at once, as before */
  theme: { crossfade: .6 },
  /* the boss: after the cadence the old music rings out over `tail`; a defeat fades it over `fade`, then `gap` of
     silence before the town's own theme comes back. `defeatWindow`: a death this recent counts as the fight's end */
  boss: { tail: 1.6, fade: 2.6, gap: 1.4, defeatWindow: 4 },
  /* the reading dip: down in 0.4 s, back in 0.8 s; a quest detail counts as read after `dwell` without a click or key,
     and stops counting after `most` (the player has wandered off); a tooltip counts once it has stayed `dwell` */
  read: { down: .4, up: .8, dwell: 1.2, most: 90, check: .25 }
};

/* ---------- the arrangements (factors and counts, not times) ---------- */
const ARR = {
  /* night: 14% slower, about 3 dB softer, a darker filter, the lead an octave down when it sits high, the
     accompaniment on every other beat, only the kick's downbeat left of the drums, half as loud */
  night: { tempo: .86, gain: .7, cutoff: 1150, lead: -12, leadFrom: 64, accEvery: 2, drumGain: .55, from: .5, back: .35 },
  /* the seasons' small touches on the region themes (never fights): winter doubles a bar's first note with a soft bell
     two octaves up, spring with a harp an octave up, autumn is a shade warmer; summer is as composed */
  season: { winter: { chime: { inst: 'bell', oct: 24, v: .18 } }, spring: { chime: { inst: 'harp', oct: 12, v: .32 } }, autumn: { cutoff: 1600 }, summer: {} },
  /* the boss's layers by the share of its health left: <= .75 percussion, <= .45 the bass ostinato, <= .2 everything.
     The opening layer keeps the timpani as a heartbeat, and the thin layers are
     played louder (`gain`), so a boss never sounds smaller than an ordinary fight while it builds */
  boss: {
    at: [.75, .45, .2],
    parts: [
      { pad: true, lead: true, acc: false, bass: false, drums: ['timp'], gain: 1.8 },
      { pad: true, lead: true, acc: false, bass: false, drums: ['k', 's', 'timp'], gain: 1.6 },
      { pad: true, lead: true, acc: true, bass: true, drums: ['k', 's', 'timp'] },
      { pad: true, lead: true, acc: true, bass: true, drums: 'all' }
    ]
  },
  /* rests: after this many bars (picked by the seeded hash), this many bars of near-silence. Fights do not rest */
  rest: { day: { gaps: [4, 5, 6, 7, 8], len: [1, 1] }, night: { gaps: [3, 4, 5, 6], len: [1, 2] } },
  phrase: 8
};
const ALL = { pad: true, lead: true, acc: true, bass: true, drums: 'all' };

/* ---------- the stage's own randomness: a hash of a seed and a counter ---------- */
const mix = (a, b) => { let h = ((a >>> 0) ^ Math.imul((b + 0x9e3779b9) | 0, 0x85ebca6b)) >>> 0;
  h ^= h >>> 16; h = Math.imul(h, 0x7feb352d) >>> 0; h ^= h >>> 15; h = Math.imul(h, 0x846ca68b) >>> 0; h ^= h >>> 16; return h >>> 0; };
const unit = (seed, k) => mix(seed, k) / 4294967296;
const seedOf = s => [...String(s)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);

/* ---------- night ---------- */
/* day or night from the town clock's darkness (0 day, 1 night), with a little hysteresis so dusk never flaps */
const variantFor = ({ dark = 0, prev = 'day' } = {}) => prev === 'night' ? (dark > ARR.night.back ? 'night' : 'day') : (dark >= ARR.night.from ? 'night' : 'day');
/* the night arrangement of a region theme: same key, mode, chords and tune, fewer notes, slower, softer, lower */
const nightTheme = (th, A = ARR.night) => {
  if (!th || th.fight || th.night) return th;
  const beat = th.steps === 12 ? 3 : 4, reg = (th.root || 0) + 12 + (th.high || 0);
  /* the tune keeps the notes on the beat and the long ones; every motif keeps at least its first note */
  const motifs = (th.motifs || []).map(m => { if (!m) return m; const keep = m.filter(([s, , len]) => s % beat === 0 || len >= beat); return keep.length ? keep : [m[0]]; });
  const drums = th.drums && th.drums.k ? { k: th.drums.k.slice(0, 1) } : null;
  return Object.assign({}, th, { night: true, bpm: Math.round(th.bpm * A.tempo), gain: (th.gain || 1) * A.gain, cutoff: Math.min(th.cutoff || 20000, A.cutoff),
    high: (th.high || 0) + (reg >= A.leadFrom ? A.lead : 0), motifs, drums, accEvery: A.accEvery, drumGain: (th.drumGain || 1) * A.drumGain, rest: 'night' });
};
/* a season's small touch on a region theme (never on a fight or the title) */
const seasonTouch = (th, season) => {
  if (!th || th.fight || th.title) return th; const s = ARR.season[season]; if (!s) return th;
  const out = Object.assign({}, th, { season });
  if (s.chime) out.chime = Object.assign({}, s.chime);
  if (s.cutoff) out.cutoff = Math.min(th.cutoff || 20000, s.cutoff);
  return out;
};
/* everything a theme becomes in this mood: { variant: 'day' | 'night', season } */
const arrange = (th, mood) => {
  if (!th || th.fight || !mood) return th; let out = th;
  if (!th.title) out = seasonTouch(out, mood.season);
  if (mood.variant === 'night' && !th.title) out = nightTheme(out);
  if (!out.rest) out = Object.assign({}, out, { rest: 'day' });
  return out;
};
const keyOf = (id, mood) => [id, mood ? mood.variant : '-', mood && mood.season ? mood.season : '-'].join('|');
/* a change of arrangement (not of theme) waits for a phrase boundary or the start of a rest */
const swapReady = ({ bar = 0, phrase = ARR.phrase, restStart = false } = {}) => !!restStart || bar % phrase === 0;

/* ---------- the boss ---------- */
const bossLayer = frac => { const f = Math.max(0, Math.min(1, +frac)); if (!isFinite(+frac)) return 0; return ARR.boss.at.filter(a => f <= a).length; };
/* within one fight the layers only rise (a boss that heals keeps its tension) */
const bossLayerNext = (prev, frac) => Math.max(prev || 0, bossLayer(frac));
const bossParts = layer => layer == null ? ALL : ARR.boss.parts[Math.max(0, Math.min(ARR.boss.parts.length - 1, layer))];
const drumOn = (parts, k) => parts.drums === 'all' || (Array.isArray(parts.drums) && parts.drums.includes(k));
/* the victory cadence: the dominant chord struck (half a bar), then the tonic held for a bar and a half under a bell,
   with a timpani roll into it. Steps are the theme's own; degrees are scale degrees above the tonic */
const cadence = th => { const n = (th && th.steps) || 16, h = n / 2;
  return { bars: 2, steps: n * 2,
    notes: [
      ...[4, 6, 8].map(deg => ({ inst: 'brass', at: 0, deg, oct: 0, len: h * .85, v: .3 })),
      { inst: 'bass', at: 0, deg: 4, oct: -24, len: h * .9, v: .9 },
      ...[0, 2, 4, 7].map(deg => ({ inst: 'brass', at: h, deg, oct: 0, len: n * 1.3, v: .26 })),
      ...[0, 2, 4].map(deg => ({ inst: 'pad', at: h, deg, oct: 0, len: n * 1.5, v: .5 })),
      { inst: 'bass', at: h, deg: 0, oct: -24, len: n * 1.4, v: .9 },
      { inst: 'bell', at: h, deg: 7, oct: 0, len: n, v: .4 }
    ],
    drums: [...[h - 4, h - 3, h - 2, h - 1].map((at, i) => ({ k: 'timp', at, v: .35 + i * .1 })), { k: 'timp', at: h, v: .8 }] };
};

/* ---------- the reading dip ---------- */
const READ = { db: -6, cutoff: 2600, tipChars: 160 };
/* what is being read, if anything: { story, letter, quest, sinceInput, tipChars, tipFor } (seconds) */
const readingKind = ({ story = false, letter = false, quest = false, sinceInput = 0, tipChars = 0, tipFor = 0 } = {}) => {
  if (story) return 'story'; if (letter) return 'letter';
  if (tipChars >= READ.tipChars && tipFor >= T.read.dwell) return 'tip';
  if (quest && sinceInput >= T.read.dwell && sinceInput <= T.read.most) return 'quest';
  return null;
};
/* the one state: the pop-up hush and the reading dip together. The music's level is the deeper of the two; `node` is
   what the music-only stage after the hush must add (0 dB and wide open whenever the hush is already as deep) */
const duck = ({ hush = false, read = false, hushDb = -9, hushCut = 1800, open = 20000 } = {}) => {
  const hd = hush ? hushDb : 0, rd = read ? READ.db : 0, hc = hush ? hushCut : open, rc = read ? READ.cutoff : open;
  const db = Math.min(hd, rd), cutoff = Math.min(hc, rc);
  return { db, cutoff, by: !hush && !read ? null : hd <= rd ? 'hush' : 'read', node: { db: db - hd, cutoff: cutoff < hc ? cutoff : open } };
};
/* how long the music-only stage takes to move: with the hush when the hush moved (so the two glide together and the sum
   never overshoots), else the reading dip's own times */
const duckRamp = ({ cause = 'read', on = true, hush = { down: .25, up: .6 } } = {}) => cause === 'hush' ? (on ? hush.down : hush.up) : (on ? T.read.down : T.read.up);

/* ---------- rests ---------- */
const restGap = (seed, k, kind = 'day') => { const R = ARR.rest[kind] || ARR.rest.day; return R.gaps[Math.floor(unit(seed, 2 * k) * R.gaps.length)]; };
const restLen = (seed, k, kind = 'day') => { const R = ARR.rest[kind] || ARR.rest.day; return R.len[0] + Math.floor(unit(seed, 2 * k + 1) * (R.len[1] - R.len[0] + 1)); };
/* the first n slots of a theme's run: 'play' or 'rest' (tests; the sequencer steps through the same gaps) */
const restPlan = (seed, n, kind = 'day') => { const out = []; let k = 0;
  while (out.length < n) { for (let i = restGap(seed, k, kind); i > 0 && out.length < n; i--) out.push('play'); for (let i = restLen(seed, k, kind); i > 0 && out.length < n; i--) out.push('rest'); k++; }
  return out; };

/* ---------- when any of it applies ---------- */
/* nothing in a simulation, a forecast or a hidden window; automated browsers keep the plain music unless forced */
const gate = ({ sim = false, forecasting = false, hidden = false, automated = false, forced = false } = {}) => !(sim || forecasting || hidden) && (!automated || forced);

DQ.MOOD = { T, ARR, READ, mix, unit, seedOf, variantFor, nightTheme, seasonTouch, arrange, keyOf, swapReady, bossLayer, bossLayerNext, bossParts, drumOn, cadence, readingKind, duck, duckRamp, restGap, restLen, restPlan, gate };
})();
