/* node tests/polish-peaks.cjs: every polish sound peaks below -1 dBFS and is audible, alone and stacked (polish stage 8,
   "proof"; docs/polish-pass.md "Sound": "where nobody can listen, measure the output level"). Needs the preview server.
   Everything is rendered offline (OfflineAudioContext, 44.1 kHz, full volume: effects 1, music 1, ambience at its
   default, master 1) through the game's own gain staging; nothing is heard:
   1  each effect (DQ.sfxPeak): stage 1's weighted sounds (lvchime0-5, milestone1-6, find1-3, sale0-3, crit, killblow),
      stage 2's poke_* sounds, stage 3's material sounds (mat_*, the landing of a flight) and the travel sound, stage 5's
      time_region_* arrival stings: peak below -1 dBFS and above -40 dBFS;
   2  each mood arrangement (DQ.musicPeak, stage 6): every region by day and by night, the title, the season touches
      (winter, spring, summer, autumn), the boss layers 0-3, the victory cadence and an ordinary fight;
   3  the worst-case stack on the whole mixer (DQ.mixPeak): a 99 milestone chord, the biggest sale's clunk, a crit and
      a bell post's stroke at the same instant on the effects bus, with Willowbrook's noon bell on the ambience bus, then
      the same over the boss theme at its fullest: the master bus stays below -1 dBFS. If it did not, the test reports
      it with the numbers (the fix would be a limiter on the master bus or lower weighted levels, the owner's choice). */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/';
const ceiling = -1, floor = -40;
const f1 = x => x.toFixed(1);

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } }), errors = []; p.on('pageerror', e => errors.push(e.stack || e.message));
    await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
    await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
    await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); DQ.paused = true; });

    /* 1 effects */
    const fx = await p.evaluate(async () => { const out = {};
      for (const n of DQ.sfxNames().filter(n => /^(lvchime|milestone|find|sale)\d$|^(crit|killblow)$|^poke_|^time_|^mat_|^travel$/.test(n))) { const r = await DQ.sfxPeak(n, { seconds: 5 }); out[n] = [r.dbfs, r.rms]; }
      return out; });
    const groups = { weighted: /^(lvchime|milestone|find|sale)\d$|^(crit|killblow)$/, poke: /^poke_/, material: /^mat_|^travel$/, time: /^time_/ };
    const want = { weighted: 21, poke: 30, material: 9, time: 6 };
    for (const [g, re] of Object.entries(groups)) {
      const rows = Object.entries(fx).filter(([n]) => re.test(n));
      assert.ok(rows.length >= want[g], `${g}: every sound measured (${rows.length})`);
      for (const [n, [db]] of rows) { assert.ok(db < ceiling, `${n} peaks below -1 dBFS (${f1(db)})`); assert.ok(db > floor, `${n} is audible (${f1(db)} dBFS)`); }
      const dbs = rows.map(([, [d]]) => d);
      console.log(`${g} (${rows.length}): ${f1(Math.min(...dbs))} to ${f1(Math.max(...dbs))} dBFS; ` + rows.map(([n, [d]]) => `${n} ${f1(d)}`).join(', '));
    }

    /* 2 the music's moods */
    const mood = await p.evaluate(async () => { const out = {}, towns = Object.keys(DQ.data.TOWN);
      for (const id of towns) for (const variant of ['day', 'night']) out[`${id} ${variant}`] = await DQ.musicPeak({ id, variant, bars: 4 });
      for (const variant of ['day', 'night']) out['title ' + variant] = await DQ.musicPeak({ id: 'title', variant, bars: 4 });
      for (const season of ['winter', 'spring', 'summer', 'autumn']) out['willowbrook ' + season] = await DQ.musicPeak({ id: 'willowbrook', season, bars: 4 });
      out['skyreach night winter'] = await DQ.musicPeak({ id: 'skyreach', variant: 'night', season: 'winter', bars: 4 });
      for (const layer of [0, 1, 2, 3]) out['boss layer ' + layer] = await DQ.musicPeak({ id: 'boss', layer, bars: 2 });
      out['boss cadence'] = await DQ.musicPeak({ id: 'boss', layer: 3, bars: 1, cadence: true });
      out.combat = await DQ.musicPeak({ id: 'combat', bars: 2 });
      return Object.fromEntries(Object.entries(out).map(([k, r]) => [k, r && r.dbfs])); });
    assert.ok(Object.keys(mood).length >= 8 * 2 + 2 + 4 + 1 + 4 + 2, 'every arrangement measured');
    for (const [k, db] of Object.entries(mood)) { assert.ok(db < ceiling, `${k} peaks below -1 dBFS (${f1(db)})`); assert.ok(db > floor, `${k} is audible (${f1(db)})`); }
    console.log('music (dBFS): ' + Object.entries(mood).map(([k, d]) => `${k} ${f1(d)}`).join(', '));

    /* 3 the worst case on the mixer */
    const stack = await p.evaluate(async () => {
      const sfx = ['milestone6', 'sale3', 'crit', 'poke_bell_church'];
      const alone = {}; for (const n of sfx) alone[n] = (await DQ.sfxPeak(n, { seconds: 5 })).dbfs;
      const fxOnly = await DQ.mixPeak({ sfx }), withBell = await DQ.mixPeak({ sfx, bell: { town: 'willowbrook', hour: 12 } });
      const withMusic = await DQ.mixPeak({ sfx, bell: { town: 'willowbrook', hour: 12 }, music: { id: 'boss', layer: 3, bars: 2 } });
      const music = await DQ.mixPeak({ music: { id: 'boss', layer: 3, bars: 2 } }), bell = await DQ.mixPeak({ bell: { town: 'willowbrook', hour: 12 } });
      return { alone, fxOnly: fxOnly.dbfs, withBell: withBell.dbfs, withMusic: withMusic.dbfs, music: music.dbfs, bell: bell.dbfs, sum: 20 * Math.log10(Object.values(alone).reduce((a, d) => a + Math.pow(10, d / 20), 0)) }; });
    console.log(`stack (dBFS): ${Object.entries(stack.alone).map(([n, d]) => `${n} ${f1(d)}`).join(', ')}; the hour bell alone ${f1(stack.bell)}, the boss theme alone ${f1(stack.music)}; ` +
      `the four effects at once ${f1(stack.fxOnly)} (their peaks summed ${f1(stack.sum)}), with the bell ${f1(stack.withBell)}, over the boss theme ${f1(stack.withMusic)}`);
    for (const k of ['fxOnly', 'withBell', 'withMusic']) assert.ok(stack[k] < ceiling, `the master bus stays below -1 dBFS (${k} ${f1(stack[k])}); a master limiter or lower weighted levels would be needed`);
    /* the sounds vary a little each time they play (their own seeded texture), so a part may peak a dB or two higher
       alone than in the stack; the stack is still the loudest moment of its parts, within 3 dB */
    assert.ok(stack.withMusic >= stack.music - 3 && stack.fxOnly >= Math.max(...Object.values(stack.alone)) - 3, 'it really is a stack of its parts');
    assert.deepEqual(errors, [], 'no page errors');
    console.log('PASS polish peaks');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
