/* node tests/combat-motion.cjs: the fight stage as a real exchange of blows (owner, 28 Nov 2026: "I want combat to feel
   immersive and like I'm watching a real fight between myself and these creatures"), and real sizes ("presume the main
   character is around 6 ft tall ... some of the small creatures should be barely up to his knee").
   js/combat_motion_rules.js (archetypes, the timings table, every pose: pure), js/real_size.js (sizes, stage scales:
   pure), js/combat_motion.js (drawing and wiring). docs/combat-motion.md.
   Node: every creature in the game has an archetype and a real size; every archetype has every state; poses are finite
         and the same for the same moment; the timings table is in seconds; the stage scale is a whole number that
         matches the real size; a blow's impact is planned for the moment its hit number shows; no Math.random.
   Browser (fixture: a new hero, all skills granted to level 40, 50 bread, Withy Green goblins):
   1  the arena, both fighters and their canvases are the same elements across same-page refreshes (UI.updateEncounter)
   2  the creature flinches on the frame its hit number appears, and the hero on the frame the creature's number appears
   3  Reduce effects: an attack is one still pose (not idle), a death shows the body down at once, nothing moves
   4  the engine's outcomes and its random numbers are identical with the stage animating and with it switched off
   5  the animation itself never calls Math.random */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { harness } = require('./engine-harness.cjs');

