/* node tests/polish-poke.cjs: things to poke (polish stage 2, owner 28 Nov 2026; docs/polish-pass.md "Things to poke").
   js/poke_rules.js (timings table, layout, pure decisions), js/pokes.js (drawing and wiring), the poke sounds in
   js/audio.js. Needs the preview server for the browser part.
   Node: the table is in seconds and within the rules; the rate limits; greetings by hour; a beast's voice by kind; the
         animals' answers; the fire, clock, candle, bell and crows over time; the hearth's targets never overlap.
   Browser, fixture a new hero (the hearth shown with localStorage['idlewick.hearth'] = '1'; for the farm and the ranch
   every skill opened at level 40, a crop planted, two beasts given and one made companion):
   1  every poke answers a click and the keyboard (focus, Enter or Space), has an accessible name and leaves the save
      (S, as JSON) identical; no poke draws from Math.random
   2  the ways in still work: the chest, the window, the companion's pen, a quest giver (People), a Village site, a pen
   3  rate limits hold: mashing a poke answers once per gap, and many pokes carry at most burst.n sounds
   4  Reduce effects: each answers with its sound and a still change (the fire brighter, the clock's hands moved, the
      candle's level, the sleeper curled, the bell hanging out, the crows gone), and nothing animates
   5  each poke sits where the picture shows it at 1920x1080, 1280x720 and 390x844 (the farm is not shown on phones)
   6  every poke sound peaks below -1 dBFS at full volume (rendered offline) and is audible */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { harness } = require('./engine-harness.cjs');

