/* node tests/polish-purity.cjs: the polish pass is cosmetic (polish stage 8, "proof"; docs/polish-pass.md "Cosmetic stays
   cosmetic"). Needs the preview server.
   One mid-game save (built below: Hero ~40, Mossbarrow with Old Tusk not yet beaten, Woodcutting a few logs short of
   the 25 milestone, a quest ready, a letter waiting, a day not yet counted, gear, food, coins) plays the same
   deterministic script twice in headless Chromium at 1920 x 1080:
     ON:  every polish stage live: the automated-browser opt-ins localStorage['idlewick.reveals' | 'time' | 'mood' |
          'hearth' | 'transitions' | 'intro'] = '1', calm off;
     OFF: none of them, Reduce effects on (html.calm) and prefers-reduced-motion: reduce.
   Both runs use a fixed clock (Playwright's clock, 29 Nov 2026 14:00 UTC, advanced only by runFor) and seeded
   randomness: Math.random is replaced by a generator per call site (file:line:column of the code that drew, skipping
   DQ.rnd/pick/chance/weighted in util.js), so a cosmetic draw (a particle, a sound's texture) can never shift a game
   roll, and every game roll is the same roll in both runs when the game did the same things. The script: work strikes
   and yields (Woodcutting across its 25 milestone), a find, sales, equip and unequip, bank moves, a quest hand-in, a
   fight to a kill, the Mossbarrow boss (whose music builds in layers), the hearth with every poke, the Village and its
   bell post, the map, the shop and a purchase, the field guide, a letter and a quest's detail (the reading dip), the
   first arrival in Saltmere, the day counted on load, a forecast and an hour of time away.
   Proves:
   1  the save is byte-identical at the end (and the stored save too), apart from the fields listed in ALLOWED;
   2  every game roll site drew the same number of times and ended in the same state; only presentation files (COSMETIC)
      may draw differently, and they are reported;
   3  no polish file ever calls Math.random (each call's stack is recorded; none may come from a polish file or from the
      polish sections of audio.js);
   4  DQ.forecast gives the same answer in both runs, and time away (DQ.simulate) ends in the same save;
   5  the Node simulation (scripts/sim-economy.cjs's engine with seeded random) ends in the same state with the polish
      rules files loaded and without them;
   and, as a check that the comparison means something, that the ON run really played the polish (titles, flights,
   pokes, a counted day, an arrival, life frames, the boss's music layers) and the OFF run held still. */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
/* the page with its scripts as separate files (index.html, the source of Play Idlewick.html), so every stack names the
   file that drew: the packaged page inlines them all into one document and its stacks name only line numbers */
const URL = new globalThis.URL('index.html', process.env.IDLEWICK_URL || 'http://127.0.0.1:8765/').href;
const SAVE_KEY = 'dashboard-quest-save-v2';
const T0 = Date.UTC(2026, 10, 29, 14, 0, 0);
/* save fields the polish stages document as theirs to write: stage 5 keeps the days played (S.seen.days, js/time.js:
   nothing else records them). settings.reduceFx is the Reduce effects switch this test itself turns on for OFF. */
const ALLOWED = [['seen', 'days'], ['settings', 'reduceFx']];
/* every polish file, by stage: their code must never draw from Math.random */
const POLISH_FILES = ['weight_rules', 'weight', 'title_moment', 'poke_rules', 'pokes', 'travel_rules', 'travel', 'life_rules', 'life', 'time_rules', 'time', 'mood_rules', 'mood', 'remember_rules', 'remember'];
const POLISH_RE = '^(' + POLISH_FILES.join('|') + ')\\.js$';
/* and the polish sections of audio.js (stage 1's weighted(), stage 2's pokeSounds(), stage 5's timeSounds()) */
const AUDIO = fs.readFileSync(path.join(__dirname, '../js/audio.js'), 'utf8').split('\n');
const section = head => { const a = AUDIO.findIndex(l => l.startsWith(head)); const b = AUDIO.findIndex((l, i) => i > a && l.startsWith('  return out;')); return [a + 1, b + 1]; };
const AUDIO_POLISH = ['function weighted()', 'function pokeSounds()', 'function timeSounds()'].map(section);
/* presentation-only files: what they draw is texture (a sound's noise, a particle, a walker's step, a sprite's fidget),
   and how often they draw follows what is on screen and whether things move, so it may differ between the runs */