/* ---------------- Node ---------------- */
{
  const h = harness();
  for (const f of ['creatures_expanded', 'creature_roster', 'hunt_tiers_data', 'minibosses', 'towers', 'world_events', 'boss_checklist']) { try { h.load(f); } catch (e) { /* a module that needs the page: its creatures are checked in the browser part */ } }
  h.load('combat_motion_rules'); h.load('real_size');
  const Q = h.q, D = Q.data, CM = Q.COMBAT_MOTION, mons = Object.values(D.MON);
  assert.ok(mons.length >= 170, 'the full roster is loaded: ' + mons.length);
  /* every creature has an archetype, and every archetype has someone in it */
  const by = {}; for (const m of mons) { const a = CM.archetypeOf(m, D); assert.ok(CM.ARCH.includes(a.arch), m.id + ' has an archetype'); assert.ok(['normal', 'mini', 'boss'].includes(a.tier)); (by[a.arch] = by[a.arch] || []).push(m.id); }
  for (const a of CM.ARCH) assert.ok((by[a] || []).length, a + ' has creatures');
  assert.equal(CM.archetypeOf(D.MON.goblin, D).arch, 'biped'); assert.equal(CM.archetypeOf(D.MON.wolf, D).arch, 'beast'); assert.equal(CM.archetypeOf(D.MON.bat, D).arch, 'flier');
  assert.equal(CM.archetypeOf(D.MON.troll, D).arch, 'giant'); assert.equal(CM.archetypeOf(D.MON.wraith, D).arch, 'spirit'); assert.equal(CM.archetypeOf(D.MON.pyrrhax, D).tier, 'boss');
  /* a new creature nobody listed still gets one, from its name or its body */
  assert.equal(CM.archetypeOf({ id: 'x1', name: 'Cave spider' }, D).arch, 'swarm'); assert.equal(CM.archetypeOf({ id: 'x2', name: 'Bog ooze' }, D).arch, 'blob'); assert.equal(CM.archetypeOf({ id: 'x3', name: 'Zed', body: 'winged' }, D).arch, 'flier');
  /* every archetype has its full set of states: finite poses at every moment, a length, a still moment */
  for (const a of CM.ARCH) for (const tier of ['normal', 'mini', 'boss']) for (const st of CM.STATES) {
    const len = CM.stateLen(a, st, tier); assert.ok(st === 'dead' || len > 0, `${a} ${st} has a length`);
    for (const t of [0, .05, .2, .5, 1, 2]) { const p = CM.creaturePose(a, st, t, { tier, reach: 9, w: 2, hover: 6 }); for (const k of Object.keys(CM.ZERO)) assert.ok(Number.isFinite(p[k]), `${a} ${tier} ${st} ${k} at ${t}`); }
    assert.ok(Number.isFinite(CM.stillAt(a, st, tier)));
    assert.deepEqual(CM.creaturePose(a, st, .3, { tier, reach: 9 }), CM.creaturePose(a, st, .3, { tier, reach: 9 }), 'the same moment is the same pose');
  }
  /* the states look different from each other: an attack moves, a death lies still and ends away from standing */
  for (const a of CM.ARCH) { const idle = CM.creaturePose(a, 'idle', 0, { idleT: 0 }), tm = CM.timesOf(a), hit = CM.creaturePose(a, 'attack', tm.windup + tm.strike, { reach: 9 }), dead = CM.creaturePose(a, 'dead', 0, {});
    assert.ok(Math.abs(hit.x - idle.x) > 3, a + ': the blow reaches forward'); assert.notDeepEqual(dead, idle, a + ': dead is not standing');
    assert.ok(dead.rot || dead.kneel > .3 || dead.sy < .8 || dead.alpha < .1 || dead.dissolve > .9, a + ': the body is down'); }
  /* bosses are slower and heavier, their death longer */
  for (const a of CM.ARCH) { const n = CM.timesOf(a, 'normal'), b = CM.timesOf(a, 'boss'); assert.ok(b.windup > n.windup && b.death > n.death, a + ' boss heavier'); }
  /* the hero: every way of fighting has every state */
  for (const mv of ['slash', 'stab', 'crush', 'bow', 'staff']) for (const st of CM.HERO_STATES) for (const t of [0, .1, .3, .6, 1.4]) { const p = CM.heroPose(mv, st, t, {}); for (const k of ['hx', 'hy', 'a', 'nx', 'ny', 'x', 'lean', 'rot']) assert.ok(Number.isFinite(p[k]), `hero ${mv} ${st} ${k}`); }
  assert.equal(CM.heroMove('staff_normal', D), 'staff'); assert.equal(CM.heroMove('bow_normal', D), 'bow'); assert.equal(CM.heroMove(null, D), 'slash');
  /* the timings table is in seconds */
  for (const [a, t] of Object.entries(CM.T.arch)) for (const [k, v] of Object.entries(t)) assert.ok(v >= 0 && v < 4, `${a}.${k} = ${v} s`);
  for (const mv of ['slash', 'stab', 'crush', 'bow', 'staff']) assert.ok(CM.heroLen(mv) < 1.2 && CM.heroImpact(mv, 30) >= .39 && CM.heroImpact(mv, 30) < .7, mv + ' timings');
  /* impacts are planned for when the numbers show: the hero's at its own impact (the stage holds the number until then,
     never earlier than the engine's 0.39 s), the creature's at 0.9 - 0.18 + 0.39 s, as ui_pages.js shows it */
  const pHero = CM.plan('foe', 7, 'hit', 0, { move: 'slash' }), pFoe = CM.plan('you', 3, 'hit', 900, { maxHp: 40 }), pMiss = CM.plan('you', 0, 'miss', 900, {});
  assert.equal(pHero.who, 'hero'); assert.equal(pHero.impact, .39); assert.equal(pFoe.who, 'foe'); assert.equal(pFoe.impact, (900 - 180 + 390) / 1000); assert.equal(pFoe.react, 'flinch'); assert.equal(pMiss.react, 'dodge');
  assert.equal(CM.plan('you', 3, 'hit', 900, { shield: true }).react, 'block'); assert.equal(CM.plan('you', '12!', 'hit', 900, { maxHp: 40 }).react, 'stagger');
  /* sizes: every creature has one; the hero is six foot; small things at the knee, goblins at the chest, giants and bosses over the hero */
  for (const m of mons) { const s = Q.realSize('creature', m.id); assert.ok(s && s.h > .1 && s.h < 8 && s.cls, m.id + ' has a size'); }
  assert.equal(Q.realSize('hero').h, 1.83);
  const H = id => Q.realSize('creature', id).h;
  assert.ok(H('rat') <= .5 && H('rabbit') <= .5, 'a rat and a rabbit at the shin or knee'); assert.ok(H('goblin') > 1 && H('goblin') < 1.5, 'a goblin at the chest');
  assert.ok(H('wolf') > .7 && H('wolf') < 1.1, 'a wolf at the waist'); assert.ok(H('troll') > 2.5 && H('cloud_giant') > 3.5, 'trolls and giants well over the hero');
  for (const b of mons.filter(m => m.boss)) assert.ok(H(b.id) >= 1.9, b.id + ' towers');
  assert.ok(H('pyrrhax') > 5 && H('oldtusk') > 2.1, 'the Ember Wyrm dwarfs the hero and Old Tusk\'s mane stands over his head');
  /* the stage scale: a whole number, never under the floor, and the drawing stands about its real height beside the hero */
  for (const m of mons) for (const k of [3, 4, 5]) { const real = H(m.id), drawn = 26, s = Q.stageScale({ real, drawn, heroDrawn: 31, heroK: k });
    assert.ok(Number.isInteger(s) && s >= Q.REAL_SIZE.minScale(k), m.id + ' whole scale');
    const want = real * 31 * k / 1.83 / drawn; if (want >= Q.REAL_SIZE.minScale(k)) assert.ok(Math.abs(s - want) <= .5 + 1e-9, `${m.id} at ${k}x: ${s} for ${want.toFixed(2)}`); }
  assert.ok(Q.stageScale({ real: 5.6, drawn: 60, heroK: 5, maxPx: 400 }) * 60 <= 400, 'a huge boss is capped by the stage');
  /* no Math.random in the animation */
  for (const f of ['combat_motion.js', 'combat_motion_rules.js', 'real_size.js']) assert.ok(!/Math\.random/.test(fs.readFileSync(path.join(__dirname, '../js', f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')), f + ' never calls Math.random');
  console.log('combat-motion (node): ' + CM.ARCH.map(a => `${a} ${(by[a] || []).length}`).join(', '));
}

/* ---------------- Browser ---------------- */
const { chromium } = require('playwright');
const URL = process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/';
const fresh = async (b, init) => {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } }); const errors = []; p.on('pageerror', e => errors.push(e.message));
  if (init) await p.addInitScript(init);
  await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
  await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
  await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S; S.settings.notify = false; S.settings.storyScenes = false; S.settings.muted = true; S.tut.hidden = true; S.tut.prepareCombat = false; S.inv.bread = 50;
    for (const k of Object.keys(S.xp)) S.xp[k] = DQ.data.XPF[40]; DQ.fxDirty(); S.hp = DQ.maxHp(); S.town = 'willowbrook'; });
  return { p, errors };
};
const fight = async (p, mon = 'goblin') => { await p.evaluate(mon => { DQ.go('combat'); DQ.startAct('fight', mon, { quiet: true }); if (DQ.fight) { DQ.fight.tracking = 0; DQ.fight.hp = 1e6; } DQ.paused = true; DQ.ui.render(false); }, mon);
  await p.waitForFunction(() => document.querySelector('#av-foe .cm-foe.cm-ready') && document.querySelector('#av-you .cm-hero.cm-ready'), null, { timeout: 8000 }); await p.waitForTimeout(1300); };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  try {
    /* 1 the arena is kept */
    const { p, errors } = await fresh(b); await fight(p);
    const kept = await p.evaluate(async () => { const ids = () => [document.querySelector('.encounter-arena'), document.querySelector('#av-you'), document.querySelector('#av-you canvas.cm-px'), document.querySelector('#av-foe canvas.cm-px')];
      const a = ids(); for (let i = 0; i < 4; i++) { DQ.ui.updateEncounter(); await new Promise(r => setTimeout(r, 60)); } const c = ids(); return { same: a.every((e, i) => e && e === c[i]), arch: document.querySelector('#av-foe .cm-foe').dataset.arch, s: getComputedStyle(document.querySelector('#av-foe .cm-foe')).getPropertyValue('--cm-k') }; });
    assert.ok(kept.same, 'the arena and the fighters survive same-page refreshes'); assert.equal(kept.arch, 'biped');
    /* 2 impacts land with the hit numbers */
    /* the longest frame while it plays: both are shown on a frame, so on a busy machine one can trail the other by a long one (21 Dec 2026) */
    const once = () => p.evaluate(() => new Promise(res => { const M = DQ.combatMotion, out = {}; let last = performance.now(), run = true; out.frame = 0; const tick = () => { const n = performance.now(); out.frame = Math.max(out.frame, n - last); last = n; if (run) requestAnimationFrame(tick); }; requestAnimationFrame(tick); const seen = side => new Promise(r => { const box = document.getElementById(side === 'foe' ? 'sp-foe' : 'sp-you'), ob = new MutationObserver(() => { if (box.querySelector('.splat')) { ob.disconnect(); r(performance.now()); } }); ob.observe(box, { childList: true }); });
      /* when the stage started the state (its own log, stamped as it happens: a poll would be late on a busy machine) */
      const state = (role, st) => new Promise(r => { const t0 = performance.now(), iv = setInterval(() => { const e = M.log.find(x => x.who === role && x.state === st && x.at >= t0 - 1); if (e) { clearInterval(iv); r(e.at); } else if (performance.now() - t0 > 3000) { clearInterval(iv); r(null); } }, 10); });
      const t0 = performance.now(); const a = seen('foe'), b2 = state('foe', 'flinch'); DQ.splat('foe', 2, 'hit', 0);
      Promise.all([a, b2]).then(([n, f]) => { out.foe = { number: n - t0, flinch: f && f - t0 };
        const t1 = performance.now(), c = seen('you'), d = state('hero', 'flinch'); DQ.splat('you', 2, 'hit', 900);
        Promise.all([c, d]).then(([n2, f2]) => { out.hero = { number: n2 - t1, flinch: f2 && f2 - t1 }; run = false; res(out); }); }); }));
    /* a sample taken while the machine stopped drawing says nothing about the game: taken again, twice at most (26 Dec 2026) */
    let sync; for (let i = 0; i < 3; i++) { sync = await once(); if (sync.frame < 80) break; console.log(`the machine stopped drawing for ${Math.round(sync.frame)} ms, sampled again`); await p.waitForTimeout(1200); }
    const within = 50 + Math.min(100, Math.max(0, sync.frame - 17));
    assert.ok(sync.foe.flinch !== null && Math.abs(sync.foe.number - sync.foe.flinch) < within, 'the creature flinches as its hit number shows ' + JSON.stringify(sync));
    assert.ok(sync.hero.flinch !== null && Math.abs(sync.hero.number - sync.hero.flinch) < within, 'the hero flinches as the creature\'s number shows ' + JSON.stringify(sync));
    assert.ok(sync.foe.number >= 370, 'never before the blow lands');
    /* 5 no Math.random while it all plays (a swing, a bite, an arrow, a death) */
    await p.waitForTimeout(900);
    /* the page's music and ambience roll their own texture: only calls made from the stage's own code count (its lines in
       the packaged page) */
    const html = (await (await fetch(URL)).text()).split('\n'), names = [...require('node:fs').readFileSync(require('node:path').join(__dirname, '..', 'index.html'), 'utf8').matchAll(/<script src="([^":]+)"><\/script>/g)].map(m => m[1]);
    const OWN = ['js/combat_motion.js', 'js/combat_motion_rules.js', 'js/real_size.js'], opens = html.flatMap((l, i) => (l.trim() === '<script>' ? [i] : [])); /* the package holds the scripts in index.html's order, without their comments (22 Dec 2026) */
    const mine = opens.length < names.length ? [] : OWN.map(f => { const a = opens[names.indexOf(f)]; let z = a; while (z < html.length && !html[z].includes('</script>')) z++; return [a + 1, z + 1]; });
    assert.ok(OWN.every(f => names.includes(f)) && (mine.length === 3 || html.some(l => l.includes('js/combat_motion.js'))), 'the stage code is in the page');
    const draws = await p.evaluate(mine => new Promise(res => { const R = Math.random; let n = 0; Math.random = () => { const st = new Error().stack, lines = [...st.matchAll(/:(\d+):\d+\)?$/gm)].map(m => +m[1]); if (mine.length ? lines.some(l => mine.some(([a, z]) => l >= a && l <= z)) : /js\/(combat_motion|combat_motion_rules|real_size)\.js/.test(st)) n++; return R(); };
      DQ.splat('foe', 3, 'hit', 0); DQ.splat('you', 2, 'miss', 900); DQ.emit('bossTell', DQ.data.MON.goblin, true);
      setTimeout(() => { DQ.splat('you', 1, 'hit', 900); DQ.emit('slain'); }, 1500);
      setTimeout(() => { Math.random = R; res({ n, frames: DQ.combatMotion.stats.frames, draws: DQ.combatMotion.stats.draws, log: DQ.combatMotion.log.slice(-8).map(e => e.who + ':' + (e.state || e.event)) }); }, 3600); }), mine);
    assert.equal(draws.n, 0, 'the animation never draws from Math.random ' + JSON.stringify(draws)); assert.ok(draws.log.some(x => x === 'foe:death'), 'the death played ' + draws.log);
    /* 3 calm: still poses */
    await p.evaluate(() => { DQ.fight.hp = 1e6; DQ.S.settings.reduceFx = true; DQ.ui.render(false); }); await p.waitForTimeout(700);
    const still = await p.evaluate(() => new Promise(res => { const M = DQ.combatMotion, keys = new Set(), roots = new Set(); const idle = M.poseNow('hero').key;
      DQ.splat('foe', 3, 'hit', 0); const t0 = performance.now(), iv = setInterval(() => { const P = M.poseNow('hero'); if (P.state === 'attack' && P.key) { keys.add(P.key); roots.add(document.querySelector('#av-you .cm-root').style.translate); }
        if (performance.now() - t0 > 700) { clearInterval(iv); DQ.emit('slain'); setTimeout(() => res({ keys: [...keys], roots: [...roots], idle, foe: M.poseNow('foe'), state: M.state('foe') }), 700); } }, 8); }));
    assert.equal(still.keys.length, 1, 'calm: the attack is one still pose ' + JSON.stringify(still.keys)); assert.notEqual(still.keys[0], still.idle, 'and it is not the idle pose');
    assert.equal(still.roots.length, 1, 'calm: nothing slides');
    assert.ok(['death', 'dead'].includes(still.state) && (still.foe.rot >= 80 || still.foe.kneel > .3), 'calm: the creature is down at once ' + JSON.stringify(still.foe));
    /* the one new sound (a body landing) peaks below -1 dBFS and is audible */
    const fall = await p.evaluate(() => DQ.sfxPeak('fall', { seconds: 2 }));
    assert.ok(fall && fall.dbfs < -1 && fall.dbfs > -40, 'the fall sound peaks below -1 dBFS ' + JSON.stringify(fall));
    assert.deepEqual(errors, []); await p.close();

    /* 4 the engine is untouched: the same seeded fight, animated and switched off */
    /* the engine's own rolls come from a seeded generator, swapped in only while the engine runs (the page's music and
       ambience roll their own texture on their own clocks); anything the stage did inside the engine's call would show */
    const seeded = `(() => { let s = 12345; window.__engineRandom = () => { s = (s * 16807) % 2147483647; window.__draws = (window.__draws || 0) + 1; return (s - 1) / 2147483646; }; })();`;
    const run = async animate => { const { p, errors } = await fresh(b, seeded);
      await p.evaluate(animate => { DQ.combatMotion.enabled = animate; window.__draws = 0; }, animate);
      await p.evaluate(() => { DQ.go('combat'); const R = Math.random; Math.random = window.__engineRandom; try { DQ.startAct('fight', 'goblin', { quiet: true }); } finally { Math.random = R; } if (DQ.fight) DQ.fight.tracking = 0; DQ.paused = true; DQ.ui.render(false); window.__draws = 0; });
      for (let i = 0; i < 40; i++) { await p.evaluate(() => { if (!DQ.act) return; const R = Math.random; Math.random = window.__engineRandom; try { DQ.advanceTime(400, 400, DQ.act.progress || 0); } finally { Math.random = R; } }); await p.waitForTimeout(40); }
      const r = await p.evaluate(() => { const S = DQ.S; return { xp: S.xp, inv: S.inv, hp: S.hp, kills: S.stats.kill, fight: DQ.fight && { id: DQ.fight.id, hp: DQ.fight.hp, round: DQ.fight.round }, draws: window.__draws, plans: DQ.combatMotion.stats.plans }; });
      assert.deepEqual(errors, []); await p.close(); return r; };
    const on = await run(true), off = await run(false);
    assert.ok(on.plans > 0 && off.plans === 0, 'one run animated, the other not ' + on.plans + '/' + off.plans);
    delete on.plans; delete off.plans;
    assert.deepEqual(on, off, 'outcomes and random draws are identical with and without the animation ' + JSON.stringify({ on: { ...on, xp: 0, inv: 0 }, off: { ...off, xp: 0, inv: 0 } }));
    assert.ok(on.kills > 0 || on.draws > 10, 'the fight really ran');
    console.log(`combat-motion: arena kept, impacts with the numbers (${Math.round(sync.foe.number)} ms / ${Math.round(sync.hero.number)} ms), calm still poses, no Math.random, outcomes identical (${on.kills} kills, ${on.draws} draws): ok`);
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
