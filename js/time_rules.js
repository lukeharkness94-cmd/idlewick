/* Idlewick: time passing, the rules (polish stage 5, owner 28 Nov 2026: "the big ones (a new season, a new chapter) get a
   short title moment that takes no clicks"; docs/polish-pass.md). Four moments of time get a title in the shared
   title-moment style (js/title_moment.js): a new day, the season turning, the first arrival in a region and the start of
   a main-story chapter that has no scene of its own. This file is only the timings table and the decisions, as pure
   functions (no DOM, no audio, no randomness, nothing read from or written to the save), so Node can test them
   (tests/polish-time.cjs). js/time.js draws and plays what they decide; js/audio.js holds the sounds they name.
   The one thing kept in the save is S.seen.days = { last, n, season }: the day last played (by the player's clock,
   counted from dawn), how many days have been played and the season last greeted. Nothing in the save says which days
   were played, so the count cannot be derived; nothing in progression reads it. */
(() => {
const DQ = window.DQ;

/* ---------- the timings, in seconds: the picture and the sound both read these ---------- */
const T = {
  /* a title rises in, holds and fades; a bigger turn holds a little longer: day 2.2 s, chapter 2.6 s, region 2.7 s and
     season 2.9 s in all */
  title: { in: .3, out: .4, hold: { day: 1.5, chapter: 1.9, region: 2, season: 2.2 } },
  /* when each sound starts after the title begins to rise; each sound lasts about as long as its title */
  sound: { day: .05, season: 0, region: .1, chapter: 0 },
  /* the little pictures: how long a leaf, a petal or a flake takes to fall through, one rain streak's fall, a
     butterfly's wingbeat, a band of mist or a cloud crossing; the still frame shown under Reduce effects */
  pic: { leaf: 2.6, petal: 3.4, snow: 3.8, rain: .5, wing: .24, flight: 4, mist: 7, cloud: 12, twinkle: 1.6, still: 1.3 },
  /* how long a waiting title may wait behind a pop-up or a fight on the stage before it is let go (a level milestone
     always gets its moment and a find goes stale after a minute, as in stage 1) */
  queue: { day: 900, season: 900, region: 300, chapter: 300, level: Infinity, find: 60 },
  /* how often the clock is looked at while the game runs, and how recent an input must be for it to count as play */
  check: 5, playing: 120,
  /* the first-hour flow: no time title until the first quest is handed in and half an hour has been played */
  firstRun: 1800,
  /* interface motion: ease-out, about a quarter of a second, no bounce */
  ui: .25
};
/* the hour (by the player's clock) when a new day begins; before it, it is still last night */
const DAWN = 6;
const KINDS = ['day', 'season', 'region', 'chapter'];
const titleTimes = type => { const hold = T.title.hold[type] || T.title.hold.day;
  return { in: T.title.in, hold, out: T.title.out, total: +(T.title.in + hold + T.title.out).toFixed(3) }; };

/* ---------- days and seasons, by the player's own clock ---------- */
const two = n => String(n).padStart(2, '0');
/* the date of the day being played: the clock moved back to dawn, so 2 a.m. still belongs to yesterday */
const shifted = (date, dawn = DAWN) => new Date(date.getFullYear(), date.getMonth(), date.getDate(), date.getHours() - dawn, date.getMinutes());
const dayKey = (date, dawn = DAWN) => { const d = shifted(date, dawn); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
/* the same months as DQ.season() (js/hearth.js): winter is December to February */
const MONTHS = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'];
const seasonOf = (date, dawn = DAWN) => MONTHS[shifted(date, dawn).getMonth()];
/* one key per season as it is lived: the winter that starts in December 2026 runs into 2027 under one key */
const seasonKey = (date, dawn = DAWN) => { const d = shifted(date, dawn), m = d.getMonth(); return `${MONTHS[m]}:${m < 2 ? d.getFullYear() - 1 : d.getFullYear()}`; };
/* an older save has no record: its days played are at least the distinct days its journal was written on, and today */
const seedDays = (times, date, dawn = DAWN) => { const now = date.getTime(), keys = new Set([dayKey(date, dawn)]);
  for (const t of times || []) if (Number.isFinite(t) && t > 0 && t <= now) keys.add(dayKey(new Date(t), dawn));
  return keys.size; };
/* the step: given the record and the clock, the new record and the moment due (null for none). The first day of a
   record (a new hero, or an older save meeting this for the first time) is counted without a season title; a day later
   in the same season gives a day title; the first day of a new season gives the season title, which carries the day.
   The same day, or a clock set back, changes nothing, so no moment is ever given twice. In the first-hour flow the
   record still moves on, silently. */
const step = (rec, date, { firstRun = false, seed = 1, dawn = DAWN } = {}) => {
  const key = dayKey(date, dawn), skey = seasonKey(date, dawn), season = seasonOf(date, dawn);
  if (!rec || typeof rec.last !== 'string') { const n = Math.max(1, Math.floor(+seed) || 1);
    return { rec: { last: key, n, season: skey }, moment: firstRun ? null : { type: 'day', day: n, season, first: true } }; }
  if (key <= rec.last) return { rec, moment: null };
  const n = Math.max(1, Math.floor(+rec.n) || 1) + 1, next = { last: key, n, season: skey };
  if (firstRun) return { rec: next, moment: null };
  return { rec: next, moment: skey !== rec.season ? { type: 'season', day: n, season, key: skey } : { type: 'day', day: n, season } };
};
/* the first-hour flow: the opening playing, the first quest not yet handed in, or under half an hour of play */
const suppressed = ({ opening = false, firstQuestDone = false, playtime = 0 } = {}) => !!opening || !firstQuestDone || (+playtime || 0) < T.firstRun * 1000;

/* ---------- the words ---------- */
/* the weather as town_life.js has it now, in a word or two; none when the weather is switched off */
const weatherWord = (wx, town, on = true) => on === false ? '' : ({ rain: 'light rain', snow: 'snow', mist: town === 'saltmere' ? 'sea mist' : 'mist', cloud: 'low cloud', clear: 'clear skies' })[wx] || '';
const SEASONS = {
  autumn: ['Autumn on the old road', 'Leaves in the well bucket again.'],
  winter: ['Winter on the old road', 'Boots by the fire. Kettle on.'],
  spring: ['Spring on the old road', 'Mud, blossom and lambs, in that order.'],
  summer: ['Summer on the old road', 'Long evenings. The bees have opinions.']
};
/* a first arrival: one line each, in the game's voice */
const ARRIVALS = {
  willowbrook: 'Home, more or less. Mind the third stair.',
  mossbarrow: 'Sheep, a windmill and a chapel with no bell.',
  saltmere: 'Salt, pitch and dinners eaten in a hurry.',
  ironpeak: 'Get warm first. Your eyebrows have frozen.',
  gloomfen: 'Don’t answer if the water says your name.',
  emberfall: 'Ash on everything, and every roof put back.',
  skyreach: 'Mind the bridges. Some are missing a middle.',
  hollow: 'No birds up here. Your footsteps arrive late.'
};
const dayText = ({ day, town = '', weather = '' }) => ({ small: 'A new day', big: `Day ${day}`, line: [town, weather].filter(Boolean).join(' · ') });
const seasonText = ({ season, day, town = '', weather = '' }) => { const s = SEASONS[season] || SEASONS.autumn;
  return { small: [`Day ${day}`, town, weather].filter(Boolean).join(' · '), big: s[0], line: s[1] }; };
const regionText = ({ id, name, tag = '' }) => ({ small: tag || 'A new region', big: name, line: ARRIVALS[id] || '' });
const chapterText = ({ name, giver = '', town = '' }) => ({ small: 'New chapter', big: name, line: [giver, town].filter(Boolean).join(' · ') });

/* ---------- which moments are due ---------- */
/* a main-story chapter starts when its quest is accepted, unless the story screen already gives it a scene */
const chapterDue = ({ main = false, hasScene = false, before = '', after = '' } = {}) => !!main && !hasScene && before === 'new' && (after === 'active' || after === 'ready');
/* a region's first arrival: only when the travel landed there and it had never been visited */
const arrivalDue = ({ first = false, here = false } = {}) => !!first && !!here;

/* ---------- one title at a time: the gate, the queue and the order ---------- */
/* drop: nothing at all (a simulation, a forecast, time away, a hidden window); queue: wait (a pop-up, the story screen,
   the opening or a fight on the combat stage); still: show the end state without motion; show: play it */
const gate = ({ sim = false, forecasting = false, hidden = false, offline = false, calm = false, popup = false, fight = false, opening = false } = {}) => {
  if (sim || forecasting || hidden || offline) return 'drop';
  if (popup || fight || opening) return 'queue';
  return calm ? 'still' : 'show';
};
/* the order when several wait: a region you just reached, then a chapter, the season, a milestone level, the day, a find */
const PRIORITY = { region: 6, chapter: 5, season: 4, level: 3, day: 2, find: 1 };
const weightOf = m => (PRIORITY[m.type] || 0) * 1e6 + (m.type === 'level' ? (m.rank || 0) * 1000 + (m.level || 0) : m.type === 'find' ? (m.band || 0) * 10 : 0);
/* at most one waiting title per kind: a bigger one replaces a smaller, a newer replaces an equal one (the day you are
   in, the region you are in); the season carries the day, so a waiting day gives way to it */
const queueAdd = (queue, m, now) => {
  let q = (queue || []).filter(x => x.type !== m.type || weightOf(x) > weightOf(m));
  if (m.type === 'season') q = q.filter(x => x.type !== 'day');
  if (m.type === 'day' && q.some(x => x.type === 'season')) return q;
  if (!q.some(x => x.type === m.type)) q.push({ ...m, at: now });
  return q;
};
/* a title that waited too long is let go */
const queueReady = (queue, now) => (queue || []).filter(x => (now - (x.at || 0)) / 1000 <= (T.queue[x.type] ?? Infinity));
/* the next to show: the highest priority, then the one that has waited longest */
const queueNext = queue => (queue || []).slice().sort((a, b) => weightOf(b) - weightOf(a) || (a.at || 0) - (b.at || 0))[0] || null;

/* ---------- the little pictures ---------- */
/* the phase of the day for the picture, from the hour (the same thresholds as DQ.townLight in js/town_life.js); under
   Always daytime the hour is noon and the picture is plain day */
const smooth = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
const phaseOf = h => { const dark = h < 12 ? 1 - smooth(4.8, 7.4, h) : smooth(17.6, 21.2, h), warm = Math.max(1 - Math.abs(h - 18.9) / 1.9, 1 - Math.abs(h - 6.1) / 1.5, 0);
  return dark > .8 ? 'night' : warm > .2 || dark > .3 ? (h < 12 ? 'dawn' : 'dusk') : 'day'; };
/* where the sun (or the moon) stands in the 32 x 32 day picture: low on the left at dawn, high by day, low on the right
   at dusk; the moon high at night */
const sunAt = h => { const p = phaseOf(h); if (p === 'night') return { body: 'moon', x: 22, y: 6 };
  const k = Math.max(0, Math.min(1, (h - 5) / 15)); return { body: 'sun', x: Math.round(5 + k * 22), y: Math.round(12 - Math.sin(k * Math.PI) * 8) }; };
/* a particle's place at t seconds: falling (leaves, petals, snow, rain) or fluttering (butterflies), from its own index
   and a fixed hash, never from Math.random; the same t always gives the same place */
const hash = i => { let h = (i + 1) * 2654435761 >>> 0; h ^= h >>> 15; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 13; return (h >>> 0) / 4294967296; };
const drift = (kind, i, t, w = 32, h = 32) => {
  const r = hash(i), r2 = hash(i + 97), P = T.pic;
  if (kind === 'butterfly') { const per = P.flight * (1 + r * .4), a = (t / per + r) * Math.PI * 2;
    return { x: Math.round(w / 2 + Math.sin(a) * (w * .34) + Math.sin(a * 2.3) * 2), y: Math.round(h * .42 + Math.cos(a * 1.4) * (h * .2)), f: Math.floor(t / P.wing + i) % 2 }; }
  const per = { leaf: P.leaf, petal: P.petal, snow: P.snow, rain: P.rain }[kind] || P.leaf, sway = kind === 'rain' ? 0 : kind === 'snow' ? 1.5 : 3;
  const k = ((t / (per * (1 + r2 * .35))) + r) % 1, y = Math.floor(k * (h + 4)) - 2;
  const x = kind === 'rain' ? Math.round((r * (w + 8) - k * 6 + w) % (w + 8)) - 4 : Math.round(r * w + Math.sin((t / per + r) * Math.PI * 2) * sway);
  return { x: ((x % w) + w) % w, y, f: Math.floor((t / per) * 4 + i) % 2 };
};
/* how many particles each picture carries */
const PARTICLES = { autumn: ['leaf', 6], winter: ['snow', 12], spring: ['petal', 6], summer: ['butterfly', 2], rain: ['rain', 12], snow: ['snow', 12] };

DQ.TIME = { T, DAWN, KINDS, PRIORITY, SEASONS, ARRIVALS, PARTICLES, titleTimes, dayKey, seasonOf, seasonKey, seedDays, step, suppressed,
  weatherWord, dayText, seasonText, regionText, chapterText, chapterDue, arrivalDue, gate, weightOf, queueAdd, queueReady, queueNext, phaseOf, sunAt, drift };
})();
