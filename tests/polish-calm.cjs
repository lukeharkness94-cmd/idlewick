/* node tests/polish-calm.cjs: under Reduce effects and under prefers-reduced-motion no polish moves (polish stage 8,
   "proof"; docs/polish-pass.md "Respect the player": Reduced Motion turns movement off and leaves complete still
   pictures). Needs the preview server.
   Fixture: a new hero with every polish stage forced on (localStorage['idlewick.time' | 'mood' | 'hearth' |
   'transitions' | 'reveals'] = '1'), every skill open, Woodcutting at 99 (a maxed bar on Skill levels), coins, gear,
   food and a letter. Two sweeps, each in its own page at 1920 x 1080:
     calm:    Settings -> Reduce effects on (html.calm);
     reduced: Reduce effects off, the browser's prefers-reduced-motion: reduce.
   Each opens every page of every hub (js/shell.js HUBS), and on each page sets off the polish moments that can happen
   there (a milestone level, a find, a sale, an equip and an unequip, a deposit and a withdrawal, a new day's title, a
   first arrival's title, every poke in view), then the pop-ups (a plain pop-up, a letter, the title moments over a
   pop-up), and checks after they would have played:
   1  no polish animation is running: document.getAnimations() holds nothing made by a polish file (Element.animate is
      watched and each animation tagged with the file that made it) and no CSS animation of a polish class (lw-glint,
      lw-take, lw-shimmer, lwm-sweep, or any running animation inside a polish element: .lw-moment, .lw-coin,
      .lw-find-light, .lw-travel, .lw-keeper, .lw-maplife, .lw-poke-*, .lw-spark);
   2  no DQ.frame subscriber from a polish file keeps the clock running: each lets go within 8 s (the clock's
      subscribers are tagged by the file that added them);
   3  the moments still answered (a title stands still and complete, sounds were asked for), so the sweep is not
      trivially quiet. */
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
/* the page with its scripts as separate files (index.html, the source of Play Idlewick.html), so stacks name the file */
const URL = new globalThis.URL('index.html', process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/').href;
const POLISH_FILES = ['weight', 'title_moment', 'pokes', 'travel', 'life', 'time', 'mood', 'remember'];
const POLISH_KEYFRAMES = ['lw-glint', 'lw-take', 'lw-shimmer', 'lwm-sweep'];
const POLISH_EL = '.lw-moment,.lw-coin,.lw-find-light,.lw-travel,.lw-keeper,.lw-maplife,.lw-poke-layer,.lw-poke-say,.lw-poke-heart,.lw-spark,.lw-glint-host,.lw-keeper-host,.lw-maplife-host';
const HUB_PAGES = ['overview', 'activity', 'fishing', 'woodcutting', 'mining', 'thieving', 'farming', 'hunting', 'cooking', 'smithing', 'crafting', 'brewery', 'enchanting', 'research', 'carpentry', 'sailing', 'beastmastery', 'exploration', 'athletics',
  'combat', 'tower', 'melee', 'ranged', 'magic', 'quests', 'people', 'projects', 'shop', 'house', 'hirelings', 'map', 'bestiary', 'collection', 'achievements', 'museum', 'skillsummary', 'mastery', 'journal', 'character', 'tools', 'bank', 'settings'];

function instrument(cfg) {
  try { for (const k of cfg.opt) localStorage.setItem('idlewick.' + k, '1'); } catch (e) {}
  const POL = new RegExp('/js/(' + cfg.polish.join('|') + ')\\.js'), W = window.__calm = { subs: [], made: [] };
  const fileOf = () => { const s = (new Error().stack || '').split('\n').slice(2); const f = s.find(l => /\/js\//.test(l) && !/\/js\/util\.js/.test(l)); const m = f && f.match(/\/js\/([^/:]+)\.js/); return m ? m[1] : '?'; };
  const animate = Element.prototype.animate;
  Element.prototype.animate = function (...a) { const an = animate.apply(this, a), file = fileOf(); if (POL.test('/js/' + file + '.js')) { an.__polish = file; W.made.push(file); } return an; };
  let dq; Object.defineProperty(window, 'DQ', { configurable: true, get: () => dq, set(v) { dq = v; let fr;
    Object.defineProperty(v, 'frame', { configurable: true, enumerable: true, get: () => fr, set(F) { const add = F.add.bind(F), remove = F.remove.bind(F), has = F.has, map = new WeakMap();
      F.add = fn => { if (typeof fn !== 'function') return add(fn); let w = map.get(fn); if (!w) { const file = fileOf(); w = (dt, now) => fn(dt, now); w.__file = file; map.set(fn, w); if (POL.test('/js/' + file + '.js')) W.subs.push(w); } return add(w); };
      F.remove = fn => remove(map.get(fn) || fn); F.has = fn => has(map.get(fn) || fn); W.live = () => W.subs.filter(w => has(w)).map(w => w.__file); fr = F; } }); } });
}

async function sweep(b, mode) {
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, reducedMotion: mode === 'reduced' ? 'reduce' : 'no-preference' });
  await ctx.addInitScript(instrument, { opt: ['time', 'mood', 'hearth', 'transitions', 'reveals'], polish: POLISH_FILES });
  const p = await ctx.newPage(), errors = []; p.on('pageerror', e => errors.push(e.stack || e.message));
  await p.goto(URL); await p.locator('#t-new').click(); await p.locator('#cr-go').click();
  await p.waitForFunction(() => DQ.started && document.querySelector('#title').hidden);
  await p.evaluate(calm => { for (let i = 0; i < 12; i++) DQ.closeModal(); const S = DQ.S, D = DQ.data;
    Object.assign(S.settings, { storyScenes: false, notify: false, sfx: true, muted: false, reduceFx: calm }); S.tut.hidden = true; S.tut.prepareCombat = false;
    DQ.applySettings ? DQ.applySettings() : document.documentElement.classList.toggle('calm', calm);
    document.documentElement.classList.toggle('calm', calm);
    for (const sk of D.SKILLS) S.unlocked[sk.id] = true; S.xp.woodcutting = D.XPF[99]; S.xp.fishing = D.XPF[30];
    S.coins = 80000; DQ.give('trout', 40); DQ.give('iron_sword', 1); DQ.give('log_normal', 30); DQ.give('gem_sapphire', 3); S.playtime = 4 * 3600e3;
    S.towns.mossbarrow = { visited: false, boss: false }; S.q.first_steps = { s: 'done', p: D.QM.first_steps.obj.map(o => o.n) };
    for (const id of DQ.mainQuestChain().slice(0, 3)) S.q[id] = { s: 'done', p: D.QM[id].obj.map(o => o.n) };
    if (DQ.letterWrite) DQ.letterWrite({ force: true }); DQ.fxDirty && DQ.fxDirty(); DQ.audioInit && DQ.audioInit(); }, mode === 'calm');
  assert.equal(await p.evaluate(() => document.documentElement.classList.contains('calm')), mode === 'calm', mode + ': html.calm as set');

  const check = async where => p.evaluate(({ where, KF, EL }) => {
    const running = document.getAnimations().filter(a => a.playState === 'running' || a.playState === 'pending');
    /* a CSS transition counts when it moves or fades something (a colour easing on an image is not motion) */
    const motion = a => !a.transitionProperty || /^(transform|translate|scale|rotate|opacity|left|top|right|bottom|width|height|filter|background-position|clip-path|inset)$/.test(a.transitionProperty);
    const bad = running.filter(motion).filter(a => a.__polish || (a.animationName && KF.includes(a.animationName)) || (a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest(EL)))
      .map(a => `${a.__polish || a.animationName || a.transitionProperty || 'waapi'} on ${a.effect && a.effect.target ? (a.effect.target.className && a.effect.target.className.baseVal != null ? a.effect.target.className.baseVal : a.effect.target.className) : '?'}`);
    return { where, bad, live: window.__calm.live ? window.__calm.live() : [] }; }, { where, KF: POLISH_KEYFRAMES, EL: POLISH_EL });
  /* a polish subscriber may hold a still state for its moment's length (a patted companion curls up for a few seconds,
     one resting frame of life); none may keep the clock running: each lets go within 8 s */
  const settle = async r => { for (let i = 0; i < 32 && r.live.length; i++) { await p.waitForTimeout(250); r.live = await p.evaluate(() => window.__calm.live()); } return r; };
  const fails = [];
  const note = r => { if (r.bad.length) fails.push(`${mode} ${r.where}: polish animation running: ${r.bad.slice(0, 4).join(' | ')}`); if (r.live.length) fails.push(`${mode} ${r.where}: polish DQ.frame subscribers still running after 8 s: ${r.live.join(', ')}`); };
  for (const page of HUB_PAGES) {
    await p.evaluate(page => { for (let i = 0; i < 4; i++) DQ.closeModal(); DQ.go(page); DQ.ui.render(true); }, page);
    await p.waitForTimeout(250);
    await p.evaluate(page => {
      const D = DQ.data, W = DQ.weight;
      W.levelUp('skill', 'fishing', 50); W.find('gem_diamond', .0004); W.sale(30000);
      if (page === 'character' || page === 'bank') { const b = document.createElement('button'); b.dataset.do = 'equip'; b.dataset.a = 'iron_sword'; document.getElementById('view').appendChild(b); b.click(); b.remove();
        const u = document.createElement('button'); u.dataset.do = 'unequip'; u.dataset.a = 'iron_sword'; document.getElementById('view').appendChild(u); u.click(); u.remove(); }
      if (page === 'bank') { DQ.ui.DO.deposit('log_normal', '5'); DQ.ui.DO.withdraw('log_normal', '2'); }
      if (page === 'overview') DQ.timeMoments.show('day');
      if (page === 'map') DQ.timeMoments.show('region', { id: 'willowbrook' });
      for (const el of [...document.querySelectorAll('#view [data-do="poke"]')].slice(0, 6)) el.click();
      if (page === 'combat') { DQ.startAct('fight', 'goblin', { quiet: true }); }
    }, page);
    await p.waitForTimeout(page === 'combat' ? 2500 : 1300);
    note(await settle(await check(page)));
    await p.evaluate(() => { DQ.weight.hurry && DQ.weight.hurry(); DQ.titleMoment && DQ.titleMoment.clear(); DQ.stopAct(true); });
  }
  /* pop-ups: a plain one, a letter, titles waiting behind them */
  await p.evaluate(() => { DQ.go('overview'); DQ.ui.render(true); DQ.modal({ title: 'A note', body: '<p>Hello</p>' }); DQ.weight.levelUp('skill', 'mining', 25); });
  await p.waitForTimeout(800); note(await settle(await check('pop-up')));
  await p.evaluate(() => { DQ.closeModal(); const l = DQ.lettersWaiting && DQ.lettersWaiting()[0]; if (l) DQ.ui.DO.letteropen(l.id); });
  await p.waitForTimeout(1500); note(await settle(await check('letter')));
  await p.evaluate(() => DQ.closeModal()); await p.waitForTimeout(1500); note(await settle(await check('after the pop-ups')));
  const answered = await p.evaluate(() => ({ titles: DQ.titleMoment.stats.shown, still: (DQ.titleMoment.log || []).filter(x => x.still).length, sounds: Object.values(DQ.weight.stats.sounds).reduce((a, b) => a + b, 0), pokes: Object.keys(DQ.pokes.stats.answered).length, stills: DQ.pokes.stats.still, made: window.__calm.made.length }));
  await ctx.close();
  return { fails, answered, errors };
}

(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    for (const mode of ['calm', 'reduced']) {
      const r = await sweep(b, mode);
      assert.deepEqual(r.errors, [], mode + ': no page errors');
      assert.deepEqual(r.fails, [], mode + ': nothing of the polish moves');
      assert.ok(r.answered.titles >= 3 && r.answered.sounds >= 10, mode + ': the moments still answered, still: ' + JSON.stringify(r.answered));
      console.log(`${mode}: ${HUB_PAGES.length} pages and 2 pop-ups, no polish animation or frame subscriber running; answered ${JSON.stringify(r.answered)}`);
    }
    console.log('PASS polish calm');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