/* ---------------- Node: the decisions ---------------- */
{
  const eq = (a, b, m) => assert.deepEqual(JSON.parse(JSON.stringify(a)), b, m);
  const h = harness(); h.load('poke_rules'); const P = h.q.POKE, T = P.T;
  /* the table: seconds, short answers, interface motion about a quarter second */
  assert.ok(Object.values(T.gap).every(g => g >= .4 && g <= 4), 'gaps in seconds');
  assert.ok(T.fire.peak < T.fire.flare && T.fire.flare < T.fire.warm && T.fire.sparks <= 2, 'the fire flares, then settles');
  assert.ok(T.clock.clicks[2] < T.clock.sweep[0] && T.clock.sweep[1] < T.clock.ticks[0] && T.clock.ticks[2] < T.clock.chime, 'key, hands, ticks, chime in order');
  assert.ok(T.pet.flick <= T.pet.move[0] && T.pet.move[1] <= T.pet.curl[0], 'flick, move, curl in order');
  assert.ok(T.ui >= .2 && T.ui <= .3 && T.bell.swing <= 2 && T.wave.say[1] <= 3, 'answers last about a second or two');
  /* rate limits */
  let r = P.rate(null, 'fire', 10); assert.ok(r.ok && r.sound);
  let r2 = P.rate(r.hist, 'fire', 10.3); assert.ok(!r2.ok, 'within the gap: no answer');
  r2 = P.rate(r.hist, 'fire', 10 + T.gap.fire); assert.ok(r2.ok, 'after the gap: an answer');
  let hist = null, sounds = 0; const ids = Object.keys(T.gap);
  for (let i = 0; i < 20; i++) { const x = P.rate(hist, ids[i % ids.length], 50 + i * .05); hist = x.hist; if (x.sound) sounds++; }
  assert.equal(sounds, T.burst.n, 'many pokes at once: at most burst.n sounds');
  /* greetings */
  eq(['morning', 'afternoon', 'evening', 'night', 'night'].map((p, i) => P.dayPart([8, 14, 19, 23, 3][i])), ['morning', 'afternoon', 'evening', 'night', 'night']);
  assert.equal(P.greeting(19, 1), 'Evening! Lamps are on.'); assert.equal(P.greeting(8, 1), 'Mornin’!');
  assert.ok(P.HELLO.evening.includes(P.greeting(20, 4, 'clear')) && P.HELLO.rain.includes(P.greeting(20, 3, 'rain')), 'the hour, and now and then the weather');
  assert.ok(P.HELLO.evening.includes(P.greeting(20, 4, 'rain')), 'only one passer-by in three talks about the weather');
  eq([0, 1, 2, 3].map(P.voiceOf), ['poke_hello0', 'poke_hello1', 'poke_hello2', 'poke_hello0']);
  /* a beast's voice by kind */
  const V = o => { const v = P.beastVoice(o); return v.sound.replace('poke_', '') + ':' + v.move; };
  eq([{ kind: 'house cat' }, { kind: 'Fire sprite' }, { kind: 'Baby wyrm' }, { kind: 'Roc hatchling' }, { kind: 'Custard slime' }, { kind: 'Pebble golem' }, { kind: 'Hearth brownie' }, { kind: 'Ice troll pup' }].map(V),
    ['purr:curl', 'twinkle:bob', 'rumble:wiggle', 'chirp:hop', 'blorp:bob', 'grind:wiggle', 'giggle:hop', 'rumble:wiggle'], 'by kind');
  eq([{ kind: 'Mythical beast', name: 'Thimblefox' }, { kind: 'Mythical beast', name: 'Kelpie' }, { kind: 'Mythical beast', name: 'Candletoad' }, { kind: 'Mythical beast', name: 'Chimehorn' }, { kind: 'Mythical beast', name: 'Glassback', capture: 'small' }, { kind: 'Mythical beast', name: 'Xyz', capture: 'spirit' }].map(V),
    ['squeak:hop', 'whicker:wiggle', 'croak:hop', 'whicker:wiggle', 'squeak:hop', 'twinkle:bob'], 'a caught beast by its name, then how it is caught');
  const D = h.q.data; for (const p of D.PETS || []) assert.ok(/^poke_/.test(P.beastVoice({ kind: p.kind, name: p.name }).sound), 'every companion has a voice: ' + p.id);
  /* animals */
  eq(['chicken', 'sheep', 'duck', 'cat'].map(k => P.animalAnswer(k, 0).sound), ['poke_cluck', 'poke_baa', 'poke_quack', 'poke_mew']);
  eq([0, 1, 2].map(s => P.animalAnswer('chicken', s).how), ['scatter', 'scatter', 'look'], 'chickens mostly scatter, now and then look up');
  assert.equal(P.animalAnswer('gull'), null, 'birds in the air are not for poking');
  /* the fire */
  assert.equal(P.fireLevel(-1), 0); assert.equal(P.fireLevel(T.fire.peak), 1); assert.equal(P.fireLevel(T.fire.flare), T.fire.settle);
  assert.ok(P.fireLevel(10) > 0 && P.fireLevel(10) < T.fire.settle && P.fireLevel(T.fire.warm) === 0, 'settles slowly back');
  assert.equal(P.fireLevel(.05, true), T.fire.settle, 'calm: simply brighter, no flare'); assert.equal(P.fireLevel(T.fire.warm + 1, true), 0);
  const sp = P.sparks(.4, 99); assert.ok(sp.length > 0 && sp.every(s => s.y <= 0 && s.a > 0 && s.a <= 1), 'sparks rise from the logs');
  assert.deepEqual(P.sparks(.4, 99), sp, 'their own seed: the same sparks for the same poke'); assert.equal(P.sparks(T.fire.sparks).length, 0);
  /* the clock */
  const c12 = P.clockHands(0), c3 = P.clockHands(3), c6 = P.clockHands(6.5);
  assert.ok(c12.minute.every(([x, y]) => x === 2 && y < 2) && c12.hour.every(([x, y]) => x === 2 && y < 2), 'noon: both hands up');
  assert.ok(c3.hour.every(([x, y]) => x > 2 && y === 2), 'three: the hour hand right'); assert.ok(c6.minute.every(([x, y]) => x === 2 && y > 2), 'half past: the minute hand down');
  assert.equal(P.clockShown(0, 3.5, 1), 3.5); assert.equal(P.clockShown(T.clock.sweep[1], 3.5, 1), 1); assert.equal(P.clockShown(0, 3.5, 1, true), 1, 'calm: the hands are moved at once');
  const mid = P.clockShown((T.clock.sweep[0] + T.clock.sweep[1]) / 2, 3.5, 1); assert.ok(mid > 3.5 && mid < 12, 'they run forward round the dial ' + mid);
  /* the candle */
  eq([1, 1.7, .45].map(P.lampNext), [1.7, .45, 1]); eq([1, 1.7, .45].map(P.lampLabel), ['Turn the candle up', 'Turn the candle down', 'Turn the candle up']);
  assert.equal(P.lampAt(0, 1, 1.7, true), 1.7); assert.ok(P.lampAt(T.lamp.ease / 2, 1, 1.7) > 1 && P.lampAt(T.lamp.ease, 1, 1.7) === 1.7);
  /* the bell */
  assert.equal(P.bellTilt(-1), 0); assert.ok([.1, .2, .3, .5, .8].some(s => P.bellTilt(s) !== 0), 'it swings'); assert.equal(P.bellTilt(T.bell.swing), 0, 'and settles');
  assert.equal(P.bellTilt(.5, true), 1); assert.equal(P.bellTilt(T.bell.still, true), 0, 'calm: hangs out a moment, still');
  for (const k of Object.keys(D.TOWN_BELLS ? D.TOWN_BELLS.towns : {})) assert.ok(P.BELLS[D.TOWN_BELLS.towns[k].kind], 'a bell for ' + k);
  /* the crows */
  eq(P.crowAt(0, -1), { x: P.CROWS[0].x, y: P.CROWS[0].y, flap: 0 });
  assert.ok(P.crowAt(0, .6).y < P.CROWS[0].y && P.crowAt(0, .6).flap > 0, 'up and off, flapping');
  assert.equal(P.crowAt(0, T.crows.away + 1), null, 'away a while'); eq(P.crowAt(1, T.crows.away + T.crows.gone + T.crows.back + .1), { x: P.CROWS[1].x, y: P.CROWS[1].y, flap: 0 }, 'and back');
  assert.equal(P.crowAt(0, 1, true), null); assert.ok(P.crowAt(0, T.crows.still, true), 'calm: simply gone, then back');
  /* touch targets: no two overlap, each holds its own thing */
  const X = P.HEARTH, hk = { window: { x: 206, y: 46, w: 96, h: 72 }, shelf: { x: 6, y: 62, w: 40, h: 114 }, map: { x: 6, y: 20, w: 40, h: 36 }, chest: { x: 162, y: 182, w: 38, h: 26 }, desk: { x: 208, y: 146, w: 92, h: 40 },
    t5: { x: 56, y: 44, w: 20, h: 22 }, t6: { x: 79, y: 44, w: 20, h: 22 }, pen: X.pen, fire: X.fire, clock: X.clock, lamp: X.lamp, pat: X.pat };
  for (const k of [1, 2, 3]) {
    const list = Object.entries(hk).map(([key, s]) => ({ key, poke: ['fire', 'clock', 'lamp', 'pat'].includes(key), x: s.x * k, y: (s.y + 40) * k, w: s.w * k, h: s.h * k })), fit = P.fitTargets(list, 48);
    for (const a of list) { const A = fit[a.key]; assert.ok(A.x <= a.x + .01 && A.y <= a.y + .01 && A.x + A.w >= a.x + a.w - .01 && A.y + A.h >= a.y + a.h - .01, `${a.key} holds its thing at ${k}x`);
      if (a.poke) assert.ok(A.w >= Math.min(48, a.w) - .01, `${a.key} keeps a usable target at ${k}x`);
      for (const b of list) if (b !== a && (a.poke || b.poke)) { const B = fit[b.key]; assert.ok(!(A.x < B.x + B.w - .01 && A.x + A.w > B.x + .01 && A.y < B.y + B.h - .01 && A.y + A.h > B.y + .01), `${a.key} and ${b.key} do not overlap at ${k}x`); } } }
  /* every name the rules give has its sound */
  const audio = fs.readFileSync(path.join(__dirname, '../js/audio.js'), 'utf8');
  assert.ok(/\.\.\.pokeSounds\(\)/.test(audio), 'audio.js includes the poke sounds');
  for (const n of ['stoke', 'clock', 'lamp_up', 'lamp_down', 'purr', 'chirp', 'whicker', 'rumble', 'twinkle', 'squeak', 'croak', 'blorp', 'grind', 'giggle', 'cluck', 'baa', 'quack', 'mew', 'crows']) assert.ok(audio.includes('out.poke_' + n + ' ='), 'sound poke_' + n);
  console.log('PASS polish poke (rules)');
}