const COSMETIC = new Set(['audio.js', 'fx.js', 'feel.js', 'finish.js', 'motion.js', 'personality.js', 'town_walkers.js', 'town_life.js', 'work_scenes.js', 'strike_sync.js', 'scene_motion.js',
  'combat_motion.js', 'shell.js', 'ui_feel.js', 'hearth.js', 'pet_stroke.js', 'restoration_fx.js', 'purchase_feedback.js', 'player_feedback.js', 'backdrop.js', 'intro.js', 'opening_art.js', 'ranch.js', 'farm_scene.js', 'quest_pictures.js', 'touches.js',
  /* and single presentation lines in files that also hold game code: ui_extra.js's flying reward icons (found by their
     text, so an edit above them does not move the line out from under the list) */
  'ui_extra.js:' + (fs.readFileSync(path.join(__dirname, '../js/ui_extra.js'), 'utf8').split('\n').findIndex(l => l.includes('up = -60 - Math.random()')) + 1)]);
const OPT_INS = ['reveals', 'time', 'mood', 'hearth', 'transitions', 'intro'];

const diffPaths = (a, b, at = '', out = []) => {
  if (out.length > 12) return out;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') { if (JSON.stringify(a) !== JSON.stringify(b)) out.push(`${at}: ${JSON.stringify(a)?.slice(0, 80)} vs ${JSON.stringify(b)?.slice(0, 80)}`); return out; }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diffPaths(a[k], b[k], at + '.' + k, out); return out;
};

/* ---------------- Node: the simulation is the same with the polish rules loaded ---------------- */
function nodeSim(withPolish) {
  const root = path.join(__dirname, '..', 'js');
  let seed = 11, draws = 0; const math = Object.create(Math); math.random = () => { draws++; seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const el = () => ({ setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} }, appendChild() {}, style: {}, querySelector() {}, querySelectorAll: () => [], addEventListener() {} });
  const store = new Map();
  /* a fixed clock: the save records times */
  class FixedDate extends Date { constructor(...a) { if (a.length) super(...a); else super(T0); } static now() { return T0; } }
  const ctx = vm.createContext({ console, Math: math, Date: FixedDate, JSON, performance: { now: () => 0 }, setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, addEventListener() {}, matchMedia: () => ({ matches: false }), innerWidth: 1200, innerHeight: 800,
    btoa: s => Buffer.from(s, 'binary').toString('base64'), atob: s => Buffer.from(s, 'base64').toString('binary'), escape, unescape,
    localStorage: { getItem: k => store.get(k) || null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) },
    document: { querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: el, body: el(), addEventListener() {} } });
  ctx.window = ctx;
  const load = n => vm.runInContext(fs.readFileSync(path.join(root, n + '.js'), 'utf8'), ctx, { filename: n });
  ['util', 'data', 'creatures_expanded', 'skill_expansion_data', 'data2', 'data3', 'economy', 'state', 'audio'].forEach(load);
  if (withPolish) POLISH_FILES.filter(f => f.endsWith('_rules')).forEach(load);
  const q = ctx.DQ; q.notify = q.pulse = q.floatAt = q.flash = q.burstAt = q.burstEl = q.toast = q.go = () => {};
  ['engine', 'systems', 'plan', 'meta', 'mastery'].forEach(load);
  q.ui = { V: {}, DO: {}, B: {}, homeSections: [], render() {}, tabState: () => null }; q.tips = { item: () => '' }; q.goals = () => [];
  ['research', 'journey', 'local_standing', 'skill_perks', 'build_costs', 'level_spread'].forEach(load);
  q.S = q.newState(); q.fxDirty(); q.S.settings.notify = false;
  const D = q.data, S = q.S, KIND = { fishing: 'fish', woodcutting: 'wood', mining: 'mine' };
  for (let m = 1; m <= 6 * 60; m++) {
    if (!q.act || m % 15 === 1) { const sk = ['fishing', 'woodcutting', 'mining'][Math.floor(m / 15) % 3], kind = KIND[sk];
      const n = D.NODES[kind].filter(x => x.lvl <= q.lvl(sk) && x.town === S.town).sort((a, b) => b.lvl - a.lvl)[0]; if (n) q.startAct(kind, n.id, { quiet: true }); }
    q.simulate(60000);
    if (m % 30 === 0) for (const [id, n] of Object.entries({ ...S.inv })) { const it = D.ITEMS[id]; if (it && it.val > 0 && n > 0 && it.type !== 'tool') q.sell(id, n, 'pack'); }
  }
  return { save: JSON.stringify(S), draws, seed };
}
{
  const a = nodeSim(false), b = nodeSim(true);
  assert.ok(a.draws > 1000, 'the simulation rolled: ' + a.draws);
  assert.equal(b.draws, a.draws, 'the same number of rolls with the polish rules loaded');
  assert.equal(b.seed, a.seed, 'and the same generator state');
  assert.deepEqual(diffPaths(JSON.parse(b.save), JSON.parse(a.save)), [], 'and the same save after six hours');
  assert.equal(b.save, a.save, 'byte for byte');
  console.log(`PASS polish purity (Node simulation: 6 h, ${a.draws} rolls, ${a.save.length} bytes of save, the same with and without the polish rules)`);
}

