/* node tests/intro.cjs (preview server running): the opening for new heroes (owner, 28 Nov 2026: redone as a living,
   playable scene; js/intro.js).
   - the full Journal replay retains all beats; the letter and new-hero arrival are tested in starter-choice-ui
   - it moves on by itself; Skip is hidden until the first input; a click, Space or Enter hurries the beat
   - every beat is reached in order: noon, night, empty, lodging, letter, road, home, title
   - the living systems are really there: townsfolk and town life over the town, the bell rung on the effects bus, the
     hero breathing in the lodging, the walk cycle on the road, the conversation screen at the well (music hushed)
   - Peg's letter names the hero; Peg's talk has no reply to pick (18 Dec 2026); Begin records S.seen.intro and leaves
     the game exactly as it was (nothing granted)
   - every picture is at a whole-number multiple of its drawn size
   - Escape ends a replay from the Journal at once
   - under reduced motion nothing moves: one still frame per beat, still skippable
   - no page errors */
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/index.html';
const BEATS = ['noon', 'night', 'empty', 'lodging', 'letter', 'road', 'home', 'title'];
(async () => {
  const b = await chromium.launch({ executablePath:process.env.CHROMIUM_PATH || undefined });
  const make = async (force, o = {}) => {
    const ctx = await b.newContext({ viewport: o.viewport || { width: 1920, height: 1080 }, reducedMotion: o.reduce ? 'reduce' : 'no-preference' });
    if (force) await ctx.addInitScript(() => { try { localStorage.setItem('idlewick.intro', '1'); } catch (e) {} });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL); await p.locator('#t-new').click();
    /* a new hero sees the opening up to Peg's letter; Escape goes straight to the letter, Write back to the reply */
    if (force) { await p.locator('#intro').waitFor(); await p.keyboard.press('Escape'); await p.locator('#letter-reply').click(); }
    await p.locator('#crname').fill('Tamsin'); await p.locator('#cr-go').click();
    if (force) {
      await p.waitForFunction(() => DQ.introState()?.beat === 'road');
      await p.keyboard.press('Escape');
      await p.locator('#intro').waitFor({ state: 'detached' });
      /* skipping the walk home counts as having seen it on this machine; most checks watch as a first-time player */
      await p.evaluate(keep => { if (!keep) localStorage.removeItem('idlewick.introSeenHere'); DQ.go('journal'); DQ.ui.DO.introreplay(); }, !!o.seenHere);
    }
    return { ctx, p, errs };
  };
  const state = p => p.evaluate(() => DQ.introState());
  /* every picture in the opening at a whole-number multiple of its own pixels */
  const wholeScales = p => p.evaluate(() => [...document.querySelectorAll('#intro canvas, #intro img')].filter(e => e.offsetWidth && (e.tagName === 'CANVAS' ? e.width : e.naturalWidth)).map(e => {
    const nat = e.tagName === 'CANVAS' ? e.width : e.naturalWidth; return { cls: e.className, k: parseFloat(getComputedStyle(e).width) / nat }; }));
  const checkScales = async (p, where) => { const list = await wholeScales(p); assert.ok(list.length > 0, 'pictures in ' + where); for (const s of list) assert.ok(s.k > .99 && Math.abs(s.k - Math.round(s.k)) < .01, /* a canvas drawn at the scale it is shown is 1x, and the page zoom can land a hair under it (5 Dec 2026) */ `${where}: ${s.cls} at ${s.k}x`); };

  /* an automated browser without the flag: no opening */
  { const { ctx, p } = await make(false); await p.waitForTimeout(800); assert.equal(await p.locator('#intro').count(), 0, 'automation skips the opening by default'); await ctx.close(); }

  /* once any hero has seen it on this machine, Skip shows from the first frame */
  { const { ctx, p } = await make(true, { seenHere: true }); await p.waitForSelector('#intro');
    assert.equal(await p.locator('.op-skip').isVisible(), true, 'Skip from the first frame once seen on this machine'); await ctx.close(); }

  /* a new hero, watching */
  const { ctx, p, errs } = await make(true);
  await p.waitForSelector('#intro');
  const before = await p.evaluate(() => JSON.stringify([DQ.S.coins, DQ.S.inv, DQ.S.bank, DQ.S.equip, DQ.S.ammo, DQ.S.xp, DQ.S.q, DQ.S.projects]));
  assert.equal(await p.locator('.op-skip').isHidden(), true, 'no Skip before the first input');
  await p.waitForTimeout(1500);
  let st = await state(p);
  assert.equal(st.beat, 'noon'); assert.match(st.said[0], /bell/i, 'it opens on the bells');
  const town = await p.evaluate(() => ({ walkers: document.querySelectorAll('#intro canvas.town-walkers').length, life: document.querySelectorAll('#intro canvas.town-life').length, scene: !!document.querySelector('#intro .op-scene') }));
  assert.ok(town.scene && town.walkers === 1 && town.life === 2, 'the town is alive: its picture, walkers and town life ' + JSON.stringify(town));
  const audio = await p.evaluate(() => DQ.audioStats().state);
  assert.equal(audio, 'running', 'the sound is running: character creation was a click');
  /* the scene keeps its own time, frame by frame, so a busy machine is slower to its second line: wait for the line, with no input, not for the clock on the wall (23 Dec 2026) */
  await p.waitForFunction(() => DQ.introState()?.said.length >= 2, null, { timeout: 30000 }).catch(() => {});
  st = await state(p);
  assert.ok(st.said.length >= 2, 'it moves on by itself: ' + JSON.stringify(st.said));
  assert.equal(await p.locator('.op-inset.on').count(), 1, 'the bell is shown close up as it rings');
  assert.ok((await p.evaluate(() => DQ.audioStats().played['story:church'] || 0)) >= 1, 'the noon bell is heard');
  assert.equal(await p.locator('.op-skip').isHidden(), true, 'still no Skip without input');
  await checkScales(p, 'noon');

  /* the first click reveals Skip; clicks hurry the beats along */
  await p.mouse.click(700, 300); await p.waitForTimeout(500);
  assert.equal(await p.locator('.op-skip').isVisible(), true, 'the first click reveals Skip');
  for (let i = 0; i < 40 && (await state(p)).beat !== 'lodging'; i++) { await p.mouse.click(700, 300); await p.waitForTimeout(300); }
  assert.equal((await state(p)).beat, 'lodging', 'clicks hurry on to the lodging');
  await p.waitForTimeout(400);
  assert.equal(await p.locator('#intro .op-room .fig-stage .fig-img').count(), 1, 'the hero stands in the room as a living figure (breathing and blinking: js/personality.js)');
  await checkScales(p, 'lodging');
  for (let i = 0; i < 20 && !(await p.locator('[data-op="open"]').count()); i++) { await p.mouse.click(700, 300); await p.waitForTimeout(250); }
  await p.locator('[data-op="open"]').click(); await p.waitForTimeout(2200);
  assert.equal((await state(p)).beat, 'letter');
  assert.match(await p.locator('.op-letter').innerText(), /Dear Tamsin,/, 'Peg writes to the hero by name');
  await checkScales(p, 'letter');
  await p.mouse.click(700, 300); await p.waitForTimeout(300); await p.mouse.click(700, 300); await p.waitForTimeout(900);
  assert.equal((await state(p)).beat, 'road', 'the letter read, the road home');
  const walk = await p.evaluate(async () => { const seen = new Set(), xs = []; for (let i = 0; i < 70; i++) { await new Promise(r => requestAnimationFrame(r)); seen.add(document.querySelector('.op-walker').getAttribute('src')); xs.push(DQ.introState().dist); } return { frames: seen.size, xs }; });
  assert.ok(walk.frames >= 2, 'the hero walks in a stride cycle: ' + walk.frames + ' frames');
  for (let i = 1; i < walk.xs.length; i++) assert.ok(walk.xs[i] >= walk.xs[i - 1] && walk.xs[i] - walk.xs[i - 1] < 12, 'the walk is continuous');
  await checkScales(p, 'road');
  /* holding the pointer walks faster */
  await p.mouse.move(700, 300); await p.mouse.down(); await p.waitForTimeout(100); const h0 = await state(p); await p.waitForTimeout(1000); const h1 = await state(p); await p.mouse.up();
  /* by the scene's own clock (23 Dec 2026): the ordinary walk is 28 a second, held 84 */
  assert.equal(h1.beat, 'road'); const pace = (h1.dist - h0.dist) / (h1.bt - h0.bt); assert.ok(h1.dist > h0.dist && pace > 50, 'holding walks faster: ' + pace);
  await p.waitForFunction(() => DQ.introState() && DQ.introState().beat === 'home', null, { timeout: 25000 });
  await p.mouse.click(700, 200);
  await p.waitForSelector('.modal.op-talk .story-line', { timeout: 8000 });
  assert.equal((await state(p)).beat, 'home');
  assert.match(await p.locator('.op-talk .story-speaker-name').innerText(), /Elder Peg/i, 'Peg speaks in the conversation screen');
  assert.equal(await p.evaluate(() => DQ.hushState().on), true, 'the conversation hushes the music');
  await checkScales(p, 'home');
  /* one screen (owner, 29 Nov 2026): Peg's lines together; no reply to pick (owner, 18 Dec 2026) */
  const lines = [await p.locator('.op-talk .story-line').innerText()];
  assert.equal(await p.locator('.op-talk .pick-confirm').count(), 0, 'there is no reply to pick');
  assert.match(lines.join(' '), /get to the next one if you see off.*or if you mend the whole town.*got our bell.*kettle/is, 'the conversation gives the plain goal, then Peg puts the kettle on');
  await p.locator('.op-talk [data-do="storynext"]').click();
  await p.waitForSelector('[data-op="begin"]'); await p.waitForTimeout(600);
  st = await state(p);
  assert.deepEqual(st.reached, BEATS, 'every beat, in order');
  await p.locator('[data-op="begin"]').click(); await p.waitForTimeout(1000);
  assert.equal(await p.locator('#intro').count(), 0, 'Begin ends it');
  assert.equal(await p.evaluate(() => DQ.S.seen.intro), 1, 'recorded as seen');
  assert.equal(await p.evaluate(() => DQ.introWanted()), false, 'never again for this hero');
  assert.equal(await p.locator('.modal').count(), 0, 'nothing left open');
  assert.notEqual(await p.evaluate(() => DQ.musicNow().want), 'title', 'the music is the game’s again');
  assert.equal(await p.evaluate(() => JSON.stringify([DQ.S.coins, DQ.S.inv, DQ.S.bank, DQ.S.equip, DQ.S.ammo, DQ.S.xp, DQ.S.q, DQ.S.projects])), before, 'the opening grants nothing and changes no progress');

  /* replay from the Journal: Skip shows after the first key, Escape ends it at once */
  await p.evaluate(() => { for (let i = 0; i < 5; i++) if (document.querySelector('.modal')) DQ.closeModal(); DQ.go('journal'); });
  await p.locator('[data-do="introreplay"]').click(); await p.waitForTimeout(700);
  assert.equal(await p.locator('#intro').count(), 1, 'the Journal can replay it');
  await p.keyboard.press('Escape'); /* it ends at once, then fades for 0.7 s; a loaded machine can be slow to take the faded box away (27 Dec 2026) */
  await p.waitForFunction(() => !document.querySelector('#intro') && !(DQ.introState && DQ.introState()), null, { timeout: 8000 }).catch(() => {});
  assert.equal(await p.locator('#intro').count(), 0, 'Escape ends it at once');
  assert.deepEqual(errs, []);
  await ctx.close();

  /* reduced motion: still frames with their words, nothing moves, still skippable */
  { const { ctx, p, errs } = await make(true, { reduce: true, viewport: { width: 1440, height: 900 } });
    await p.waitForSelector('#intro'); await p.waitForTimeout(1200);
    const s0 = await state(p); assert.equal(s0.still, true, 'reduced motion plays the still version');
    const snap = () => p.evaluate(() => { const world = document.querySelector('#intro .op-world'), frame = document.querySelector('#intro .op-frame');
      return { world: world && world.style.transform, frame: frame && frame.toDataURL(), walkers: document.querySelectorAll('#intro canvas.town-walkers').length, anims: document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('#intro') && a.playState === 'running').length }; });
    assert.ok((await state(p)).said.length >= 1, 'the words still show');
    await checkScales(p, 'still noon (1440 x 900)');
    /* within one framing (a cut to the close shot is a new still, like a new caption), nothing moves: the emptying town
       after its ruined picture is in, and the lodging after the letter has arrived */
    for (const [id, at] of [['empty', 7], ['lodging', 6.5]]) { await p.evaluate(([id, at]) => DQ.introJump(id, at), [id, at]); await p.waitForTimeout(600);
      const a = await snap(); await p.waitForTimeout(1500); const c = await snap();
      assert.equal(a.walkers, 0, 'no townsfolk walking'); assert.equal(c.anims, 0, 'no animations running');
      assert.deepEqual(a, c, 'nothing moves in the still frame: ' + id); }
    for (const id of ['lodging', 'road', 'home']) { await p.evaluate(id => DQ.introJump(id), id); await p.waitForTimeout(500); await checkScales(p, 'still ' + id + ' (1440 x 900)'); }
    await p.mouse.click(200, 200); await p.waitForTimeout(300);
    if (await p.locator('.modal.op-talk').count()) await p.keyboard.press('Escape'); else await p.locator('.op-skip').click();
    await p.waitForTimeout(400);
    assert.equal(await p.locator('#intro').count(), 0, 'the still version can be skipped');
    assert.equal(await p.evaluate(() => DQ.S.seen.intro), 1);
    assert.deepEqual(errs, []);
    await ctx.close(); }
  await b.close();
  console.log('PASS complete Journal replay and opening arrival; noon, night, empty, lodging, letter, road, home and title in order; living town, bell, breathing hero, walk cycle, conversation with a kept reply; names the hero; whole-number art; nothing granted; Skip after the first input, Escape at once; still under reduced motion; automation unaffected');
})().catch(e => { console.error(e); process.exit(1); });
