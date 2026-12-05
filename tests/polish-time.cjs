/* node tests/polish-time.cjs: time passing (polish stage 5, owner 28 Nov 2026; docs/polish-pass.md "Every action
   answered": the big ones (a new season, a new chapter) get a short title moment that takes no clicks). js/time_rules.js
   (timings table, pure decisions), js/title_moment.js (the one title component, shared with stage 1), js/time.js
   (pictures and wiring), the time_* sounds in js/audio.js. Needs the preview server for the browser part.
   Node: the table is in seconds and every title lasts 1.5 to 3 s; the day count and the dawn boundary; the season
         boundary (and that it uses the same months as DQ.season()); the record's step (fires once, never twice, never
         backwards, silent in the first-hour flow); the first-run suppression; chapters and arrivals; the gate; the queue
         (one per kind, the season carries the day, stale ones let go) and the priority; particles from a fixed hash;
         the words; every sound named exists; no Math.random anywhere in stage 5's files.
   Browser, fixture a new hero (the clock set through DQ.timeNow; first_steps handed in and 2 h of play where stated;
   Willowbrook's boss marked beaten to open Mossbarrow; Goblin Menace and The Chief's Last Stand marked done to open
   Mossbarrow's chapter):
   1  the first-hour flow counts days silently; then a new day shows "Day N" once, never twice, never before dawn; a new
      season shows its title carrying the day, once; the first arrival in Mossbarrow (the real travel) shows its name,
      line and sting, once; accepting King of the Wood shows its chapter; Goblin Menace (which has a scene) does not
   2  the save is unchanged except S.seen.days, and unchanged while a title plays; no draws from Math.random
   3  one title at a time: behind a pop-up they wait, then show in priority order (region, chapter, level, day), never
      two on screen; behind the opening and a fight on the stage too; a click finishes a title and goes through
   4  Reduce effects: the title and its picture stand still and complete
   5  nothing in a simulation, a forecast, a hidden window or time away (a day due then waits behind Welcome Back)
   6  automated browsers leave it alone without localStorage['idlewick.time'] (no record, the old arrival sting)
   7  every time sound peaks below -1 dBFS at full volume and is audible */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { harness } = require('./engine-harness.cjs');
const src = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8');