/* ---------------- Browser ---------------- */
const { chromium } = require('playwright');

/* the instrumentation, installed before any of the game's scripts */
function instrument(cfg) {
  try { if (cfg.save) localStorage.setItem(cfg.key, cfg.save); for (const k of cfg.opt) localStorage.setItem('idlewick.' + k, '1'); } catch (e) {}
  const POL = new RegExp(cfg.polishRe), streams = new Map(), polish = [], byFile = {}; let total = 0;
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return ((h >>> 0) % 2147483645) + 1; };
  function rand() {
    total++;
    const o = {}, pst = Error.prepareStackTrace, lim = Error.stackTraceLimit; Error.stackTraceLimit = 10; Error.prepareStackTrace = (e, cs) => cs;
    Error.captureStackTrace(o, rand); const cs = o.stack; Error.prepareStackTrace = pst; Error.stackTraceLimit = lim;
    let f = null; for (const c of Array.isArray(cs) ? cs : []) { const fn = c.getFileName() || ''; if (/\/js\/util\.js$/.test(fn) && c.getLineNumber() < 40) continue; f = c; break; }
    const file = f ? (f.getFileName() || '?').replace(/^.*\/js\//, '') : '?', line = f ? f.getLineNumber() : 0, key = f ? `${file}:${line}:${f.getColumnNumber()}` : '?';
    if (POL.test(file) || (file === 'audio.js' && cfg.audioPolish.some(([a, b]) => line >= a && line <= b)))
      polish.push((Array.isArray(cs) ? cs : []).slice(0, 8).map(c => `${(c.getFileName() || '?').replace(/^.*\/js\//, '')}:${c.getLineNumber()} ${c.getFunctionName() || ''}`).join(' < '));
    byFile[file] = (byFile[file] || 0) + 1;
    let s = streams.get(key); if (!s) streams.set(key, s = { seed: hash(key), n: 0 });
    s.seed = (s.seed * 16807) % 2147483647; s.n++; return (s.seed - 1) / 2147483646;
  }
  Math.random = rand;
  window.__rng = { total: () => total, polish, byFile: () => Object.assign({}, byFile), sites: () => [...streams].map(([k, s]) => [k, s.n, s.seed]) };
}

