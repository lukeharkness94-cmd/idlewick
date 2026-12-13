/* node tests/polish-frame.cjs: what the polish pass costs a frame (polish stage 8, "proof"; docs/polish-pass.md "Every
   screen, every frame"; AGENTS.md Motion: one clock, DQ.frame, and per-frame work never searches the whole page).
   Needs the preview server. Headless Chromium, software raster, 1920 x 1080, a new hero with granted levels, coins and
   gear (as below). Each screen is measured twice, in its own page:
     ON:  every polish stage live (the automated-browser opt-ins mood, transitions);
     OFF: the same page with the opt-ins off and every polish DQ.frame subscriber skipped (the rest of the game, its
          town life, walkers, hearth, work scenes and fight stage, runs exactly as in ON).
   Screens: Home (the town scene and the hearth), a work scene (Woodcutting), a fight, a boss fight, the map, the shop,
   quests and the field guide. For each, over 3 s after 1.5 s to settle:
   - polish's own work a frame: every DQ.frame subscriber is timed (performance.now around it) and attributed to the
     file that subscribed it; p50, p95 and max of the polish files' sum per frame;
   - the whole frame clock's work a frame (every subscriber, polish or not);
   - the main thread's time a frame: CDP Performance.getMetrics TaskDuration over the window divided by the frames run
     (counted by a test rAF), ON against OFF;
   - whole-page searches from inside a frame subscriber (querySelector/All, getElementsBy* on document, <html> or
     <body>), per file and per frame.
   Asserts, generously so a busy machine does not fail it: polish's own work stays under 4 ms a frame at p95 on every
   screen; no polish subscriber searches the whole page on every frame (fewer than 0.2 such searches a frame); and every
   other subscriber's searches are reported. Prints the table recorded in docs/polish-pass.md. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
/* the page with its scripts as separate files (index.html, the source of Play Idlewick.html), so stacks name the file */
const URL = new globalThis.URL('index.html', process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/').href;
const POLISH_FILES = ['weight', 'pokes', 'travel', 'life', 'mood', 'remember'];
const BUDGET = 4, SEARCH_MAX = .2, SETTLE = 1500, WINDOW = 3000;

function instrument(cfg) {
  try { for (const k of cfg.opt) localStorage.setItem('idlewick.' + k, '1'); } catch (e) {}
  const POL = new RegExp('/js/(' + cfg.polish.join('|') + ')\\.js'), M = window.__frame = { on: false, frames: [], cur: null, now: -1, inSub: null, skipPolish: cfg.skip, subs: {} };
  const fileOf = () => { const s = (new Error().stack || '').split('\n').slice(2); const f = s.find(l => /\/js\//.test(l) && !/\/js\/util\.js/.test(l)); const m = f && f.match(/\/js\/([^/:]+)\.js/); return m ? m[1] : '?'; };
  const flush = () => { if (M.cur && M.on) M.frames.push(M.cur); M.cur = null; };
  const wrap = fn => { const file = fileOf(), polish = POL.test('/js/' + file + '.js'); M.subs[file] = (M.subs[file] || 0) + 1;
    const w = (dt, now) => {
      if (now !== M.now) { flush(); M.now = now; M.cur = { polish: 0, all: 0, by: {}, q: {} }; }
      if (polish && M.skipPolish) return true;
      const t = performance.now(); M.inSub = file; let r; try { r = fn(dt, now); } finally { M.inSub = null; }
      const ms = performance.now() - t, c = M.cur; c.all += ms; if (polish) c.polish += ms; c.by[file] = (c.by[file] || 0) + ms; return r; };
    w.__file = file; return w; };
  /* whole-page searches made from inside a frame subscriber */
  const roots = () => [document, document.documentElement, document.body];
  for (const [proto, names] of [[Document.prototype, ['querySelector', 'querySelectorAll', 'getElementsByClassName', 'getElementsByTagName']], [Element.prototype, ['querySelector', 'querySelectorAll', 'getElementsByClassName', 'getElementsByTagName']]])
    for (const n of names) { const f = proto[n]; proto[n] = function (...a) { if (M.inSub && M.cur && roots().includes(this)) { const k = M.inSub + ' ' + n + '(' + String(a[0]).slice(0, 60) + ')'; M.cur.q[k] = (M.cur.q[k] || 0) + 1; } return f.apply(this, a); }; }
  let dq; Object.defineProperty(window, 'DQ', { configurable: true, get: () => dq, set(v) { dq = v; let fr;
    Object.defineProperty(v, 'frame', { configurable: true, enumerable: true, get: () => fr, set(F) { const add = F.add.bind(F), remove = F.remove.bind(F), has = F.has, map = new WeakMap();
      F.add = fn => { if (typeof fn !== 'function') return add(fn); const w = map.get(fn) || wrap(fn); map.set(fn, w); return add(w); };
      F.remove = fn => remove(map.get(fn) || fn); F.has = fn => has(map.get(fn) || fn); fr = F; } }); } });
  /* frames actually painted, counted by the test's own rAF */
  let painted = 0; const tick = () => { painted++; requestAnimationFrame(tick); }; requestAnimationFrame(tick); M.painted = () => painted;
}

const pct = (a, q) => { if (!a.length) return 0; const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(q * (s.length - 1) + .5))]; };
const f2 = x => x.toFixed(2);

const SCREENS = {
  /* Home is the hearth (13 Dec 2026: Step outside goes to Town projects, whose town scene is measured here) */
  'Home (hearth)': () => { DQ.go('overview'); DQ.ui.render(true); },
  'Town projects': () => { DQ.go('projects'); DQ.ui.render(true); },
  'work scene': () => { DQ.go('woodcutting'); DQ.startAct('wood', DQ.data.NODES.wood[0].id); DQ.ui.render(true); },
  fight: () => { DQ.go('combat'); DQ.startAct('fight', 'goblin'); DQ.ui.render(true); },
  'boss fight': () => { DQ.go('combat'); DQ.startAct('fight', 'grubnash'); if (DQ.fight) DQ.fight.hp = 1e6; DQ.ui.render(true); },
  map: () => { DQ.go('map'); DQ.ui.render(true); },
  shop: () => { DQ.go('shop'); DQ.ui.render(true); },
  quests: () => { DQ.go('quests'); DQ.ui.render(true); },
  'field guide': () => { DQ.go('bestiary'); DQ.ui.render(true); const e = document.querySelectorAll('#view [data-do="guidepick"]')[0]; if (e) e.click(); }
};

async function measure(b, name, on) {
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } });
  /* the living hearth in both (automated browsers hold it still otherwise, 13 Dec 2026), as before */
  await ctx.addInitScript(instrument, { opt: on ? ['mood', 'transitions', 'hearth'] : ['hearth'], polish: POLISH_FILES, skip: !on });
  const p = await ctx.newPage(), errors = []; p.on('pageerror', e => errors.push(e.stack || e.message));
  const cdp = await ctx.newCDPSession(p); await cdp.send('Performance.enable');
  await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
  await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
  await p.evaluate(() => { for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S, D = DQ.data;
    Object.assign(S.settings, { storyScenes: false, notify: false }); S.tut.hidden = true; S.tut.prepareCombat = false;
    for (const sk of D.SKILLS) S.unlocked[sk.id] = true; for (const k of ['defence', 'health']) S.xp[k] = D.XPF[60]; S.xp.woodcutting = D.XPF[20];
    S.coins = 50000; DQ.give('trout', 80); S.hp = DQ.maxHp(); S.towns.mossbarrow = { visited: true, boss: false }; DQ.fxDirty && DQ.fxDirty(); });
  await p.evaluate(SCREENS[name]); await p.waitForTimeout(SETTLE);
  const m0 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
  const f0 = await p.evaluate(() => { window.__frame.frames = []; window.__frame.on = true; return window.__frame.painted(); });
  await p.waitForTimeout(WINDOW);
  const r = await p.evaluate(() => { const M = window.__frame; M.on = false; return { frames: M.frames, painted: M.painted(), subs: M.subs, view: DQ.ui.view, life: DQ.life ? DQ.life.stats.frames : 0 }; });
  const m1 = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
  await ctx.close();
  const painted = r.painted - f0, task = (m1.TaskDuration - m0.TaskDuration) * 1000, script = (m1.ScriptDuration - m0.ScriptDuration) * 1000;
  const q = {}; for (const fr of r.frames) for (const [k, n] of Object.entries(fr.q)) q[k] = (q[k] || 0) + n;
  return { name, on, errors, painted, fps: painted / (WINDOW / 1000), taskPerFrame: task / Math.max(1, painted), scriptPerFrame: script / Math.max(1, painted),
    polish: r.frames.map(f => f.polish), all: r.frames.map(f => f.all), clockFrames: r.frames.length, searches: Object.fromEntries(Object.entries(q).map(([k, n]) => [k, n / Math.max(1, r.frames.length)])),
    by: r.frames.reduce((o, f) => { for (const [k, v] of Object.entries(f.by)) o[k] = (o[k] || 0) + v / r.frames.length; return o; }, {}) };
}

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
  const rows = [];
  try {
    for (const name of Object.keys(SCREENS)) {
      const on = await measure(b, name, true), off = await measure(b, name, false);
      for (const x of [on, off]) assert.deepEqual(x.errors, [], `${name} (${x.on ? 'on' : 'off'}): no page errors`);
      assert.equal(off.polish.reduce((a, v) => a + v, 0), 0, `${name}: OFF skipped every polish subscriber`);
      rows.push({ name, on, off });
      const p95 = pct(on.polish, .95);
      assert.ok(p95 < BUDGET, `${name}: polish's own work under ${BUDGET} ms a frame at p95 (${f2(p95)})`);
      for (const [k, n] of Object.entries(on.searches)) if (POLISH_FILES.some(f => k.startsWith(f + ' '))) assert.ok(n < SEARCH_MAX, `${name}: polish searches the whole page on most frames: ${k} ${f2(n)} a frame`);
    }
    console.log('screen | polish own ms/frame p50 / p95 / max | frame clock ms/frame p95 on / off | main thread ms/frame on / off | fps on / off | whole-page searches a frame (on)');
    for (const { name, on, off } of rows) {
      const s = Object.entries(on.searches).filter(([, n]) => n >= .01).map(([k, n]) => `${k} ${f2(n)}`).join('; ') || 'none';
      console.log(`${name} | ${f2(pct(on.polish, .5))} / ${f2(pct(on.polish, .95))} / ${f2(Math.max(0, ...on.polish))} | ${f2(pct(on.all, .95))} / ${f2(pct(off.all, .95))} | ${f2(on.taskPerFrame)} / ${f2(off.taskPerFrame)} | ${on.fps.toFixed(0)} / ${off.fps.toFixed(0)} | ${s}`);
      console.log('   polish by file (mean ms a clock frame): ' + Object.entries(on.by).filter(([k]) => POLISH_FILES.includes(k)).map(([k, v]) => `${k} ${f2(v)}`).join(', '));
    }
    console.log('PASS polish frame');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