/* ---------------- Browser ---------------- */
const { chromium } = require('playwright');
/* index.html (the source of Play Idlewick.html) keeps each script its own file, so a stack names the file that drew
   (polish stage 8: the packaged page's stacks name only line numbers, and the check below would never match) */
const URL = new globalThis.URL('index.html', process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/').href;
const SHOTS = process.env.POKE_SHOTS || ''; /* a folder for screenshots mid-answer (never in the repo) */
const AUDIO = fs.readFileSync(path.join(__dirname, '../js/audio.js'), 'utf8').split('\n');
const POKED = [AUDIO.findIndex(l => l.startsWith('function pokeSounds()')) + 1, AUDIO.findIndex((l, i) => i > AUDIO.findIndex(m => m.startsWith('function pokeSounds()')) && l.startsWith('  return out;')) + 1];

const start = async (b, w, h, o = {}) => {
  const p = await b.newPage({ viewport: { width: w, height: h } }), errors = []; p.on('pageerror', e => errors.push(e.stack || e.message));
  await p.addInitScript(() => localStorage.setItem('idlewick.hearth', '1'));
  await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
  await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
  await p.evaluate(([lo, hi, full]) => {
    for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S, D = DQ.data; S.settings.storyScenes = false; S.settings.notify = false; S.tut.hidden = true;
    Object.assign(S.settings, { sfx: true, muted: false, vol: 1, masterVol: 1 }); DQ.audioInit(); DQ.paused = true;
    if (full) { for (const s of D.SKILLS) { S.unlocked[s.id] = true; S.xp[s.id] = D.XPF[40]; } for (const c of D.CROPS) DQ.give('seed_' + c.id, 5); DQ.plant(0, D.CROPS[0].id, { quiet: true });
      DQ.awardPet('biscuit', { hatched: true }); DQ.awardPet('cinder', { hatched: true }); for (let i = 0; i < 12; i++) DQ.closeModal(); }
    /* every call of the game's random roll is recorded with where it came from */
    const r0 = Math.random; window.__rng = []; Math.random = function () { /* the code that drew: the first frame past util.js's helpers (a game draw made under a polish wrapper, such as a game sound passing through weight.js's DQ.sfx, is the game's own), or a chain of audio.js calls that passes through the stage's own sound section (polish stage 8) */ const s = new Error().stack || ''; const fr = s.split('\n').slice(2).filter(l => !/\/js\/util\.js/.test(l)), first = fr[0] || '', run = []; for (const l of fr) { if (!/\/js\/audio\.js:/.test(l)) break; run.push(l); } const own = /\/js\/poke(s|_rules)\.js/.test(first) || run.some(f => { const m = f.match(/\/js\/audio\.js:(\d+)/); return m && +m[1] >= lo && +m[1] <= hi; }); if (own) window.__rng.push(s); return r0(); };
    window.__snap = () => JSON.stringify(DQ.S);
    DQ.go('overview'); DQ.ui.render(true); }, [...POKED, !!o.full]);
  await p.waitForFunction(() => DQ.hearthLive && DQ.hearthLive() && DQ.hearthLive().src && DQ.hearthPet && DQ.hearthPet.layer(), null, { timeout: 8000 });
  await p.waitForTimeout(300);
  return { p, errors };
};
const shot = async (p, name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
const answered = p => p.evaluate(() => JSON.parse(JSON.stringify(DQ.pokes.stats)));
/* a poke by pointer, then by keyboard (focus and Enter or Space): each answers once, and the save is the same */
const both = async (p, sel, id, key = 'Enter', label) => {
  await p.evaluate(() => DQ.pokes.reset());
  const name = await p.locator(sel).first().getAttribute('aria-label'); assert.ok(name && name.length > 3, id + ' has an accessible name');
  if (label) assert.match(name, label, id + ' says what it does');
  const s0 = await answered(p), a = await p.evaluate(() => window.__snap());
  await p.locator(sel).first().click();
  let s1 = await answered(p); assert.equal((s1.answered[id] || 0) - (s0.answered[id] || 0), 1, id + ' answers a click');
  await p.waitForTimeout(((await p.evaluate(i => DQ.pokes.T.gap[i], id)) + .1) * 1000);
  await p.locator(sel).first().focus(); await p.keyboard.press(key);
  const s2 = await answered(p); assert.equal((s2.answered[id] || 0) - (s1.answered[id] || 0), 1, id + ' answers ' + key);
  assert.equal(await p.evaluate(() => window.__snap()), a, id + ': the save is unchanged');
  return name;
};

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    /* ---------------- 1-4 at 1440 x 900 ---------------- */
    const { p, errors } = await start(b, 1440, 900, { full: true });
    /* the hearth: the companion (Cinder, a fire sprite) on the rug */
    await p.evaluate(() => { DQ.S.pets.active = 'cinder'; DQ.go('overview'); DQ.ui.render(true); });
    await p.waitForFunction(() => DQ.hearthPet.id() === 'cinder' && DQ.hearthPet.image(), null, { timeout: 5000 });
    const spots = await p.evaluate(() => DQ.hearthLive().spots); for (const k of ['pet', 'poke:fire', 'poke:clock', 'poke:lamp', 'poke:pet']) assert.ok(spots.includes(k), 'hearth target ' + k);
    await both(p, '.lw-poke[data-poke="fire"]', 'fire', 'Enter', /^Stoke the fire$/);
    await p.waitForTimeout(150); let st = await p.evaluate(() => DQ.pokes.state());
    /* read against the time since the key stoked it (a loaded machine can take over a second to deliver the key and the
       read): the key stoked it just now, the fire follows the flare curve from that moment, and it is flaring while
       inside the flare */
    { const F = await p.evaluate(() => DQ.POKE.T.fire); assert.ok(st.fireAge >= 0 && st.fireAge < 5, 'the key stoked the fire just now ' + st.fireAge);
      assert.ok(Math.abs(st.fire - (await p.evaluate(a => DQ.POKE.fireLevel(a), st.fireAge))) < .02, 'the fire follows its flare from the stoke ' + JSON.stringify(st));
      if (st.fireAge < F.flare - .1) assert.ok(st.fire > .5, 'the fire flares ' + st.fire); else assert.ok(st.fire > 0, 'the fire is still stoked ' + st.fire); } await shot(p, 'hearth-fire-1440');
    await both(p, '.lw-poke[data-poke="clock"]', 'clock', ' ', /^Wind the mantel clock$/);
    await p.waitForTimeout(400); await shot(p, 'hearth-clock-1440');
    await p.waitForTimeout(1600); st = await p.evaluate(() => DQ.pokes.state()); assert.equal(st.clock, 1, 'the hands run on to the hour (13:00 in a test browser)');
    const l0 = await p.evaluate(() => DQ.pokes.state().lamp);
    await both(p, '.lw-poke[data-poke="lamp"]', 'lamp', 'Enter', /^Turn the candle (up|down)$/);
    await p.waitForTimeout(400); st = await p.evaluate(() => DQ.pokes.state()); assert.notEqual(st.lamp, l0, 'the candle has a new level'); await shot(p, 'hearth-lamp-1440');
    assert.match(await p.locator('.lw-poke[data-poke="lamp"]').getAttribute('aria-label'), /^Turn the candle (up|down)$/, 'its name follows what it will do next');
    await both(p, '.lw-poke[data-poke="pet"]', 'pet', 'Enter', /^Pat Cinder$/);
    await p.waitForTimeout(200); st = await p.evaluate(() => DQ.pokes.state()); assert.deepEqual(st.pet, { move: 'bob', still: false }, 'a fire sprite bobs');
    assert.ok((await answered(p)).sounds.poke_twinkle >= 1, 'with its own voice'); await shot(p, 'hearth-pet-1440');
    /* the companion's body still opens its pen */
    await p.waitForTimeout(2600); await p.click('.hearth-spot[data-spot="pet"]'); assert.equal(await p.evaluate(() => DQ.ui.view), 'beastmastery', 'the companion still opens its pen');
    await p.evaluate(() => { DQ.go('overview'); DQ.ui.render(true); }); await p.waitForSelector('.hearth-spot[data-spot="chest"]');
    await p.click('.hearth-spot[data-spot="chest"]'); assert.equal(await p.evaluate(() => DQ.ui.view), 'character', 'the chest still opens the backpack');
    /* the house cat, with no companion */
    await p.evaluate(() => { DQ.S.pets.active = null; DQ.go('overview'); DQ.ui.render(true); }); await p.waitForFunction(() => DQ.hearthPet.layer() && DQ.hearthPet.id() === null, null, { timeout: 5000 });
    await both(p, '.lw-poke[data-poke="pet"]', 'pet', 'Enter', /^Stroke the cat$/);
    assert.ok((await answered(p)).sounds.poke_purr >= 1, 'the cat purrs');
    /* 3: mashing */
    await p.waitForTimeout(1300); await p.evaluate(() => DQ.pokes.reset()); let s0 = await answered(p);
    /* ten clicks inside half a second (a mash) */
    const mashMs = await p.evaluate(() => new Promise(r => { const b = document.querySelector('.lw-poke[data-poke="fire"]'), t0 = performance.now(); let i = 0; const go = () => { b.click(); if (++i < 10) setTimeout(go, 45); else r(performance.now() - t0); }; go(); }));
    /* one answer per 0.9 s gap of real time (a busy machine can stretch the ten clicks past one gap) */
    const gaps = 1 + Math.floor(mashMs / 900);
    let s1 = await answered(p); assert.ok(s1.answered.fire - s0.answered.fire >= 1 && s1.answered.fire - s0.answered.fire <= gaps, `mashing the fire: one answer per gap (${s1.answered.fire - s0.answered.fire} in ${Math.round(mashMs)} ms)`); assert.ok(s1.refused - s0.refused >= 10 - gaps - 1, 'the rest refused');
    await p.waitForTimeout(3500); await p.evaluate(() => DQ.pokes.reset()); s0 = await answered(p);
    const soundsOf = s => Object.values(s.sounds).reduce((a, b) => a + b, 0);
    await p.evaluate(() => { for (let r = 0; r < 3; r++) for (const k of ['fire', 'clock', 'lamp', 'pet']) document.querySelector(`.lw-poke[data-poke="${k}"]`).click(); });
    s1 = await answered(p); assert.ok(soundsOf(s1) - soundsOf(s0) <= await p.evaluate(() => DQ.pokes.T.burst.n), 'many pokes: never a wall of sound');
    /* the window steps outside (and Home's town scene) */
    await p.evaluate(() => { DQ.go('overview'); DQ.ui.render(true); }); await p.click('.hearth-spot[data-spot="window"]');
    await p.waitForFunction(() => DQ.pokes.state().towns.length === 1 && document.querySelector('.lw-poke[data-poke="wave"]'), null, { timeout: 6000 });
    await both(p, '.home-scene .lw-poke[data-poke="bell"]', 'bell', 'Enter', /^Ring the bell$/);
    await p.waitForTimeout(150); await shot(p, 'town-bell-1440');
    assert.ok((await answered(p)).sounds.poke_bell_church >= 2, 'Willowbrook\'s own church bell');
    await p.waitForTimeout(1500);
    /* a passer-by: by pointer, then the group's one keyboard stop */
    await p.evaluate(() => DQ.pokes.reset()); s0 = await answered(p);
    await p.locator('.home-scene .lw-poke[data-poke="wave"]:visible').first().click();
    await p.waitForTimeout(250); st = await p.evaluate(() => DQ.pokes.state()); assert.equal(st.towns[0].says.length, 1, 'a hello');
    assert.match(st.towns[0].says[0], /Afternoon|Hello|Good day|Wet|Bring|Cold|Mind|Can’t|Thick/, 'for the hour (13:00 in a test browser): ' + st.towns[0].says[0]); await shot(p, 'town-wave-1440');
    const stops = await p.evaluate(() => [...document.querySelectorAll('.home-scene .lw-poke[data-poke="wave"]')].filter(b => b.style.display !== 'none').map(b => b.tabIndex));
    assert.equal(stops.filter(t => t === 0).length, 1, 'the passers-by are one stop on the keyboard'); await p.waitForTimeout(1700);
    await p.locator('.home-scene .lw-poke[data-poke="wave"][tabindex="0"]').focus(); await p.keyboard.press('ArrowRight');
    assert.equal(await p.evaluate(() => document.activeElement.dataset.poke), 'wave', 'the arrows move between them'); await p.keyboard.press('Enter');
    s1 = await answered(p); assert.equal((s1.answered.wave || 0) - (s0.answered.wave || 0), 2, 'a wave by keyboard too');
    /* animals */
    const an = p.locator('.home-scene .lw-poke[data-poke="animal"]:visible').first(); assert.ok(await an.count(), 'an animal to poke');
    assert.match(await an.getAttribute('aria-label'), /chickens|sheep|ducks|cat/); s0 = await answered(p); await an.click();
    await p.waitForTimeout(200); await shot(p, 'town-animal-1440'); s1 = await answered(p); assert.equal(s1.answered.animal - (s0.answered.animal || 0), 1, 'the animals answer');
    /* a quest giver still opens People */
    const giver = p.locator('.home-scene .town-giver').first();
    if (await giver.count()) { await p.evaluate(() => { const b = document.querySelector('.home-scene .town-giver'); b.click(); }); assert.equal(await p.evaluate(() => DQ.ui.view), 'people', 'a quest giver still opens People'); }
    /* the Village: its bell and its sites */
    await p.evaluate(() => { DQ.go('projects'); DQ.ui.render(true); }); await p.waitForFunction(() => document.querySelector('.village-scene .lw-poke[data-poke="bell"]'), null, { timeout: 6000 });
    await p.waitForTimeout(1500); await both(p, '.village-scene .lw-poke[data-poke="bell"]', 'bell', 'Enter');
    const site = await p.evaluate(() => { const s = [...document.querySelectorAll('.village-scene .site-spot')].find(b => b.getAttribute('aria-pressed') !== 'true'); if (!s) return null; const id = s.dataset.a; s.click(); return id; });
    if (site) assert.equal(await p.evaluate(i => document.querySelector(`.village-scene .site-spot[data-a="${i}"]`).getAttribute('aria-pressed'), site), 'true', 'a site still opens its project');
    /* the farm's crows */
    await p.evaluate(() => { DQ.go('farming'); DQ.ui.render(true); }); await p.waitForFunction(() => document.querySelector('.lw-poke[data-poke="crows"]'), null, { timeout: 6000 });
    await p.evaluate(() => DQ.pokes.reset()); s0 = await answered(p);
    await p.locator('.lw-poke[data-poke="crows"]').click(); await p.waitForTimeout(500); await shot(p, 'farm-crows-1440');
    st = await p.evaluate(() => DQ.pokes.state()); assert.ok(st.farms[0].some(c => !c || c.flap), 'the crows flap off');
    assert.equal(await p.locator('.lw-poke[data-poke="crows"]').getAttribute('aria-label'), 'Shoo the crows');
    await p.waitForTimeout(8500); st = await p.evaluate(() => DQ.pokes.state()); assert.ok(st.farms[0].every(c => c && !c.flap), 'and come back');
    await p.locator('.lw-poke[data-poke="crows"]').focus(); await p.keyboard.press('Enter'); s1 = await answered(p); assert.equal(s1.answered.crows - (s0.answered.crows || 0), 2, 'by pointer and keyboard');
    /* the ranch */
    await p.evaluate(() => { DQ.go('beastmastery'); DQ.ui.render(true); }); await p.waitForSelector('.rs-art.lw-poke');
    const pat = await both(p, '.rs-art.lw-poke', 'beast', 'Enter', /^Pat /); await p.waitForTimeout(150); await shot(p, 'ranch-beast-1440');
    const other = await p.evaluate(() => { const b = [...document.querySelectorAll('.pen[data-id]')].find(e => e.getAttribute('aria-pressed') !== 'true'); if (!b) return null; b.click(); return b.dataset.id; });
    if (other) assert.equal(await p.evaluate(() => DQ.ui.beastSelected), other, 'a pen still selects its beast (' + pat + ')');
    /* 1: the whole save, and the game's rolls */
    await p.waitForTimeout(500);
    /* the save itself was compared before and after every poke above (the ways in move pages, which is theirs to do) */
    assert.equal(await p.evaluate(() => window.__rng.length), 0, 'no poke draws from Math.random: ' + (await p.evaluate(() => (window.__rng[0] || '').slice(0, 600))));

    /* ---------------- 4: Reduce effects ---------------- */
    await p.evaluate(() => { DQ.S.settings.reduceFx = true; document.documentElement.classList.add('calm'); DQ.S.pets.active = 'biscuit'; DQ.go('overview'); DQ.S.settings.homeView = 'hearth'; DQ.ui.render(true); });
    await p.waitForFunction(() => DQ.hearthPet.id() === 'biscuit' && DQ.hearthPet.image(), null, { timeout: 5000 });
    await p.waitForTimeout(1200); await p.evaluate(() => DQ.pokes.reset()); s0 = await answered(p); const lampBefore = await p.evaluate(() => DQ.pokes.state().lamp);
    for (const k of ['fire', 'lamp', 'pet']) await p.locator(`.lw-poke[data-poke="${k}"]`).click();
    await p.waitForTimeout(100);
    const calmSt = await p.evaluate(() => ({ st: DQ.pokes.state(), anims: [document.querySelector('.hearth-pet'), ...document.querySelectorAll('.hearth .lw-poke')].flatMap(e => e.getAnimations()).length }));
    assert.equal(calmSt.st.fire, await p.evaluate(() => DQ.POKE.T.fire.settle), 'calm: the fire simply brighter'); assert.ok(calmSt.st.pet && calmSt.st.pet.still, 'calm: the sleeper curls, still');
    assert.ok(Math.abs(calmSt.st.lamp - lampBefore) > .1, 'calm: the candle at its new level at once ' + calmSt.st.lamp);
    assert.equal(calmSt.anims, 0, 'nothing animates'); await shot(p, 'calm-hearth-1440');
    const sCalm = await answered(p); assert.ok(sCalm.still - s0.still >= 3 && soundsOf(sCalm) - soundsOf(s0) >= 3, 'each still answers with its sound');
    await p.evaluate(() => { DQ.S.settings.homeView = 'town'; DQ.go('overview'); DQ.ui.render(true); }); await p.waitForFunction(() => document.querySelector('.home-scene .lw-poke[data-poke="bell"]'), null, { timeout: 6000 });
    await p.locator('.home-scene .lw-poke[data-poke="bell"]').click(); await p.waitForTimeout(100);
    st = await p.evaluate(() => DQ.pokes.state()); assert.equal(st.towns[0].tilt, 1, 'calm: the bell hangs out, still');
    assert.equal(await p.locator('.lw-poke[data-poke="wave"]').count(), 0, 'nobody walks under calm, so nobody to wave to');
    await p.evaluate(() => { DQ.go('farming'); DQ.ui.render(true); }); await p.waitForSelector('.lw-poke[data-poke="crows"]'); await p.locator('.lw-poke[data-poke="crows"]').click(); await p.waitForTimeout(100);
    st = await p.evaluate(() => DQ.pokes.state()); assert.ok(st.farms[0].every(c => c === null), 'calm: the crows simply gone a while');
    await p.evaluate(() => { DQ.S.settings.reduceFx = false; document.documentElement.classList.remove('calm'); DQ.S.settings.homeView = 'hearth'; });
    /* the clock under calm: wound for the first time, its hands moved at once */
    { const q = await start(b, 1440, 900); await q.p.evaluate(() => { DQ.S.settings.reduceFx = true; document.documentElement.classList.add('calm'); DQ.ui.render(true); });
      await q.p.waitForTimeout(400); assert.equal(await q.p.evaluate(() => DQ.pokes.state().clock), null, 'unwound: the clock stands at half past three, as painted');
      await q.p.locator('.lw-poke[data-poke="clock"]').click(); await q.p.waitForTimeout(80); assert.equal(await q.p.evaluate(() => DQ.pokes.state().clock), 1, 'calm: the hands moved at once');
      await q.p.close(); assert.deepEqual(q.errors, [], 'no page errors'); }

    /* ---------------- 6: peaks ---------------- */
    const peaks = await p.evaluate(async () => { const out = {}; for (const n of DQ.sfxNames().filter(n => /^poke_/.test(n))) out[n] = await DQ.sfxPeak(n, { seconds: 4 }); return out; });
    assert.ok(Object.keys(peaks).length >= 30, 'every poke sound: ' + Object.keys(peaks));
    for (const [n, r] of Object.entries(peaks)) { assert.ok(r.dbfs < -1, `${n} peaks below -1 dBFS (${r.dbfs.toFixed(1)})`); assert.ok(r.dbfs > -40, `${n} is audible (${r.dbfs.toFixed(1)} dBFS)`); }
    console.log('peaks (dBFS at full volume): ' + Object.entries(peaks).map(([n, r]) => `${n.replace('poke_', '')} ${r.dbfs.toFixed(1)}`).join(', '));
    assert.equal(await p.evaluate(() => window.__rng.length), 0, 'still no draws from Math.random');
    assert.deepEqual(errors, [], 'no page errors'); await p.close();

    /* ---------------- 5: every framing ---------------- */
    for (const [w, h] of [[1920, 1080], [1280, 720], [390, 844]]) {
      const q = await start(b, w, h, { full: true }), phone = w <= 860;
      const inside = (sel, box) => q.p.evaluate(([s, bx]) => [...document.querySelectorAll(s)].filter(e => e.style.display !== 'none').map(e => { const r = e.getBoundingClientRect(), B = document.querySelector(bx).getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        /* still things are also checked for anything drawn over them (a button, a label) */
        let top = true; if (!['wave', 'animal'].includes(e.dataset.poke)) { const v = cy >= 0 && cy < innerHeight && cx >= 0 && cx < innerWidth, hit = v && document.elementFromPoint(cx, cy); top = !v || !!(hit && hit.closest('.lw-poke') === e); }
        return { k: e.dataset.poke, ok: cx > B.left && cx < B.right && cy > B.top && cy < B.bottom && r.width >= 24 && r.height >= 24 && top }; }), [sel, box]);
      let res = await inside('.hearth .lw-poke', '.hearth'); assert.equal(res.length, 4, `four hearth pokes at ${w}`); assert.ok(res.every(r => r.ok), `hearth pokes inside the room at ${w}: ` + JSON.stringify(res));
      await q.p.locator('.lw-poke[data-poke="fire"]').click(); await q.p.waitForTimeout(150); await shot(q.p, `hearth-fire-${w}`);
      await q.p.evaluate(() => { DQ.S.settings.homeView = 'town'; DQ.go('overview'); DQ.ui.render(true); }); await q.p.waitForFunction(() => document.querySelector('.home-scene .lw-poke[data-poke="bell"]'), null, { timeout: 6000 }); await q.p.waitForTimeout(800);
      res = await inside('.home-scene .lw-poke[data-poke="bell"]', '.home-scene'); assert.ok(res.length === 1 && res[0].ok, `the bell inside Home's town at ${w}`);
      await q.p.locator('.home-scene .lw-poke[data-poke="bell"]').click(); await q.p.waitForTimeout(150); await shot(q.p, `town-bell-${w}`);
      const wv = q.p.locator('.home-scene .lw-poke[data-poke="wave"]:visible').first(); if (await wv.count()) { await q.p.waitForTimeout(1500); await wv.click(); await q.p.waitForTimeout(250); await shot(q.p, `town-wave-${w}`); }
      res = await inside('.home-scene .lw-poke[data-poke="wave"], .home-scene .lw-poke[data-poke="animal"]', '.home-scene'); assert.ok(res.every(r => r.ok), `the passers-by and animals shown are inside the picture at ${w}`);
      await q.p.evaluate(() => { DQ.go('projects'); DQ.ui.render(true); }); await q.p.waitForFunction(() => document.querySelector('.village-scene .lw-poke[data-poke="bell"]'), null, { timeout: 6000 }); await q.p.waitForTimeout(600);
      const vis = await q.p.evaluate(() => { const b = document.querySelector('.village-scene .lw-poke[data-poke="bell"]').getBoundingClientRect(), v = document.querySelector('.village-scene').getBoundingClientRect(), x = b.left + b.width / 2;
        return x > Math.max(0, v.left) && x < Math.min(innerWidth, v.right) && b.top + b.height / 2 > v.top && b.top + b.height / 2 < v.bottom; });
      assert.ok(vis, `the Village bell on screen at ${w}`);
      await q.p.evaluate(() => { DQ.go('farming'); DQ.ui.render(true); }); await q.p.waitForTimeout(600);
      if (phone) assert.equal(await q.p.locator('.lw-poke[data-poke="crows"]:visible').count(), 0, 'no farm scene on phones');
      else { res = await inside('.lw-poke[data-poke="crows"]', '.farm-work .activity-scene'); assert.ok(res.length === 1 && res[0].ok, `the crows inside the farm at ${w}`);
        const crowsSeen = await q.p.evaluate(() => { const sc = document.querySelector('.farm-work .activity-scene').getBoundingClientRect(), cv = document.querySelector('.lw-poke-farm').getBoundingClientRect(), k = cv.width / 240;
          return DQ.POKE.CROWS.every(c => { const x = cv.left + c.x * k; return x > sc.left + 2 && x < sc.right - 2; }); });
        assert.ok(crowsSeen, `both crows in the farm's framing at ${w}`); await q.p.locator('.lw-poke[data-poke="crows"]').click(); await q.p.waitForTimeout(400); await shot(q.p, `farm-crows-${w}`); }
      await q.p.evaluate(() => { DQ.go('beastmastery'); DQ.ui.render(true); }); await q.p.waitForSelector('.rs-art.lw-poke'); await q.p.locator('.rs-art.lw-poke').scrollIntoViewIfNeeded();
      await q.p.locator('.rs-art.lw-poke').click(); await q.p.waitForTimeout(200); await shot(q.p, `ranch-beast-${w}`);
      assert.deepEqual(q.errors, [], `no page errors at ${w}`); await q.p.close();
    }
    console.log('PASS polish poke (browser)');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