/* the mid-game save, built once from a new hero on the same fixed clock (no polish opt-ins while building) */
async function buildFixture(b) {
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, timezoneId: 'UTC' });
  await ctx.clock.install({ time: T0 - 3600e3 }); await ctx.clock.pauseAt(T0 - 3600e3 + 1000);
  const p = await ctx.newPage(), errors = []; p.on('pageerror', e => errors.push(e.stack || e.message));
  await p.goto(URL); await ctx.clock.runFor(1500);
  await p.evaluate(() => document.querySelector('#t-new').click()); await ctx.clock.runFor(500);
  await p.evaluate(() => document.querySelector('#cr-go').click()); await ctx.clock.runFor(2500);
  const raw = await p.evaluate(({ T0 }) => {
    for (let i = 0; i < 12; i++) DQ.closeModal();
    const S = DQ.S, D = DQ.data, xp = l => D.XPF[l];
    DQ.paused = true; DQ.stopAct(true);
    Object.assign(S.settings, { storyScenes: false, sfx: true, music: true, ambience: true, muted: false, vol: 1, masterVol: 1, musicVol: .6 });
    S.tut.hidden = true; S.tut.prepareCombat = false; S.seen.intro = S.seen.intro || 1;
    S.playtime = 5 * 3600e3; S.created = S.created || T0 - 9 * 86400e3;
    S.towns.willowbrook = Object.assign(S.towns.willowbrook || {}, { visited: true, boss: true }); S.towns.mossbarrow = { visited: true, boss: false }; S.town = 'mossbarrow';
    for (const sk of D.SKILLS) S.unlocked[sk.id] = true;
    const lv = { melee: 44, ranged: 30, magic: 30, defence: 42, health: 44, woodcutting: 0, fishing: 31, mining: 28, cooking: 30, crafting: 22, smithing: 21, thieving: 18, farming: 15, hunting: 12, beastmastery: 10, enchanting: 12, research: 10, carpentry: 14, sailing: 8, brewery: 9, exploration: 11 };
    for (const [k, l] of Object.entries(lv)) if (D.SK[k] && l) S.xp[k] = xp(l) + 7;
    S.xp.woodcutting = xp(25) - 60; /* two oak logs from its milestone */
    S.coins = 24000; S.hp = DQ.maxHp ? DQ.maxHp() : S.hp;
    const give = (id, n) => { if (D.ITEMS[id]) DQ.give(id, n); };
    give('iron_sword', 1); give('steel_sword', 1); give('iron_helm', 1); give('iron_body', 1); give('trout', 60); give('salmon', 30); give('log_normal', 40); give('log_oak', 25); give('ore_copper', 30);
    for (const id of ['tool_axe_2', 'tool_pick_2', 'tool_rod_2']) give(id, 1);
    S.bank = S.bank || {}; S.bank.ore_tin = 20; S.bank.log_willow = 5;
    if (D.ITEMS.steel_sword) DQ.equipItem('steel_sword'); if (D.ITEMS.iron_helm) DQ.equipItem('iron_helm');
    /* a quest ready to hand in, the boss's quest active, the first steps done */
    for (const id of DQ.mainQuestChain ? DQ.mainQuestChain().slice(0, 2) : []) S.q[id] = { s: 'done', p: D.QM[id].obj.map(o => o.n) };
    if (D.QM.first_steps) S.q.first_steps = { s: 'done', p: D.QM.first_steps.obj.map(o => o.n) };
    if (D.QM.boar_hunt) S.q.boar_hunt = { s: 'ready', p: D.QM.boar_hunt.obj.map(o => o.n) };
    if (D.QM.king_of_the_wood) S.q.king_of_the_wood = { s: 'active', p: [0] };
    /* field-guide entries: two finished (the hearth pins them), the rest part way */
    S.mast = S.mast || {}; for (const n of D.NODES.fish.slice(0, 2)) S.mast['fish:' + n.id] = 1600; for (const n of D.NODES.wood.slice(0, 2)) S.mast['wood:' + n.id] = 420; S.mast['mine:' + D.NODES.mine[0].id] = 1600;
    /* a letter waiting on the desk */
    if (DQ.letterWrite) DQ.letterWrite({ force: true });
    /* every first-visit guide already read, so the reveals opt-in has no guide left to open (it records them in the save) */
    for (const h of ['overview', 'activity', 'woodcutting', 'fishing', 'mining', 'combat', 'quests', 'people', 'projects', 'shop', 'house', 'map', 'bestiary', 'collection', 'museum', 'character', 'bank', 'tools', 'journal', 'skillsummary', 'mastery', 'achievements']) {
      const L = DQ.lessonForPage && DQ.lessonForPage(h); if (L) DQ.acknowledgeLesson(L.id); }
    /* the day last played was yesterday, so today is counted on load (polish stage 5) */
    S.seen.days = { last: '2026-11-28', n: 11, season: 'autumn:2026' };
    S.lastSeen = T0; DQ.fxDirty && DQ.fxDirty();
    return JSON.stringify(S);
  }, { T0 });
  assert.deepEqual(errors, [], 'no page errors while building the fixture');
  await ctx.close();
  return raw;
}

