/* node tests/polish-mood.cjs: music follows the mood (polish stage 6, owner 28 Nov 2026: "The music follows the mood
   (season, time of day, tension), composed or arranged to rest between phrases"; docs/polish-pass.md).
   js/mood_rules.js (timings table, pure decisions), js/mood.js (what is on screen for the reading dip), the plumbing in
   js/audio.js. Needs the preview server for the browser part.
   Node: the table is in seconds; day or night with hysteresis; the night arrangement is a pure transform of every region
         theme (same key, mode and chords, fewer notes, slower, softer, lower, darker, longer rests) that leaves fights
         and its input alone; the season touches; the phrase boundary; boss layers by health (rising only) and their
         parts; the cadence; what counts as reading; the dip and the hush as one state (the deeper wins); the rests'
         placement (seeded, 4-8 bars by day); the gate; no Math.random anywhere in the stage.
   Browser, fixture a new hero (the town clock set by DQ.townTimeOverride; a boss fight set up by hand while the game
         is paused; localStorage['idlewick.mood'] = '1' forces the stage in this automated browser):
   1  nothing plays and no AudioContext exists before the first input
   2  at night the region theme's night arrangement plays; "Always daytime" brings the day back at a phrase boundary,
      crossfaded on a bar line; a rest bar leaves the phrase waiting
   3  a boss fight builds: layers rise as its health falls, on bar lines, and never fall back in the same fight; a
      victory takes the next bar line for a cadence and the town's theme follows its end; a defeat fades out, rests, then
      the town comes back
   4  reading (a quest's detail, a long tooltip) dips the music only, -6 dB in about 0.4 s and back in about 0.8 s; a
      pop-up over it is -9 dB, never -15 (the hush and the dip are one state); the ambience is untouched by the dip
   5  the save is unchanged throughout; nothing in a forecast or a hidden window; automated browsers keep the plain music
      unless forced
   6  every arrangement (each region by day and night, each season touch, the four boss layers, the cadence) peaks
      below -1 dBFS at full music volume (rendered offline) and is audible */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { harness } = require('./engine-harness.cjs');