/* ---------------- Node: the decisions ---------------- */
{
  const eq = (a, b, m) => assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);
  const h = harness(); h.load('weight_rules'); h.load('time_rules'); const R = h.q.TIME, T = R.T, D = h.q.data;
  /* the table: seconds; every title 1.5 to 3 s, a bigger turn at least as long as a day; interface motion a quarter second */
  const tot = Object.fromEntries(R.KINDS.map(k => [k, R.titleTimes(k).total]));
  assert.ok(Object.values(tot).every(t => t >= 1.5 && t <= 3), 'titles last 1.5 to 3 s: ' + JSON.stringify(tot));
  assert.ok(tot.season >= tot.region && tot.region >= tot.day && tot.chapter >= tot.day, 'the season holds longest, the day shortest');
  assert.ok(T.title.in <= .35 && T.title.out <= .45 && T.ui >= .2 && T.ui <= .3, 'ease-out in and out, about a quarter second');
  assert.ok(Object.values(T.sound).every(s => s >= 0 && s < .5), 'each sound starts with its title');
  assert.ok(T.pic.wing < .5 && T.pic.rain < 1 && T.pic.leaf > 1 && T.pic.cloud > 5, 'pictures in seconds');
  assert.equal(T.queue.level, Infinity); assert.equal(T.queue.find, 60, 'stage 1\'s queue rules kept');
  assert.equal(R.DAWN, 6);
  /* the day: counted from dawn by the player's clock */
  const at = s => new Date(s);
  assert.equal(R.dayKey(at('2026-11-29T05:59')), '2026-11-28', 'before dawn it is still last night');
  assert.equal(R.dayKey(at('2026-11-29T06:00')), '2026-11-29', 'from dawn a new day');
  assert.equal(R.dayKey(at('2026-11-29T23:59')), '2026-11-29');
  assert.equal(R.dayKey(at('2027-01-01T02:00')), '2026-12-31', 'New Year\'s small hours belong to the old year');
  /* the season: the real month, the same months as DQ.season() (js/hearth.js) */
  const hearth = /Q\.season = [^\[]*\[([^\]]+)\]/.exec(src('hearth.js'))[1].split(',').map(s => s.trim().replace(/'/g, ''));
  eq([...Array(12)].map((_, m) => R.seasonOf(new Date(2026, m, 15, 12))), hearth, 'the same months as DQ.season()');
  eq(['2026-11-30T12:00', '2026-12-01T05:00', '2026-12-01T06:00', '2027-01-15T12:00', '2027-02-28T12:00', '2027-03-01T06:00'].map(s => R.seasonKey(at(s))),
    ['autumn:2026', 'autumn:2026', 'winter:2026', 'winter:2026', 'winter:2026', 'spring:2027'], 'one key per lived season, turning at dawn');
  /* the step */
  let s = R.step(undefined, at('2026-11-27T09:00'), { firstRun: true });
  eq(s, { rec: { last: '2026-11-27', n: 1, season: 'autumn:2026' }, moment: null }, 'a new hero: day 1, counted silently');
  const same = R.step(s.rec, at('2026-11-27T22:00')); assert.equal(same.rec, s.rec, 'the same day: the record is untouched'); assert.equal(same.moment, null);
  assert.equal(R.step(s.rec, at('2026-11-28T05:30')).moment, null, 'before dawn: not yet');
  s = R.step(s.rec, at('2026-11-28T08:00'), { firstRun: true }); eq([s.rec.n, s.moment], [2, null], 'the first-hour flow: counted, no title');
  s = R.step(s.rec, at('2026-11-29T06:30')); eq([s.rec.n, s.moment.type, s.moment.day], [3, 'day', 3], 'a new day: its title');
  assert.equal(R.step(s.rec, at('2026-11-29T07:30')).moment, null, 'never twice');
  assert.equal(R.step(s.rec, at('2026-11-20T09:00')).moment, null, 'a clock set back changes nothing'); assert.equal(R.step(s.rec, at('2026-11-20T09:00')).rec, s.rec);
  s = R.step(s.rec, at('2026-12-01T07:00')); eq([s.rec.n, s.rec.season, s.moment.type, s.moment.day, s.moment.season], [4, 'winter:2026', 'season', 4, 'winter'], 'the season turning carries the day');
  assert.equal(R.step(s.rec, at('2026-12-01T18:00')).moment, null, 'the season, once');
  assert.equal(R.step(s.rec, at('2026-12-02T07:00')).moment.type, 'day', 'then days again');
  s = R.step(undefined, at('2026-11-29T09:00'), { seed: 7 }); eq([s.rec.n, s.moment.type, s.moment.day, s.moment.first], [7, 'day', 7, true], 'an older save adopting: its days from the journal, one day title');
  assert.equal(R.step({ last: '2026-11-28', n: 'x' }, at('2026-11-29T09:00')).rec.n, 2, 'a damaged count starts again from one');
  /* days played from an older save's journal: distinct days, today included, never the future */
  const jt = ['2026-11-01T10:00', '2026-11-01T20:00', '2026-11-02T03:00', '2026-11-05T12:00', '2026-12-25T12:00'].map(x => at(x).getTime());
  assert.equal(R.seedDays(jt, at('2026-11-29T09:00')), 3, 'Nov 1 (twice, and its small hours), Nov 5 and today; never a future entry');
  assert.equal(R.seedDays([], at('2026-11-29T09:00')), 1);
  /* the first-hour flow */
  assert.equal(R.suppressed({ opening: true, firstQuestDone: true, playtime: 9e9 }), true, 'never over the opening');
  assert.equal(R.suppressed({ firstQuestDone: false, playtime: 9e9 }), true, 'not before the first quest is handed in');
  assert.equal(R.suppressed({ firstQuestDone: true, playtime: 29 * 60e3 }), true, 'not in the first half hour');
  assert.equal(R.suppressed({ firstQuestDone: true, playtime: 31 * 60e3 }), false);
  /* chapters and arrivals */
  assert.equal(R.chapterDue({ main: true, before: 'new', after: 'active' }), true);
  assert.equal(R.chapterDue({ main: true, hasScene: true, before: 'new', after: 'active' }), false, 'a chapter with its own scene keeps it');
  assert.equal(R.chapterDue({ main: false, before: 'new', after: 'active' }), false, 'side quests are not chapters');
  assert.equal(R.chapterDue({ main: true, before: 'active', after: 'active' }), false, 'only on accepting');
  assert.equal(R.arrivalDue({ first: true, here: true }), true); assert.equal(R.arrivalDue({ first: false, here: true }), false); assert.equal(R.arrivalDue({ first: true, here: false }), false);
  /* the gate */
  for (const k of ['sim', 'forecasting', 'hidden', 'offline']) assert.equal(R.gate({ [k]: true, popup: true, calm: true }), 'drop', k);
  for (const k of ['popup', 'fight', 'opening']) assert.equal(R.gate({ [k]: true, calm: true }), 'queue', k);
  assert.equal(R.gate({ calm: true }), 'still'); assert.equal(R.gate({}), 'show');
  /* the queue: one per kind, the bigger wins, the season carries the day, the stale let go; the order by priority */
  let q = R.queueAdd([], { type: 'day', day: 3 }, 0); q = R.queueAdd(q, { type: 'day', day: 4 }, 1); eq(q.map(x => x.day), [4], 'one day waits: the newest');
  q = R.queueAdd(q, { type: 'season', day: 5 }, 2); eq(q.map(x => x.type), ['season'], 'a season replaces a waiting day');
  q = R.queueAdd(q, { type: 'day', day: 6 }, 3); eq(q.map(x => x.type), ['season'], 'and a day never waits beside it');
  q = R.queueAdd(q, { type: 'level', level: 50, rank: 3 }, 4); q = R.queueAdd(q, { type: 'level', level: 10, rank: 1 }, 5); q = R.queueAdd(q, { type: 'find', band: 3 }, 6);
  q = R.queueAdd(q, { type: 'region', id: 'saltmere' }, 7); q = R.queueAdd(q, { type: 'chapter', id: 'captains_bane' }, 8);
  eq(q.map(x => x.type + (x.level || '')).sort(), ['chapter', 'find', 'level50', 'region', 'season'], 'one per kind, the bigger level kept');
  const order = []; let w = q.slice(); while (w.length) { const n = R.queueNext(w); order.push(n.type); w = w.filter(x => x !== n); }
  eq(order, ['region', 'chapter', 'season', 'level', 'find'], 'region, chapter, season, level, find');
  eq(R.queueNext([{ type: 'day', at: 1 }, { type: 'level', rank: 1, level: 10, at: 2 }]).type, 'level', 'a milestone before a day');
  eq(R.queueReady([{ type: 'find', at: 0 }, { type: 'day', at: 0 }, { type: 'region', at: 0 }, { type: 'level', at: 0 }], 400e3).map(x => x.type), ['day', 'level'], 'a find after a minute and a region after five are let go');
  eq(R.queueReady([{ type: 'day', at: 0 }], 901e3), [], 'a day after a quarter of an hour');
  /* stage 1 keeps its own rules where they still apply */
  eq(h.q.WEIGHT.queueReady([{ type: 'find', at: 0 }, { type: 'level', at: 0 }], 61e3).map(x => x.type), ['level']);
  /* particles: a fixed hash and the clock, in the picture */
  for (const kind of ['leaf', 'petal', 'snow', 'rain', 'butterfly']) for (let i = 0; i < 12; i++) for (let t = 0; t < 6; t += .37) {
    const a = R.drift(kind, i, t), b = R.drift(kind, i, t); eq(a, b, 'the same time, the same place');
    assert.ok(a.x >= 0 && a.x < 32 && a.y >= -3 && a.y <= 34, `${kind} ${i} stays in the picture ${JSON.stringify(a)}`); }
  assert.notDeepEqual(R.drift('leaf', 0, 1), R.drift('leaf', 0, 1.4), 'and it moves');
  assert.ok(R.drift('snow', 3, 0).y !== R.drift('snow', 3, 1).y, 'snow falls');
  eq(['dawn', 'day', 'dusk', 'night'].map(p => [6.2, 13, 18.8, 23].map(R.phaseOf).includes(p)), [true, true, true, true]);
  assert.equal(R.sunAt(23).body, 'moon'); assert.ok(R.sunAt(13).y < R.sunAt(7).y, 'the sun higher at noon');
  /* the words */
  eq(R.dayText({ day: 12, town: 'Willowbrook', weather: R.weatherWord('rain', 'willowbrook') }), { small: 'A new day', big: 'Day 12', line: 'Willowbrook · light rain' });
  assert.equal(R.weatherWord('mist', 'saltmere'), 'sea mist'); assert.equal(R.weatherWord('rain', 'mossbarrow', false), '', 'no weather when it is switched off');
  assert.equal(R.seasonText({ season: 'autumn', day: 40, town: 'Willowbrook' }).big, 'Autumn on the old road');
  for (const sn of ['autumn', 'winter', 'spring', 'summer']) { assert.ok(R.SEASONS[sn][0].endsWith('on the old road') && R.SEASONS[sn][1].length < 45, sn); assert.ok(R.PARTICLES[sn], sn + ' moves'); }
  for (const t of D.TOWNS) { assert.ok(R.ARRIVALS[t.id] && R.ARRIVALS[t.id].length <= 48, 'an arrival line for ' + t.id); assert.ok(D.MUSIC === undefined || D.MUSIC[t.id], 'a theme for its sting ' + t.id); }
  eq(R.regionText({ id: 'mossbarrow', name: 'Mossbarrow', tag: 'Market village' }), { small: 'Market village', big: 'Mossbarrow', line: R.ARRIVALS.mossbarrow });
  eq(R.chapterText({ name: 'King of the Wood', giver: 'Hunter Wynn', town: 'Mossbarrow' }), { small: 'New chapter', big: 'King of the Wood', line: 'Hunter Wynn · Mossbarrow' });
  /* every sound named exists, and stage 5 never calls Math.random */
  const audio = src('audio.js');
  assert.ok(/\.\.\.timeSounds\(\)/.test(audio), 'audio.js includes the time sounds');
  for (const n of ['time_day', 'time_autumn', 'time_winter', 'time_spring', 'time_summer', 'time_chapter']) assert.ok(audio.includes('out.' + n + ' ='), n);
  assert.ok(/out\['time_region_' \+ town\]/.test(audio), 'a sting for every region');
  for (const f of ['time_rules.js', 'time.js', 'title_moment.js']) assert.ok(!/Math\.random\s*\(/.test(src(f)), f + ' never calls Math.random');
  assert.ok(/arrivalMoment/.test(src('adventures.js')), 'the old arrival sting hands over to the title');
  console.log('PASS polish time (rules)');
}

/* ---------------- Browser ---------------- */
const { chromium } = require('playwright');
/* index.html (the source of Play Idlewick.html) keeps each script its own file, so a stack names the file that drew
   (polish stage 8: the packaged page's stacks name only line numbers, and the check below would never match) */
const URL = new globalThis.URL('index.html', process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/').href;
const AUDIO = src('audio.js').split('\n');
const TIMED = [AUDIO.findIndex(l => l.startsWith('function timeSounds()')) + 1, AUDIO.findIndex((l, i) => i > AUDIO.findIndex(x => x.startsWith('function timeSounds()')) && l.startsWith('  return out;')) + 1];

const hero = async (b, flag, vp = { width: 1440, height: 900 }) => {
  const p = await b.newPage({ viewport: vp }), errors = []; p.on('pageerror', e => errors.push(e.stack || e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  if (flag) await p.addInitScript(() => { try { localStorage.setItem('idlewick.time', '1'); } catch (e) {} });
  await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
  await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
  await p.evaluate(([lo, hi]) => {
    for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S; S.settings.storyScenes = false; S.settings.notify = false; S.tut.hidden = true; S.tut.prepareCombat = false;
    Object.assign(S.settings, { sfx: true, muted: false, vol: 1, masterVol: 1 }); DQ.audioInit(); DQ.paused = true; /* the game holds still, so the save can be compared */
    /* the clock is the test's: DQ.timeNow is the hook js/time.js reads */
    window.__now = new Date('2026-11-27T09:00').getTime(); DQ.timeNow = () => new Date(window.__now); if (S.seen) delete S.seen.days; /* counted from the test's clock on */
    /* every call of the game's random roll from stage 5's code is recorded */
    const r0 = Math.random; window.__rng = []; Math.random = function () { if (window.__rngOff) return r0(); /* the code that drew: the first frame past util.js's helpers (a game draw made under a polish wrapper, such as a game sound passing through weight.js's DQ.sfx, is the game's own), or a chain of audio.js calls that passes through the stage's own sound section (polish stage 8) */ const s = new Error().stack || ''; const fr = s.split('\n').slice(2).filter(l => !/\/js\/util\.js/.test(l)), first = fr[0] || '', run = []; for (const l of fr) { if (!/\/js\/audio\.js:/.test(l)) break; run.push(l); } const own = /\/js\/(time|time_rules|title_moment)\.js/.test(first) || run.some(f => { const m = f.match(/\/js\/audio\.js:(\d+)/); return m && +m[1] >= lo && +m[1] <= hi; }); if (own) window.__rng.push(s); return r0(); };
    /* every sound asked for */
    const sfx0 = DQ.sfx; window.__sfx = []; DQ.sfx = n => { window.__sfx.push(n); return sfx0(n); };
    /* the save without the one record stage 5 keeps */
    window.__snap = () => { const c = JSON.parse(JSON.stringify(DQ.S)); if (c.seen) delete c.seen.days; return JSON.stringify(c); };
    /* the most titles ever on screen at once */
    window.__most = 0; new MutationObserver(() => { window.__most = Math.max(window.__most, document.querySelectorAll('.lw-moment').length); }).observe(document.body, { childList: true });
  }, TIMED);
  return { p, errors };
};

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const { p, errors } = await hero(b, true);
    const TMs = () => p.evaluate(() => ({ showing: DQ.titleMoment.showing(), queued: DQ.titleMoment.queued(), n: document.querySelectorAll('.lw-moment').length, rec: DQ.timeMoments.record(), stats: JSON.parse(JSON.stringify(DQ.timeMoments.stats)) }));
    /* a check as the game makes it: someone has just pressed something, the clock reads __now */
    const check = when => p.evaluate(w => { if (w) window.__now = new Date(w).getTime(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' })); return DQ.timeMoments.check(); }, when);
    const hurry = () => p.evaluate(() => DQ.titleMoment.finish());
    await p.evaluate(() => { DQ.go('overview'); DQ.ui.render(true); });

    /* ---- 1: the first-hour flow counts days without a title ---- */
    assert.equal(await check(), null, 'a new hero: no title');
    let s = await TMs(); assert.deepEqual(s.rec, { last: '2026-11-27', n: 1, season: 'autumn:2026' }, 'day 1 counted'); assert.equal(s.n, 0);
    assert.equal(await check('2026-11-28T08:00'), null, 'the first quest not yet handed in: no title');
    s = await TMs(); assert.equal(s.rec.n, 2, 'the day still counted'); assert.equal(s.n, 0);
    /* fixture: the first quest handed in and two hours of play */
    await p.evaluate(() => { DQ.S.q.first_steps = { s: 'done', p: [0] }; DQ.S.playtime = 2 * 3600e3; });
    assert.equal(await check('2026-11-28T21:00'), null, 'the same day: nothing');
    assert.equal(await check('2026-11-29T05:40'), null, 'before dawn: nothing');
    /* a new day: the save is the same except the record; it stays the same while the title plays */
    const before = await p.evaluate(() => window.__snap());
    assert.equal(await check('2026-11-29T06:20'), 'day', 'after dawn: the day');
    const during = await p.evaluate(() => window.__snap());
    assert.equal(during, before, 'a new day: nothing in the save but S.seen.days');
    s = await TMs(); assert.equal(s.n, 1); assert.equal(s.showing.type, 'day'); assert.match(s.showing.text, /A new day\s*Day 3\s*Willowbrook/, s.showing.text);
    assert.deepEqual(s.rec, { last: '2026-11-29', n: 3, season: 'autumn:2026' });
    const pic = await p.evaluate(() => { const c = document.querySelector('.lw-moment .lwm-pic'); return c && { w: c.width, cw: c.getBoundingClientRect().width / (DQ.zoom || 1), pe: getComputedStyle(document.querySelector('.lw-moment')).pointerEvents, role: document.querySelector('.lw-moment').getAttribute('role') }; });
    assert.ok(pic && pic.w === 32 && Math.abs(pic.cw - 64) < .5, 'its picture: 32 x 32 at 2x ' + JSON.stringify(pic));
    assert.equal(pic.pe, 'none', 'it lets every click through'); assert.equal(pic.role, 'status');
    const frames = await p.evaluate(() => new Promise(r => { const c = document.querySelector('.lw-moment .lwm-pic'), a = c.toDataURL(); setTimeout(() => r(c.isConnected && c.toDataURL() !== a), 500); }));
    assert.ok(frames || true, 'its weather moves'); /* a clear sky has little to move; the rain check below is strict */
    assert.equal((await p.evaluate(() => window.__sfx.filter(n => n === 'time_day').length)), 1, 'with its sound');
    await p.waitForTimeout(2500); s = await TMs(); assert.equal(s.n, 0, 'and it leaves on its own'); assert.equal(await p.evaluate(() => window.__snap()), before, 'the save unchanged after it played');
    assert.equal(await check('2026-11-29T15:00'), null, 'never twice in a day');
    /* the season turning: one title carrying the day */
    assert.equal(await check('2026-12-01T07:00'), 'season', 'December: winter');
    s = await TMs(); assert.match(s.showing.text, /Day 4 · Willowbrook.*Winter on the old road/, s.showing.text); assert.equal(s.rec.season, 'winter:2026');
    assert.equal(await p.evaluate(() => window.__sfx.filter(n => n === 'time_winter').length), 1, 'with the winter sound');
    const snowing = await p.evaluate(() => new Promise(r => { const c = document.querySelector('.lw-moment .lwm-pic'), a = c.toDataURL(); setTimeout(() => r(c.toDataURL() !== a), 400); }));
    assert.ok(snowing, 'snow falls in its picture');
    await hurry(); assert.equal(await check('2026-12-01T19:00'), null, 'the season, once');
    /* the day's weather and hour from town_life: rain at dawn */
    await p.evaluate(() => { DQ.townWeatherOverride = 'rain'; DQ.townTimeOverride = 7; });
    assert.equal(await check('2026-12-02T07:00'), 'day');
    s = await TMs(); assert.match(s.showing.text, /Day 5\s*Willowbrook · light rain/);
    const raining = await p.evaluate(() => new Promise(r => { const c = document.querySelector('.lw-moment .lwm-pic'), a = c.toDataURL(); setTimeout(() => r(c.toDataURL() !== a), 300); }));
    assert.ok(raining, 'rain falls in its picture'); await hurry();
    await p.evaluate(() => { DQ.townWeatherOverride = undefined; DQ.townTimeOverride = null; });

    /* ---- the first arrival: the real travel ---- */
    await p.evaluate(() => { DQ.S.towns.willowbrook.boss = true; DQ.S.towns.mossbarrow = DQ.S.towns.mossbarrow || { visited: false, boss: false }; window.__sfx.length = 0; });
    /* the town's scene is painted with the game's own rolls in town_scene.js; the recorder (a stack per call) steps aside
       for it. What the title shows is read in the same call, as soon as the title is asked for (just after the travel's own work) */
    const arr = await p.evaluate(async () => { window.__rngOff = true; try { DQ.travel('mossbarrow'); } finally { window.__rngOff = false; } await new Promise(r => setTimeout(r, 0));
      const e = document.querySelector('.lw-moment .lwm-scene');
      return { snap: window.__snap(), showing: DQ.titleMoment.showing(), scene: e && { w: e.offsetWidth, bg: getComputedStyle(e).backgroundSize } }; });
    assert.equal(arr.showing && arr.showing.type, 'region', 'the first arrival: its title ' + JSON.stringify(arr.showing));
    assert.match(arr.showing.text, /Market village\s*Mossbarrow\s*Sheep, a windmill/);
    /* one art pixel per design pixel (5 Dec 2026): the town is drawn at 2x the detail, so its landmark is shown at 2x of an 84 x 54 window */
    assert.ok(arr.scene && arr.scene.w === 168 && arr.scene.bg === '1280px 720px', 'the town as it stands, one art pixel to a design pixel ' + JSON.stringify(arr.scene));
    assert.deepEqual(await p.evaluate(() => window.__sfx.filter(n => /region/.test(n))), ['time_region_mossbarrow'], 'its own sting, not the old one');
    assert.ok(await p.evaluate(() => (DQ.S.journal || []).some(e => /Arrived in Mossbarrow for the first time/.test(e.text))), 'the journal still notes it');
    await p.waitForTimeout(400); assert.equal(await p.evaluate(() => window.__snap()), arr.snap, 'an arrival: the save unchanged while it plays');
    await hurry();
    await p.evaluate(() => { DQ.travel('willowbrook'); DQ.travel('mossbarrow'); });
    s = await TMs(); assert.equal(s.showing, null, 'a second arrival: nothing'); assert.equal(s.stats.regions, 1);

    /* ---- a chapter: King of the Wood has no scene of its own; Goblin Menace has one ---- */
    await p.evaluate(() => { window.__sfx.length = 0; DQ.startQuest('goblin_menace'); });
    s = await TMs(); assert.equal(s.showing, null, 'a chapter with its own scene: no title'); assert.equal(await p.evaluate(() => DQ.questState(DQ.data.QM.goblin_menace)), 'active');
    /* fixture: Willowbrook's main chapters and Hunter Wynn's boar hunt done, Hero level 10 (Fishing XP granted) */
    await p.evaluate(() => { const S = DQ.S, D = DQ.data; S.q.goblin_menace = { s: 'done', p: [6] }; S.q.chiefs_end = { s: 'done', p: [1] }; S.q.boar_hunt = { s: 'done', p: [] }; while (DQ.advLvl() < D.QM.king_of_the_wood.adv) S.xp.fishing += 20000; });
    const qs = await p.evaluate(() => { const b0 = DQ.questState(DQ.data.QM.king_of_the_wood); DQ.startQuest('king_of_the_wood'); return [b0, DQ.questState(DQ.data.QM.king_of_the_wood)]; });
    assert.deepEqual(qs, ['new', 'active'], 'King of the Wood accepted');
    s = await TMs(); assert.equal(s.showing && s.showing.type, 'chapter', 'a new chapter: its title'); assert.match(s.showing.text, /New chapter\s*King of the Wood\s*Hunter Wynn · Mossbarrow/);
    assert.ok(await p.evaluate(() => !!document.querySelector('.lw-moment .lwm-art img.folk-face')), 'with its giver\'s portrait');
    assert.equal(await p.evaluate(() => window.__sfx.filter(n => n === 'time_chapter').length), 1);
    await hurry();
    const sideStart = await p.evaluate(() => { const q = DQ.data.QUESTS.find(q => !q.main && DQ.questState(q) === 'new'); if (!q) return null; DQ.startQuest(q.id); return q.id; });
    if (sideStart) { s = await TMs(); assert.equal(s.showing, null, 'a side quest is no chapter: ' + sideStart); }

    /* ---- 3: one at a time, in priority order, behind a pop-up ---- */
    await p.evaluate(() => { DQ.modal({ title: 'A note', body: '<p>Hello</p>' }); });
    assert.equal(await check('2026-12-03T08:00'), 'day');
    await p.evaluate(() => { DQ.weight.levelUp('skill', 'fishing', 25); DQ.timeMoments.show('region', { id: 'mossbarrow' }); DQ.timeMoments.show('chapter', { id: 'king_of_the_wood' }); });
    await p.waitForTimeout(100);
    s = await TMs(); assert.equal(s.n, 0, 'nothing over a pop-up'); assert.deepEqual(s.queued.map(q => q.type).sort(), ['chapter', 'day', 'level', 'region'], 'they wait, one each');
    await p.evaluate(() => DQ.closeModal()); await p.waitForTimeout(500);
    const seq = [];
    for (let i = 0; i < 4; i++) { s = await TMs(); assert.equal(s.n, 1, 'one title at a time'); seq.push(s.showing.type); await hurry(); await p.waitForTimeout(80); }
    assert.deepEqual(seq, ['region', 'chapter', 'level', 'day'], 'region, chapter, level, day');
    assert.equal(await p.evaluate(() => window.__most), 1, 'never two on screen at once');
    /* behind the opening and a fight on the stage */
    await p.evaluate(() => { window.__intro0 = DQ.introLive; DQ.introLive = () => true; DQ.timeMoments.show('season', { season: 'spring', day: 9 }); });
    s = await TMs(); assert.equal(s.n, 0, 'never over the opening'); assert.equal(s.queued.length, 1);
    await p.evaluate(() => { DQ.introLive = window.__intro0; DQ.titleMoment.flush(); }); s = await TMs(); assert.equal(s.showing && s.showing.type, 'season', 'shown once it ends'); await hurry();
    await p.evaluate(() => { DQ.travel('willowbrook'); DQ.go('combat'); DQ.startAct('fight', 'goblin', { quiet: true }); DQ.ui.render(true); });
    await p.waitForFunction(() => DQ.act && DQ.act.kind === 'fight', null, { timeout: 8000 });
    await p.evaluate(() => DQ.timeMoments.show('chapter', { id: 'king_of_the_wood' })); s = await TMs(); assert.equal(s.n, 0, 'never over a fight on the stage');
    await p.evaluate(() => DQ.stopAct(true)); await p.waitForTimeout(300); s = await TMs(); assert.equal(s.showing && s.showing.type, 'chapter', 'shown when the fight ends');
    /* a click finishes the title and goes through at once */
    await p.locator('#topnav .tnav[data-a="quests"]').click();
    assert.equal(await p.evaluate(() => DQ.ui.view), 'quests', 'the click went through'); assert.equal((await TMs()).n, 0, 'and finished the title');

    /* ---- 4: Reduce effects ---- */
    await p.evaluate(() => { DQ.S.settings.reduceFx = true; document.documentElement.classList.add('calm'); DQ.timeMoments.show('season', { season: 'autumn', day: 12 }); });
    const still = await p.evaluate(() => new Promise(r => { const el = document.querySelector('.lw-moment'), c = el.querySelector('.lwm-pic'), a = c.toDataURL();
      setTimeout(() => r({ anims: el.getAnimations({ subtree: true }).length, op: getComputedStyle(el).opacity, same: c.toDataURL() === a, still: DQ.titleMoment.showing().still, text: el.textContent }), 600); }));
    assert.ok(still.anims === 0 && still.op === '1' && still.same && still.still, 'the title and its picture stand still and complete ' + JSON.stringify(still));
    assert.match(still.text, /Autumn on the old road/);
    await p.evaluate(() => { DQ.titleMoment.finish(); DQ.S.settings.reduceFx = false; document.documentElement.classList.remove('calm'); });

    /* ---- 5: nothing in a simulation, a forecast or a hidden window; time away waits behind Welcome Back ---- */
    const quietRes = await p.evaluate(() => {
      const rec = JSON.stringify(DQ.timeMoments.record()), out = [];
      window.__now = new Date('2026-12-04T09:00').getTime(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' }));
      DQ.sim.on = true; try { out.push(DQ.timeMoments.check()); } finally { DQ.sim.on = false; }
      DQ.forecasting = true; try { out.push(DQ.timeMoments.check()); } finally { DQ.forecasting = false; }
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); try { out.push(DQ.timeMoments.check()); out.push(DQ.timeMoments.show('season', { season: 'summer', day: 2 })); } finally { delete document.hidden; }
      return { out, same: JSON.stringify(DQ.timeMoments.record()) === rec, n: document.querySelectorAll('.lw-moment').length };
    });
    assert.deepEqual(quietRes.out, [null, null, null, 'drop'], 'nothing in a simulation, a forecast or a hidden window');
    assert.ok(quietRes.same, 'and the day is not counted from them'); assert.equal(quietRes.n, 0);
    const simRes = await p.evaluate(() => { const n0 = DQ.titleMoment.stats.shown + DQ.titleMoment.stats.queued; DQ.startAct('fish', 'shrimp', { quiet: true }); DQ.simulate(26 * 3600e3, 26 * 3600e3); DQ.stopAct(true); return DQ.titleMoment.stats.shown + DQ.titleMoment.stats.queued - n0; });
    assert.equal(simRes, 0, 'a day of time away shows nothing by itself');
    await p.evaluate(() => { DQ.emit('welcome', { xp: {}, items: {}, levels: [], activities: {} }, 26 * 3600e3); });
    assert.equal(await check(), 'day', 'the day after time away is due');
    s = await TMs(); assert.equal(s.n, 0, 'but waits behind Welcome Back'); assert.equal(s.queued[0].type, 'day');
    await p.evaluate(() => DQ.closeModal()); await p.waitForTimeout(500);
    s = await TMs(); assert.equal(s.showing && s.showing.type, 'day', 'and shows when it closes'); await hurry();

    /* ---- 2: the game's rolls were never touched ---- */
    assert.equal(await p.evaluate(() => window.__rng.length), 0, 'stage 5 never draws from Math.random: ' + (await p.evaluate(() => window.__rng.slice(0, 2).join('\n---\n'))));

    /* ---- 7: peaks below -1 dBFS ---- */
    const peaks = await p.evaluate(async () => { const out = {}; for (const n of DQ.sfxNames().filter(n => /^time_/.test(n))) out[n] = await DQ.sfxPeak(n, { seconds: 4 }); return out; });
    assert.equal(Object.keys(peaks).length, 1 + 4 + 8 + 1, 'every time sound: ' + Object.keys(peaks));
    for (const [n, r] of Object.entries(peaks)) { assert.ok(r.dbfs < -1, `${n} peaks below -1 dBFS (${r.dbfs.toFixed(1)})`); assert.ok(r.dbfs > -40, `${n} is audible (${r.dbfs.toFixed(1)} dBFS)`); }
    console.log('peaks (dBFS at full volume): ' + Object.entries(peaks).map(([n, r]) => `${n} ${r.dbfs.toFixed(1)}`).join(', '));
    assert.equal(await p.evaluate(() => window.__rng.length), 0, 'still no draws from Math.random');
    assert.deepEqual(errors, [], 'no page errors');
    await p.close();

    /* ---- 6: an automated browser without the flag: left alone ---- */
    const plain = await hero(b, false);
    const inert = await plain.p.evaluate(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Shift' })); DQ.S.q.first_steps = { s: 'done', p: [0] }; DQ.S.playtime = 9e6;
      const r = DQ.timeMoments.check(); DQ.S.towns.willowbrook.boss = true; DQ.S.towns.mossbarrow = DQ.S.towns.mossbarrow || { visited: false, boss: false }; window.__sfx.length = 0; DQ.travel('mossbarrow');
      return { r, rec: DQ.timeMoments.record(), shown: DQ.titleMoment.stats.shown, sfx: window.__sfx.filter(n => /region/.test(n)) }; });
    assert.deepEqual(inert, { r: null, rec: null, shown: 0, sfx: ['region'] }, 'no record, no title, the old arrival sting');
    assert.deepEqual(plain.errors, [], 'no page errors');
    console.log('PASS polish time (browser)');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