const ON = 'on', OFF = 'off';
async function play(b, mode, fixture) {
  const on = mode === ON;
  const save = on ? fixture : JSON.stringify(Object.assign(JSON.parse(fixture), { settings: Object.assign(JSON.parse(fixture).settings, { reduceFx: true }) }));
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, timezoneId: 'UTC', reducedMotion: on ? 'no-preference' : 'reduce' });
  await ctx.clock.install({ time: T0 }); await ctx.clock.pauseAt(T0 + 1000);
  await ctx.addInitScript(instrument, { key: SAVE_KEY, save, opt: on ? OPT_INS : [], polishRe: POLISH_RE, audioPolish: AUDIO_POLISH });
  const p = await ctx.newPage(), errors = []; p.on('pageerror', e => errors.push(e.stack || e.message));
  const run = ms => ctx.clock.runFor(ms);
  const log = [];
  /* one step of the script: the same code in both runs; what it did is logged and compared */
  const step = async (label, fn, arg, ms = 1500) => { const r = await p.evaluate(fn, arg); log.push([label, r]); if (!label.startsWith('~')) log.push(['game time after ' + label, await p.evaluate(() => [DQ.S.gameTime, DQ.S.playtime, DQ.S.stats.kill])]); await run(ms); return r; };
  await p.goto(URL); await run(1500);
  await p.evaluate(() => { DQ.audioInit && DQ.audioInit(); document.querySelector('#t-cont').click(); }); await run(3000);
  await p.evaluate(() => {
    /* the same buttons a player presses: a real one if the page shows it, else one made for the page's own handler */
    window.__press = (sel, d) => { let el = sel && document.querySelector(sel), made = false;
      if (!el && d) { el = document.createElement('button'); el.dataset.do = d.do; if (d.a != null) el.dataset.a = d.a; if (d.b != null) el.dataset.b = d.b; el.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0'; (document.getElementById('view') || document.body).appendChild(el); made = true; }
      if (!el) return 'none'; (document.getElementById('view') || document.body).dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); el.click(); if (made) el.remove(); return made ? 'made' : 'page'; };
    window.__close = () => { const t = []; while (document.querySelector('.modal') && t.length < 8) { const m = document.querySelector('.modal'); t.push((m.querySelector('h2,h3,.title') || m).textContent.trim().slice(0, 40)); DQ.closeModal(); } return t; };
  });
  const started = await p.evaluate(() => [DQ.started, document.querySelector('#title').hidden, DQ.S.town]);
  assert.deepEqual(started, [true, true, 'mossbarrow'], mode + ': the save loads');
  await step('~close', () => window.__close(), null, 500);

  /* work: oak logs, across Woodcutting's 25 milestone */
  await step('work', () => { DQ.go('woodcutting'); DQ.ui.render(true); return DQ.startAct('wood', 'oak') !== false && DQ.lvl('woodcutting'); }, null, 1000);
  for (let i = 0; i < 8; i++) await run(2500);
  log.push(['woodcutting', await p.evaluate(() => [DQ.lvl('woodcutting'), DQ.have('log_oak')])]);
  /* a find while working (the find weight.js answers: a diamond granted as the work cycle's own yield) */
  await step('find', () => { const id = DQ.act && DQ.act.id; DQ.grant('log_oak', 1); DQ.grant('gem_diamond', 1); DQ.emit('workcycle', { kind: 'wood', id, quantity: 1 }); return id; }, null, 3000);
  await step('stop', () => DQ.stopAct(true) || DQ.act, null, 800);

  /* the backpack: sales, equip and unequip */
  await step('pack', () => { DQ.go('character'); DQ.ui.sel = 'log_normal'; DQ.ui.selFrom = 'pack'; DQ.ui.render(true); return DQ.have('log_normal'); }, null, 800);
  await step('sell 1', () => window.__press('#view button[data-do="sell"][data-a="log_normal"][data-b="1"], #view button[data-do="sell"][data-b="1"]', { do: 'sell', a: 'log_normal', b: '1' }), null, 1500);
  await step('sell 1 again', () => window.__press('#view button[data-do="sell"][data-b="1"]', { do: 'sell', a: 'log_normal', b: '1' }), null, 1500);
  await step('sell gem', () => { DQ.ui.sel = 'gem_diamond'; DQ.ui.render(true); return window.__press('#view button[data-do="sell"][data-b="1"]', { do: 'sell', a: 'gem_diamond', b: '1' }); }, null, 2000);
  await step('equip', () => { DQ.ui.sel = 'iron_body'; DQ.ui.selFrom = 'pack'; DQ.ui.render(true); return window.__press('#view button[data-do="equip"][data-a="iron_body"]', { do: 'equip', a: 'iron_body' }); }, null, 1500);
  await step('swap', () => { DQ.ui.sel = 'iron_sword'; DQ.ui.render(true); return window.__press('#view button[data-do="equip"][data-a="iron_sword"]', { do: 'equip', a: 'iron_sword' }); }, null, 1500);
  await step('unequip', () => window.__press('#view [data-do="unequip"][data-a="iron_helm"]', { do: 'unequip', a: 'iron_helm' }), null, 1500);
  await step('re-equip', () => window.__press(null, { do: 'equip', a: 'steel_sword' }), null, 1200);
  /* the bank */
  await step('bank', () => { DQ.go('bank'); DQ.ui.render(true); return Object.keys(DQ.S.bank).length; }, null, 800);
  await step('deposit', () => window.__press(null, { do: 'deposit', a: 'log_oak', b: '10' }), null, 1500);
  await step('withdraw', () => window.__press(null, { do: 'withdraw', a: 'ore_tin', b: '5' }), null, 1500);
  await step('deposit all', () => window.__press('#view button[data-do="depositall"]', { do: 'depositall' }), null, 1800);
  await step('withdraw food', () => { const a = window.__press(null, { do: 'withdraw', a: 'trout', b: 'all' }); window.__press(null, { do: 'withdraw', a: 'salmon', b: 'all' }); window.__press(null, { do: 'withdraw', a: 'log_normal', b: 'all' }); return a; }, null, 1500);

  /* quests: read one (the reading dip after 1.2 s), then hand it in */
  await step('quests', () => { DQ.go('quests'); DQ.ui.render(true); return window.__press('#view [data-do="qselect"][data-a="boar_hunt"]', { do: 'qselect', a: 'boar_hunt' }); }, null, 2500);
  await step('hand in', () => { const r = window.__press('#view button[data-do="qclaim"][data-a="boar_hunt"]', { do: 'qclaim', a: 'boar_hunt' }); return [r, DQ.S.q.boar_hunt && DQ.S.q.boar_hunt.s]; }, null, 3500);
  await step('~close', () => window.__close(), null, 500);

  /* a fight to a kill, then the boss */
  await step('fight', () => { DQ.go('combat'); DQ.ui.render(true); const k = window.__k0 = DQ.S.stats.kill; DQ.startAct('fight', 'boar'); return [k, !!DQ.fight]; }, null, 1000);
  for (let i = 0; i < 16 && (await p.evaluate(() => DQ.fight && DQ.S.stats.kill <= window.__k0)); i++) await run(2000);
  log.push(['kills', await p.evaluate(() => [DQ.S.stats.kill, DQ.S.hp])]);
  await step('boss', () => { DQ.stopAct(true); DQ.S.hp = DQ.maxHp(); return DQ.startAct('fight', 'oldtusk') !== false && !!DQ.fight; }, null, 1000);
  const layers = new Set();
  for (let i = 0; i < 60 && !(await p.evaluate(() => DQ.S.towns.mossbarrow.boss)); i++) { await run(1500); const l = await p.evaluate(() => DQ.musicNow && DQ.musicNow().layer); if (l != null) layers.add(l); }
  log.push(['boss beaten', await p.evaluate(() => [DQ.S.towns.mossbarrow.boss, !!DQ.S.towns.saltmere, DQ.S.stats.kill])]);
  await run(6000);
  await step('~close', () => window.__close(), null, 500);
  await step('stop', () => { DQ.stopAct(true); return DQ.S.q.king_of_the_wood && DQ.S.q.king_of_the_wood.s; }, null, 800);
  await step('hand in boss', () => { DQ.go('quests'); DQ.ui.render(true); return window.__press('#view button[data-do="qclaim"][data-a="king_of_the_wood"]', { do: 'qclaim', a: 'king_of_the_wood' }); }, null, 3500);
  await step('~close', () => window.__close(), null, 500);

  /* the hearth and every poke, then the town's bell post */
  await step('~home', () => { DQ.go('overview'); DQ.ui.render(true); return DQ.homeView ? DQ.homeView() : null; }, null, 2000);
  /* the Home picture is the hearth with the opt-in and the town scene without it: each run pokes whatever it shows */
  const pokes = await p.evaluate(() => [...document.querySelectorAll('#view [data-do="poke"]')].map(b => b.dataset.a));
  log.push(['~pokes here', pokes]);
  /* the pokes share a fixed 4.2 s, so both runs spend the same game time here whatever each picture offers */
  const each = pokes.length ? Math.floor(4200 / pokes.length) : 0;
  for (let i = 0; i < pokes.length; i++) await step('~poke ' + i, i => { const b = document.querySelectorAll('#view [data-do="poke"]')[i]; if (!b) return 'gone'; b.click(); return b.dataset.a; }, i, each);
  await run(4200 - each * pokes.length);
  await step('~village', () => { DQ.go('projects'); DQ.ui.render(true); return document.querySelectorAll('#view [data-do="poke"]').length; }, null, 1500);
  await step('~bell post', () => { const b = document.querySelector('#view [data-do="poke"]'); if (b) b.click(); return !!b; }, null, 1500);
  /* a letter (reading) */
  await step('letter', () => { const l = DQ.lettersWaiting && DQ.lettersWaiting()[0]; if (!l) return null; window.__press(null, { do: 'letteropen', a: l.id }); return l.id; }, null, 2500);
  await step('~close', () => window.__close(), null, 600);
  /* the map, the shop (and a purchase), the field guide */
  await step('map', () => { DQ.go('map'); DQ.ui.render(true); return DQ.ui.view; }, null, 4000);
  await step('shop', () => { DQ.go('shop'); DQ.ui.render(true); return DQ.ui.view; }, null, 1500);
  await step('buy', () => { const b = [...document.querySelectorAll('#view button[data-do="buy"]')].find(x => !x.disabled && +(x.querySelector('[data-coins]') || {}).dataset?.coins < 2000); if (!b) return window.__press(null, { do: 'buy', a: 'trout', b: '1' }); const id = b.dataset.a; b.click(); return id; }, null, 2500);
  await step('guide', () => { DQ.go('bestiary'); DQ.ui.render(true); const e = document.querySelectorAll('#view [data-do="guidepick"]')[1]; if (e) e.click(); return e ? e.dataset.a : null; }, null, 3500);
  /* the first arrival in Saltmere */
  await step('travel', () => { DQ.travel('saltmere'); DQ.go('overview'); DQ.ui.render(true); return [DQ.S.town, DQ.S.towns.saltmere && DQ.S.towns.saltmere.visited]; }, null, 5000);
  await step('~close', () => window.__close(), null, 600);

  /* a forecast, then an hour away */
  const forecast = await p.evaluate(() => { const m = Object.values(DQ.data.MON).find(x => x.town === DQ.S.town && !x.boss && !x.mini && !x.tower); return m ? Object.assign({ id: m.id }, DQ.forecast(m.id)) : null; });
  await step('away', () => { DQ.startAct('fish', DQ.data.NODES.fish.filter(n => n.lvl <= DQ.lvl('fishing'))[0].id, { quiet: true }); const s = DQ.simulate(3600e3, 3600e3); DQ.stopAct(true); return [s.actions, Math.round(s.coins)]; }, null, 3000);
  await step('~close', () => window.__close(), null, 500);

  const out = await p.evaluate(() => {
    const st = (o) => o ? JSON.parse(JSON.stringify(o)) : null;
    return { S: JSON.stringify(DQ.S), stored: (DQ.save(), localStorage.getItem('dashboard-quest-save-v2')), rng: { total: window.__rng.total(), byFile: window.__rng.byFile(), sites: window.__rng.sites(), polish: window.__rng.polish.slice(0, 5), polishN: window.__rng.polish.length },
      polish: { weight: st(DQ.weight && DQ.weight.stats), titles: st(DQ.titleMoment && DQ.titleMoment.stats), travel: st(DQ.flights && DQ.flights.stats), pokes: st(DQ.pokes && DQ.pokes.stats),
        time: st(DQ.timeMoments && DQ.timeMoments.stats), life: DQ.life ? { frames: DQ.life.stats.frames, scans: DQ.life.stats.scans } : null, music: DQ.musicLog ? DQ.musicLog().length : 0, calm: document.documentElement.classList.contains('calm') } };
  });
  await ctx.close();
  return Object.assign(out, { log, forecast, layers: [...layers].sort(), errors });
}