/* ---------------- Node: the decisions ---------------- */
{
  const eq = (a, b, m) => assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);
  const h = harness(); h.load('mood_rules'); const M = h.q.MOOD, D = h.q.data, T = M.T, MUS = D.MUSIC;
  /* the table: seconds */
  assert.equal(T.read.down, .4); assert.equal(T.read.up, .8);
  assert.ok(T.night.crossfade > 0 && T.night.crossfade < 6 && T.theme.crossfade < 2 && T.boss.fade < 5 && T.boss.gap < 3, 'all in seconds');
  /* day or night: dusk and night by the town clock's darkness, with hysteresis */
  eq([0, .3, .49, .5, .9].map(dark => M.variantFor({ dark })), ['day', 'day', 'day', 'night', 'night']);
  eq([.5, .36, .35, 0].map(dark => M.variantFor({ dark, prev: 'night' })), ['night', 'night', 'day', 'day'], 'it never flaps at dusk');
  /* the night arrangement of every region theme */
  const towns = D.TOWNS.map(t => t.id); assert.equal(towns.length, 8);
  const notes = th => th.motifs.reduce((a, m) => a + (m ? m.length : 0), 0);
  for (const id of towns) {
    const day = MUS[id], before = JSON.stringify(day), n = M.nightTheme(day);
    assert.equal(JSON.stringify(day), before, id + ': the theme data is not changed');
    eq([n.root, n.mode, n.steps, n.prog, n.lead, n.acc, n.bass], [day.root, day.mode, day.steps, day.prog, day.lead, day.acc, day.bass], id + ': same key, mode, metre, chords and voices');
    assert.ok(n.bpm < day.bpm, id + ': slower'); assert.ok(n.gain < 1, id + ': softer'); assert.ok(n.cutoff < 2000, id + ': darker');
    assert.ok((n.high || 0) <= (day.high || 0), id + ': never higher'); assert.ok(n.root + 12 + (n.high || 0) < 66, id + ': the lead sits low ' + (n.root + 12 + (n.high || 0)));
    assert.ok(notes(n) <= notes(day), id + ': never more notes'); assert.equal(n.motifs.length, day.motifs.length);
    n.motifs.forEach((m, i) => { if (!day.motifs[i]) assert.equal(m, null); else { assert.ok(m.length >= 1, id + ': every motif keeps a note'); m.forEach(x => assert.ok(day.motifs[i].includes(x), id + ': only notes of the tune')); } });
    if (n.drums) { eq(Object.keys(n.drums), ['k']); assert.equal(n.drums.k.length, 1); }
    assert.equal(n.accEvery, 2); assert.equal(n.rest, 'night'); assert.equal(M.nightTheme(n), n, 'already night');
  }
  const thinned = towns.filter(id => notes(M.nightTheme(MUS[id])) < notes(MUS[id])).length;
  assert.ok(thinned >= 6, 'the tune is sparser at night in most regions: ' + thinned);
  assert.equal(M.nightTheme(MUS.combat), MUS.combat, 'fights keep their arrangement'); assert.equal(M.nightTheme(MUS.boss), MUS.boss);
  /* seasons: a small touch on regions, nothing on fights or the title */
  eq(M.seasonTouch(MUS.willowbrook, 'winter').chime, { inst: 'bell', oct: 24, v: .18 }, 'a winter bell');
  assert.equal(M.seasonTouch(MUS.willowbrook, 'spring').chime.inst, 'harp');
  assert.ok(M.seasonTouch(MUS.willowbrook, 'autumn').cutoff < 2000 && !M.seasonTouch(MUS.willowbrook, 'autumn').chime, 'autumn a shade warmer');
  assert.ok(!M.seasonTouch(MUS.willowbrook, 'summer').chime, 'summer as composed');
  assert.equal(M.seasonTouch(MUS.combat, 'winter'), MUS.combat);
  for (const s of ['winter', 'spring', 'summer', 'autumn']) { const t = M.seasonTouch(MUS.saltmere, s); eq([t.bpm, t.root, t.prog, t.motifs], [MUS.saltmere.bpm, MUS.saltmere.root, MUS.saltmere.prog, MUS.saltmere.motifs], s + ' changes no note of the tune'); }
  /* arrange: the title never goes to night; fights are left as they are; everything else rests */
  const title = M.arrange(Object.assign({}, MUS.title, { title: true }), { variant: 'night', season: 'winter' });
  assert.ok(!title.night && !title.chime && title.rest === 'day', 'the title keeps its arrangement, with rests');
  assert.equal(M.arrange(MUS.boss, { variant: 'night', season: 'winter' }), MUS.boss);
  const wn = M.arrange(MUS.ironpeak, { variant: 'night', season: 'winter' }); assert.ok(wn.night && wn.chime && wn.rest === 'night');
  assert.equal(M.arrange(MUS.ironpeak, null), MUS.ironpeak, 'no mood, no change');
  assert.notEqual(M.keyOf('willowbrook', { variant: 'night', season: 'winter' }), M.keyOf('willowbrook', { variant: 'day', season: 'winter' }));
  /* a new arrangement waits for the phrase boundary or a rest */
  eq([0, 1, 7, 8, 16, 9].map(bar => M.swapReady({ bar, phrase: 8 })), [true, false, false, true, true, false]);
  assert.equal(M.swapReady({ bar: 3, phrase: 8, restStart: true }), true);
  /* the boss builds: percussion at 75% health, the bass ostinato at 45%, everything at 20% */
  eq([1, .9, .76, .75, .5, .45, .3, .21, .2, .05, 0].map(M.bossLayer), [0, 0, 0, 1, 1, 2, 2, 2, 3, 3, 3]);
  assert.equal(M.bossLayer(NaN), 0); assert.equal(M.bossLayer(2), 0); assert.equal(M.bossLayer(-1), 3);
  assert.equal(M.bossLayerNext(2, 1), 2, 'within a fight the layers only rise'); assert.equal(M.bossLayerNext(1, .1), 3);
  const parts = [0, 1, 2, 3].map(M.bossParts), sz = p => ['pad', 'lead', 'acc', 'bass'].filter(k => p[k]).length + (p.drums === 'all' ? 9 : p.drums.length);
  assert.ok(parts.every((p, i) => !i || sz(p) > sz(parts[i - 1])), 'each layer adds something');
  assert.ok(parts.every((p, i) => !i || ['pad', 'lead', 'acc', 'bass'].every(k => !parts[i - 1][k] || p[k])), 'and takes nothing away');
  assert.ok(!M.drumOn(parts[0], 'k') && M.drumOn(parts[1], 'k') && M.drumOn(parts[1], 's'), 'percussion first');
  assert.ok(!parts[1].bass && parts[2].bass && parts[2].acc, 'then the bass ostinato'); assert.equal(parts[3].drums, 'all', 'then everything');
  eq(M.bossParts(null), { pad: true, lead: true, acc: true, bass: true, drums: 'all' }, 'outside a boss fight, everything');
  /* the cadence: the dominant, then the tonic held, all inside its two bars */
  const cad = M.cadence({ steps: 16 }); assert.equal(cad.bars, 2); assert.equal(cad.steps, 32);
  assert.ok(cad.notes.filter(x => x.at === 0 && x.inst !== 'bass').every(x => [4, 6, 8].includes(x.deg)), 'struck on the dominant');
  assert.ok(cad.notes.filter(x => x.at === 8 && x.inst === 'brass').some(x => x.deg === 0), 'resolving to the tonic');
  assert.ok(cad.notes.every(x => x.at + x.len <= cad.steps) && cad.drums.every(d => d.at < cad.steps), 'inside its bars');
  /* reading */
  assert.equal(M.readingKind({}), null);
  assert.equal(M.readingKind({ story: true }), 'story'); assert.equal(M.readingKind({ letter: true }), 'letter');
  assert.equal(M.readingKind({ quest: true, sinceInput: .5 }), null, 'a quest detail just clicked is not yet being read');
  assert.equal(M.readingKind({ quest: true, sinceInput: 1.3 }), 'quest');
  assert.equal(M.readingKind({ quest: true, sinceInput: 200 }), null, 'the player has wandered off');
  assert.equal(M.readingKind({ tipChars: 40, tipFor: 5 }), null, 'a short tooltip is a glance');
  assert.equal(M.readingKind({ tipChars: 220, tipFor: .6 }), null); assert.equal(M.readingKind({ tipChars: 220, tipFor: 1.3 }), 'tip');
  /* the dip and the hush: one state, the deeper wins */
  const dk = o => M.duck(Object.assign({ hushDb: -9, hushCut: 1800, open: 20000 }, o));
  eq(dk({}), { db: 0, cutoff: 20000, by: null, node: { db: 0, cutoff: 20000 } });
  eq(dk({ read: true }), { db: -6, cutoff: 2600, by: 'read', node: { db: -6, cutoff: 2600 } }, 'reading: -6 dB on the music');
  eq(dk({ hush: true }), { db: -9, cutoff: 1800, by: 'hush', node: { db: 0, cutoff: 20000 } }, 'the hush alone');
  eq(dk({ hush: true, read: true }), { db: -9, cutoff: 1800, by: 'hush', node: { db: 0, cutoff: 20000 } }, 'both: -9, never -15');
  eq(M.duck({ hush: true, read: true, hushDb: -3, hushCut: 5000 }).node, { db: -3, cutoff: 2600 }, 'a shallower hush: the dip adds only the difference');
  assert.equal(M.duckRamp({ cause: 'read', on: true }), .4); assert.equal(M.duckRamp({ cause: 'read', on: false }), .8);
  assert.equal(M.duckRamp({ cause: 'hush', on: true, hush: { down: .25, up: .6 } }), .25, 'with the hush when the hush moves');
  /* rests */
  const gaps = plan => { const out = [], runs = []; let run = 0, rest = 0; for (const x of plan) { if (x === 'play') { if (rest) { runs.push(rest); rest = 0; } run++; } else { if (run) { out.push(run); run = 0; } rest++; } } return { gaps: out, rests: runs }; };
  const day = M.restPlan(M.seedOf('willowbrook|day|-:1'), 400, 'day'), g = gaps(day);
  assert.ok(g.gaps.every(n => n >= 4 && n <= 8), 'a rest every 4 to 8 bars by day: ' + g.gaps.slice(0, 12));
  assert.ok(g.rests.every(n => n === 1), 'of one bar'); assert.ok(new Set(g.gaps).size >= 4, 'varied');
  const night = gaps(M.restPlan(M.seedOf('willowbrook|night|-:1'), 400, 'night'));
  assert.ok(night.gaps.every(n => n >= 3 && n <= 6) && night.rests.every(n => n >= 1 && n <= 2) && night.rests.includes(2), 'longer and more often at night');
  eq(M.restPlan(77, 40), M.restPlan(77, 40), 'seeded: the same seed, the same rests');
  assert.notEqual(JSON.stringify(M.restPlan(77, 60)), JSON.stringify(M.restPlan(78, 60)), 'another seed, other rests');
  const share = day.filter(x => x === 'rest').length / day.length; assert.ok(share > .1 && share < .22, 'about one bar in seven rests: ' + share.toFixed(2));
  /* the gate */
  assert.equal(M.gate({}), true); assert.equal(M.gate({ sim: true }), false); assert.equal(M.gate({ forecasting: true }), false); assert.equal(M.gate({ hidden: true }), false);
  assert.equal(M.gate({ automated: true }), false, 'automated browsers keep the plain music'); assert.equal(M.gate({ automated: true, forced: true }), true);
  /* its own randomness only */
  for (const f of ['mood_rules', 'mood']) assert.ok(!/Math\.random/.test(fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8')), f + '.js never uses Math.random');
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'), at = f => html.indexOf(`src="js/${f}.js"`);
  assert.ok(at('mood_rules') > 0 && at('mood_rules') < at('audio') && at('mood') > at('life'), 'scripts registered in order');
  /* the music in the harness (no AudioContext) still loads and answers */
  assert.equal(typeof h.q.musicPeak, 'function'); assert.equal(h.q.duckState(), null);
  console.log('PASS polish mood (rules)');
}

/* ---------------- Browser ---------------- */
const { chromium } = require('playwright');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/';

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const ctxB = await b.newContext({ viewport: { width: 1440, height: 900 } });
    await ctxB.addInitScript(() => {
      try { localStorage.setItem('idlewick.mood', '1'); } catch (e) {}
      window.__acs = 0; const AC = window.AudioContext; if (AC) window.AudioContext = class extends AC { constructor(...a) { super(...a); window.__acs++; } };
    });
    const p = await ctxB.newPage(), errors = []; p.on('pageerror', e => errors.push(e.stack || e.message));
    await p.goto(URL); await p.waitForFunction(() => window.DQ && DQ.musicNow && document.querySelector('#t-new'));
    /* ---- 1: nothing before the first input ---- */
    await p.waitForTimeout(600);
    const pre = await p.evaluate(() => ({ acs: window.__acs, now: DQ.musicNow(), duck: DQ.duckState() }));
    assert.equal(pre.acs, 0, 'no AudioContext before the first input'); assert.equal(pre.now.running, false); assert.equal(pre.duck, null, 'no music, no dip');
    await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await p.evaluate(() => {
      for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S; S.settings.storyScenes = false; S.settings.notify = false; S.tut.hidden = true; S.tut.prepareCombat = false;
      Object.assign(S.settings, { music: true, musicVol: 1, masterVol: 1, muted: false, ambience: true, ambVol: .45, sfx: true, vol: 1 }); DQ.paused = true; DQ.act = null; DQ.fight = null; S.town = 'willowbrook';
      DQ.townTimeOverride = 22; DQ.audioInit(); DQ.musicMode('willowbrook'); DQ.musicStart(); DQ.go('settings'); DQ.ui.render(true);
      /* the save, less the settings this test sets itself (Always daytime) */
      window.__snap = () => JSON.stringify(Object.assign({}, DQ.S, { settings: null }));
    });
    const save0 = await p.evaluate(() => window.__snap());
    const now = () => p.evaluate(() => DQ.musicNow()), log = () => p.evaluate(() => DQ.musicLog());
    const until = async (fn, arg, ms = 12000, what = '') => { try { await p.waitForFunction(fn, arg, { timeout: ms, polling: 50 }); } catch (e) { throw new Error('timed out: ' + what + ' ' + JSON.stringify(await now())); } };
    assert.ok((await p.evaluate(() => window.__acs)) >= 1, 'the first input made the audio');

    /* ---- 2: night ---- */
    /* the game began by day (its first click), so the night arrangement waits for the phrase to end: bring the end near */
    await until(() => DQ.musicNow().theme === 'willowbrook' && (DQ.musicNow().variant === 'night' || /\|night\|/.test(DQ.musicNow().pending || '')), null, 4000, 'night wanted');
    await p.evaluate(() => DQ.musicSeekBar(Math.ceil((DQ.musicNow().bar + 1) / 8) * 8 - 1, { untilRest: 99 }));
    await until(() => DQ.musicNow().theme === 'willowbrook' && DQ.musicNow().variant === 'night', null, 9000, 'night');
    let n = await now(); const D = await p.evaluate(() => ({ bpm: DQ.data.MUSIC.willowbrook.bpm, lofi: DQ.data.MUSIC_LOFI.tempo }));
    assert.ok(n.bpm < Math.round(D.bpm * D.lofi), 'the night arrangement is slower than the day: ' + n.bpm);
    assert.ok(n.gain < 1 && n.cutoff < 2000, 'softer and darker'); assert.ok(n.mood, 'the stage is on (forced)');
    /* "Always daytime": the day comes back at the next phrase boundary, not mid-phrase */
    await p.evaluate(() => { DQ.townTimeOverride = null; DQ.S.settings.townTime = 'day'; });
    await until(() => !!DQ.musicNow().pending, null, 2000, 'a day arrangement pending');
    n = await now(); assert.equal(n.variant, 'night', 'the phrase is finished first'); assert.match(n.pending, /^willowbrook\|day\|/);
    await p.evaluate(() => DQ.musicSeekBar(Math.ceil((DQ.musicNow().bar + 1) / 8) * 8 - 1, { untilRest: 99 }));
    await until(() => DQ.musicNow().variant === 'day', null, 9000, 'day at the boundary');
    let L = await log(), sw = L.filter(x => x.kind === 'swap').pop(), prev = L[L.indexOf(sw) - 1];
    assert.ok(sw && prev && prev.kind === 'bar' && prev.bar % 8 === 7, 'swapped after the last bar of a phrase: ' + JSON.stringify([prev, sw]));
    assert.ok(Math.abs(prev.t + prev.len - sw.t) < .002, 'on a bar line');
    assert.equal(L[L.indexOf(sw) + 1].variant, 'day', 'and the next bar is the day arrangement');
    /* a rest: a bar of near-silence, the phrase waiting for it */
    await p.evaluate(() => DQ.musicSeekBar(DQ.musicNow().bar, { untilRest: 0 }));
    await until(() => DQ.musicLog().some(x => x.kind === 'rest') && DQ.musicLog().slice(-1)[0].kind === 'bar', null, 9000, 'a rest');
    L = await log(); const ri = L.findIndex(x => x.kind === 'rest'), rb = L[ri], after = L[ri + 1], before = L[ri - 1];
    assert.ok(Math.abs(before.t + before.len - rb.t) < .002 && Math.abs(rb.t + rb.len - after.t) < .002, 'a whole bar of rest between bars');
    assert.equal(after.bar, before.bar + 1, 'the phrase picks up where it left off');
    n = await now(); assert.ok(n.untilRest >= 3 && n.untilRest <= 8, 'the next rest is a few bars off: ' + n.untilRest);
    assert.equal(await p.evaluate(() => window.__snap()), save0, 'night, day and rests change nothing in the save');

    /* ---- 3: the boss builds ---- */
    await p.evaluate(() => { const m = DQ.data.MON.grubnash; DQ.fight = { id: 'grubnash', hp: m.hp, round: 0 }; DQ.act = { kind: 'fight', id: 'grubnash' }; DQ.emit('encounter'); });
    await until(() => DQ.musicNow().theme === 'boss' && DQ.musicLog().slice(-1)[0].theme === 'boss', null, 4000, 'boss');
    assert.equal((await now()).layer, 0, 'full health: pad and lead only');
    const layerAt = async (frac, want) => { await p.evaluate(f => { DQ.fight.hp = Math.round(DQ.data.MON.grubnash.hp * f); }, frac);
      await until(w => DQ.musicLog().slice(-1)[0].layer === w, want, 6000, 'layer ' + want); };
    await layerAt(.7, 1); await layerAt(.4, 2); await layerAt(.15, 3);
    L = (await log()).filter(x => x.theme === 'boss' && x.kind === 'bar');
    assert.ok(L.every((x, i) => !i || x.layer >= L[i - 1].layer), 'layers only rise: ' + L.map(x => x.layer).join(''));
    assert.deepEqual([...new Set(L.map(x => x.layer))], [0, 1, 2, 3], 'percussion, then the bass ostinato, then everything');
    assert.ok(L.every((x, i) => !i || Math.abs(L[i - 1].t + L[i - 1].len - x.t) < .002), 'every change on a bar line');
    await p.evaluate(() => { DQ.fight.hp = DQ.data.MON.grubnash.hp; }); await p.waitForTimeout(2300);
    assert.equal((await log()).slice(-1)[0].layer, 3, 'a boss that heals keeps the tension');
    /* victory: a cadence on the next bar line, then the town */
    await p.evaluate(() => { DQ.emit('foedefeated', DQ.data.MON.grubnash); DQ.act = null; DQ.fight = null; DQ.emit('act'); });
    await until(() => DQ.musicLog().some(x => x.kind === 'cadence'), null, 4000, 'cadence');
    n = await now(); assert.equal(n.theme, 'boss', 'the boss music finishes its cadence'); assert.match(n.pending || '', /^willowbrook/);
    await until(() => DQ.musicNow().theme === 'willowbrook', null, 9000, 'town after the cadence');
    L = await log(); const ci = L.findIndex(x => x.kind === 'cadence'), cad = L[ci], cb = L[ci - 1], cs = L[ci + 1];
    assert.ok(cb.kind === 'bar' && Math.abs(cb.t + cb.len - cad.t) < .002, 'the cadence takes a bar line');
    assert.ok(cs.kind === 'swap' && Math.abs(cad.t + cad.len - cs.t) < .002 && L[ci + 2].theme === 'willowbrook', 'the town follows its end');
    /* defeat: the music fades out, a breath, then the town */
    await p.evaluate(() => { const m = DQ.data.MON.grubnash; DQ.fight = { id: 'grubnash', hp: m.hp, round: 0 }; DQ.act = { kind: 'fight', id: 'grubnash' }; DQ.emit('encounter'); });
    await until(() => DQ.musicNow().theme === 'boss', null, 4000, 'boss again');
    await p.waitForTimeout(500); assert.equal((await now()).layer, 0, 'a new fight starts thin again');
    await p.evaluate(() => { DQ.sfx('death'); DQ.act = null; DQ.fight = null; DQ.emit('act'); });
    await until(() => DQ.musicNow().defeat, null, 2000, 'defeat');
    const fade = await p.evaluate(() => new Promise(r => { const t0 = performance.now(), seen = []; const f = () => { const m = DQ.musicNow(); seen.push([+(performance.now() - t0).toFixed(0), m.theme, m.defeat]); if (performance.now() - t0 < 3000) setTimeout(f, 250); else r(seen); }; f(); }));
    assert.ok(fade.every(([, th, d]) => th === null && d), 'no music while it fades: ' + JSON.stringify(fade));
    await until(() => DQ.musicNow().theme === 'willowbrook', null, 6000, 'town after a defeat');
    L = await log(); const di = L.findIndex(x => x.kind === 'defeat'), nx = L[di + 1];
    assert.ok(nx && nx.t - L[di].t >= 2.6 + 1.4 - .1, 'the town returns after the fade and a rest: ' + (nx && (nx.t - L[di].t)));
    const lv = await p.evaluate(async () => { let pk = 0; for (let i = 0; i < 25; i++) { pk = Math.max(pk, DQ.musicLevel().peak); await new Promise(r => setTimeout(r, 80)); } return pk; });
    assert.ok(lv > .002, 'and is heard ' + lv);
    /* an ordinary fight keeps the combat theme as it is */
    await p.evaluate(() => { DQ.fight = { id: 'goblin', hp: DQ.data.MON.goblin.hp }; DQ.act = { kind: 'fight', id: 'goblin' }; DQ.emit('encounter'); });
    await until(() => DQ.musicNow().theme === 'combat', null, 4000, 'combat'); await p.waitForTimeout(2500);
    n = await now(); assert.equal(n.layer, null); assert.ok(!(n.untilRest < 1e6), 'fights do not rest (Infinity)');
    assert.ok(!(await log()).some(x => x.theme === 'combat' && x.kind !== 'bar'), 'no rests or swaps in an ordinary fight');
    await p.evaluate(() => { DQ.act = null; DQ.fight = null; DQ.emit('act'); });
    await until(() => DQ.musicNow().theme === 'willowbrook', null, 4000, 'town again');

    /* ---- 4: the reading dip and the hush ---- */
    const ds = () => p.evaluate(() => DQ.duckState());
    let d = await ds(); assert.ok(!d.read && !d.hush && Math.abs(d.musicGain - 1) < .02, 'no dip: ' + JSON.stringify(d));
    const amb0 = await p.evaluate(() => DQ.hushState().gain);
    await p.evaluate(() => { DQ.go('quests'); DQ.ui.render(true); });
    await until(() => !!document.querySelector('.qdetail .quest'), null, 3000, 'a quest detail');
    await until(() => DQ.duckState().read === 'quest', null, 4000, 'reading a quest');
    const t6 = Math.pow(10, -6 / 20), t9 = Math.pow(10, -9 / 20);
    await p.waitForTimeout(150); d = await ds(); assert.ok(d.musicGain < .99 && d.musicGain > t6 + .02, 'it glides down: ' + d.musicGain);
    await p.waitForTimeout(450); d = await ds();
    assert.ok(Math.abs(d.musicGain - t6) < .03 && d.readCutoff < 3000 && d.by === 'read', 'reading: -6 dB with a mild low-pass within 0.4 s: ' + JSON.stringify(d));
    assert.ok(Math.abs(d.hushGain - amb0) < .01, 'the ambience is untouched (the dip is after the hush, on the music only)');
    await p.evaluate(() => DQ.modal({ title: 'A note', body: '<p>Over the quest</p>' })); await p.waitForTimeout(500); d = await ds();
    assert.ok(d.hush && Math.abs(d.musicGain - t9) < .03 && Math.abs(d.musicDb + 9) < .4, 'a pop-up over reading: -9 dB, never -15: ' + JSON.stringify(d));
    assert.ok(Math.abs(d.readGain - 1) < .03, 'the dip gives way to the hush');
    /* while they cross, the music never goes deeper than the deeper of the two */
    await p.evaluate(() => DQ.closeModal());
    const cross = await p.evaluate(() => new Promise(r => { let lo = 0; const t0 = performance.now(); const f = () => { lo = Math.min(lo, DQ.duckState().musicDb); if (performance.now() - t0 < 900) setTimeout(f, 15); else r(lo); }; f(); }));
    assert.ok(cross > -9.6, 'no overshoot as the hush lifts back to the dip: ' + cross.toFixed(2));
    d = await ds(); assert.ok(!d.hush && d.read === 'quest' && Math.abs(d.musicGain - t6) < .03, 'back to the dip: ' + JSON.stringify(d));
    /* a click starts the dwell again: back up in about 0.8 s */
    await p.mouse.click(5, 450); await p.evaluate(() => DQ.readTick());
    await p.waitForTimeout(350); d = await ds(); assert.ok(!d.read && d.musicGain > t6 + .03 && d.musicGain < .97, 'it comes back gradually: ' + d.musicGain);
    await p.waitForTimeout(700); d = await ds(); assert.ok(Math.abs(d.musicGain - 1) < .03, 'and is fully back within a second: ' + d.musicGain);
    /* a long tooltip that stays */
    await p.evaluate(() => { DQ.go('settings'); DQ.ui.render(true); const t = document.getElementById('tip'); t.textContent = 'A long note. '.repeat(20); t.classList.add('on'); });
    await until(() => DQ.duckState().read === 'tip', null, 4000, 'reading a tooltip');
    await p.evaluate(() => { const t = document.getElementById('tip'); t.textContent = 'Short.'; }); await p.evaluate(() => DQ.readTick());
    assert.equal((await ds()).read, null, 'a short tooltip is not reading');
    await p.evaluate(() => document.getElementById('tip').classList.remove('on'));
    /* the conversation screen: reading, and hushed: one state at -9 */
    await p.evaluate(() => { const m = DQ.modal({ title: 'Scene', body: '', actions: [] }); m.classList.add('story-modal'); });
    await until(() => DQ.duckState().read === 'story', null, 3000, 'reading the conversation'); await p.waitForTimeout(500);
    d = await ds(); assert.ok(d.hush && Math.abs(d.musicDb + 9) < .4, 'the conversation: -9 dB: ' + JSON.stringify(d));
    await p.evaluate(() => DQ.closeModal()); await p.waitForTimeout(1200);
    d = await ds(); assert.ok(!d.hush && !d.read && Math.abs(d.musicGain - 1) < .03, 'all back: ' + JSON.stringify(d));

    /* ---- 5: untouched; nothing in a forecast or a hidden window; plain in automated browsers ---- */
    assert.equal(await p.evaluate(() => window.__snap()), save0, 'the save is the same after everything');
    const gates = await p.evaluate(() => { const r = {}; DQ.forecasting = true; r.forecast = DQ.musicNow().mood; DQ.forecasting = false;
      Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); r.hidden = DQ.musicNow().mood; delete document.hidden; r.on = DQ.musicNow().mood; return r; });
    assert.deepEqual(gates, { forecast: false, hidden: false, on: true }, 'off in a forecast and a hidden window');

    /* ---- 6: peaks ---- */
    const peaks = await p.evaluate(async () => { const out = {}, towns = DQ.data.TOWNS.map(t => t.id);
      for (const id of towns) for (const variant of ['day', 'night']) out[`${id} ${variant}`] = await DQ.musicPeak({ id, variant, bars: 4 });
      for (const season of ['winter', 'spring', 'autumn']) out['willowbrook ' + season] = await DQ.musicPeak({ id: 'willowbrook', season, bars: 4 });
      out['skyreach night winter'] = await DQ.musicPeak({ id: 'skyreach', variant: 'night', season: 'winter', bars: 4 });
      out.title = await DQ.musicPeak({ id: 'title', bars: 4 });
      for (const layer of [0, 1, 2, 3]) out['boss layer ' + layer] = await DQ.musicPeak({ id: 'boss', layer, bars: 2 });
      out['boss cadence'] = await DQ.musicPeak({ id: 'boss', layer: 3, bars: 1, cadence: true });
      out.combat = await DQ.musicPeak({ id: 'combat', bars: 2 });
      return out; });
    for (const [k, r] of Object.entries(peaks)) { assert.ok(r && r.dbfs < -1, `${k} peaks below -1 dBFS (${r && r.dbfs.toFixed(1)})`); assert.ok(r.dbfs > -40 && r.rms > 1e-4, `${k} is audible (${r.dbfs.toFixed(1)} dBFS)`); }
    for (const id of ['willowbrook', 'saltmere', 'skyreach']) assert.ok(peaks[id + ' night'].rms < peaks[id + ' day'].rms, id + ': night is softer');
    assert.ok(peaks['boss layer 0'].rms < peaks['boss layer 3'].rms && peaks['boss layer 1'].rms < peaks['boss layer 3'].rms, 'the boss builds');
    console.log('peaks (dBFS at full music volume): ' + Object.entries(peaks).map(([k, r]) => `${k} ${r.dbfs.toFixed(1)}`).join(', '));
    assert.equal(await p.evaluate(() => window.__snap()), save0, 'measuring changes nothing');

    /* automated browsers keep the plain music unless forced */
    const p2 = await b.newPage({ viewport: { width: 1920, height: 1080 } }); const err2 = []; p2.on('pageerror', e => err2.push(e.message));
    await p2.goto(URL); await p2.locator('#t-new').click(); await p2.locator('#cr-go').click(); await p2.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    const plain = await p2.evaluate(async () => { for (let i = 0; i < 12; i++) DQ.closeModal(); Object.assign(DQ.S.settings, { music: true, musicVol: 1 }); DQ.paused = true; DQ.townTimeOverride = 22; DQ.musicStart();
      await new Promise(r => setTimeout(r, 700)); return DQ.musicNow(); });
    assert.equal(plain.mood, false); assert.equal(plain.variant, 'day', 'no night arrangement unless forced'); assert.ok(!(plain.untilRest < 1e6), 'no rests unless forced');
    assert.deepEqual(err2, []); await p2.close();

    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS polish mood (browser)');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