/* the save with the documented fields taken out */
const strip = raw => { const o = JSON.parse(raw); for (const [a, b] of ALLOWED) if (o[a]) delete o[a][b]; return o; };
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const t0 = Date.now();
    const fixture = await buildFixture(b);
    const on = await play(b, ON, fixture), off = await play(b, OFF, fixture);
    if (process.env.PURITY_DUMP) fs.writeFileSync(process.env.PURITY_DUMP, JSON.stringify({ on, off }));
    console.log(`(two runs in ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    assert.deepEqual(on.errors, [], 'no page errors with polish on'); assert.deepEqual(off.errors, [], 'no page errors with polish off');
    assert.ok(Object.keys(on.rng.byFile).some(f => /^(engine|systems|plan)\.js$/.test(f)), 'the stacks name the file that drew: ' + Object.keys(on.rng.byFile).slice(0, 8));
    /* the two runs did the same things */
    const same = l => l.filter(([k]) => !k.startsWith('~'));
    const la = same(on.log), lb = same(off.log), ld = la.map((x, i) => JSON.stringify(x) === JSON.stringify(lb[i]) ? null : `${x[0]}: ${JSON.stringify(x[1])} vs ${JSON.stringify(lb[i] && lb[i][1])}`).filter(Boolean);
    assert.deepEqual(ld, [], 'the script did the same things in both runs'); assert.equal(la.length, lb.length);
    const L = Object.fromEntries(on.log.map(([k, v]) => [k, v]));
    assert.ok(L.woodcutting[0] >= 25, 'Woodcutting crossed its 25 milestone: ' + L.woodcutting);
    assert.ok(L['boss beaten'][0], 'the boss was beaten'); assert.equal(L['hand in'][1], 'done', 'the quest was handed in');
    assert.deepEqual(L.travel, ['saltmere', true], 'Saltmere reached');
    /* 3 no polish file draws from Math.random */
    assert.equal(on.rng.polishN, 0, 'no polish file calls Math.random (polish on): ' + on.rng.polish.join('\n'));
    assert.equal(off.rng.polishN, 0, 'no polish file calls Math.random (polish off): ' + off.rng.polish.join('\n'));
    /* 2 the game's rolls */
    const sites = r => new Map(r.rng.sites.map(([k, n, s]) => [k, { n, s }])), A = sites(on), B = sites(off);
    const game = [], cosmetic = {};
    for (const k of new Set([...A.keys(), ...B.keys()])) { const file = k.split(':')[0], x = A.get(k) || { n: 0, s: 0 }, y = B.get(k) || { n: 0, s: 0 };
      if (COSMETIC.has(file) || COSMETIC.has(k.split(':').slice(0, 2).join(':'))) { cosmetic[file] = cosmetic[file] || [0, 0]; cosmetic[file][0] += x.n; cosmetic[file][1] += y.n; continue; }
      game.push([k, x, y]); }
    const differ = game.filter(([, x, y]) => x.n !== y.n || x.s !== y.s);
    assert.deepEqual(differ.map(([k, x, y]) => `${k} ${x.n} vs ${y.n}`), [], 'every game roll site drew the same rolls in both runs');
    const gameDraws = game.reduce((a, [, x]) => a + x.n, 0);
    assert.ok(gameDraws > 200, 'the script rolled the game\'s dice: ' + gameDraws);
    console.log(`game rolls: ${gameDraws} at ${game.length} sites, identical; all draws ${on.rng.total} (on) and ${off.rng.total} (off); presentation draws (on / off): ` + Object.entries(cosmetic).map(([f, [x, y]]) => `${f} ${x}/${y}`).join(', '));
    /* 4 the forecast */
    assert.ok(on.forecast && on.forecast.trials > 0, 'a forecast ran'); assert.deepEqual(on.forecast, off.forecast, 'the forecast is the same with polish on and off');
    /* 1 the save */
    const sa = strip(on.S), sb = strip(off.S);
    assert.deepEqual(diffPaths(sa, sb), [], 'the save is the same apart from ' + ALLOWED.map(x => x.join('.')).join(', '));
    assert.equal(JSON.stringify(sa), JSON.stringify(sb), 'and byte-identical');
    assert.equal(JSON.stringify(strip(on.stored)), JSON.stringify(strip(off.stored)), 'the stored save too');
    const days = [JSON.parse(on.S).seen.days, JSON.parse(off.S).seen.days];
    console.log(`save: ${on.S.length} bytes, identical but for seen.days (on ${JSON.stringify(days[0])}, off ${JSON.stringify(days[1])}) and settings.reduceFx`);
    /* the ON run played the polish; the OFF run held still */
    const P = on.polish, Q = off.polish;
    assert.ok(P.titles.shown >= 2, 'titles were shown (a milestone, an arrival, a day): ' + JSON.stringify(P.titles));
    assert.ok(P.weight.sales >= 2 && P.weight.chimes >= 1, 'sales and levels were answered: ' + JSON.stringify(P.weight));
    assert.ok(P.travel.flights >= 3, 'things flew: ' + JSON.stringify(P.travel));
    assert.ok(Object.keys(P.pokes.answered).length >= 2, 'pokes answered: ' + JSON.stringify(P.pokes.answered));
    assert.ok(P.time.days >= 1 && P.time.regions >= 1, 'a day was counted and an arrival titled: ' + JSON.stringify(P.time));
    assert.ok(P.life.frames > 0, 'life ran: ' + JSON.stringify(P.life));
    assert.ok(on.layers.length >= 2, 'the boss music built in layers: ' + on.layers);
    assert.ok(Q.calm && !P.calm, 'OFF ran calm');
    assert.equal(Q.travel.flights, 0, 'nothing flew with polish off'); assert.equal(Q.time.days, 0, 'no day counted with the stage off');
    console.log('polish on: ' + JSON.stringify({ titles: P.titles.shown, chimes: P.weight.chimes, sales: P.weight.sales, finds: P.weight.finds, flights: P.travel.flights, glides: P.travel.glides, pokes: P.pokes.answered, days: P.time.days, regions: P.time.regions, life: P.life.frames, layers: on.layers }));
    console.log('PASS polish purity (browser)');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
