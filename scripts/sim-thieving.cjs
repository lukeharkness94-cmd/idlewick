/* Thieving balance: node scripts/sim-thieving.cjs [hours] [--root <js folder>]
   Burglaries and heists (owner, 12 Dec 2026: rooms, and locks whose combination is learned and kept). For every
   burglary and heist target, a hero at the target's level (and ten levels over it) works it without stopping for
   [hours] (default 8) of game time with the standing approach, never hurt (caught as if away: no damage, so the
   rates are the job's own), and the kit topped up. Prints XP an hour, coins an hour, finds an hour and, for heists,
   how long the lock took to learn and the kit used an hour. --root points at another copy of js/ (an older build, e.g.
   from `git archive origin/main js | tar -x -C /tmp/old`) to compare like for like. Deterministic (seeded random).
   Evidence for balancing only; it changes nothing. */
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const hours = Number(process.argv.find(a => /^\d+(\.\d+)?$/.test(a)) || 8), ri = process.argv.indexOf('--root');
const root = ri > 0 ? path.resolve(process.argv[ri + 1]) : path.join(__dirname, '..', 'js');
function boot() {
  let seed = 11; const math = Object.create(Math); math.random = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const el = () => ({ setAttribute() {}, classList: { add() {}, remove() {}, toggle() {} }, appendChild() {}, style: {}, querySelector() {}, querySelectorAll: () => [], addEventListener() {} });
  const store = new Map();
  const ctx = vm.createContext({ console, Math: math, Date, JSON, performance: { now: () => 0 }, setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, addEventListener() {}, matchMedia: () => ({ matches: false }), innerWidth: 1200, innerHeight: 800,
    btoa: s => Buffer.from(s, 'binary').toString('base64'), atob: s => Buffer.from(s, 'base64').toString('binary'), escape, unescape,
    localStorage: { getItem: k => store.get(k) || null, setItem: (k, v) => store.set(k, v), removeItem: k => store.delete(k) },
    document: { querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: el, body: el(), addEventListener() {} } });
  ctx.window = ctx;
  const load = n => vm.runInContext(fs.readFileSync(path.join(root, n + '.js'), 'utf8'), ctx, { filename: n });
  ['util', 'data', 'creatures_expanded', 'skill_expansion_data', 'data2', 'data3', 'economy', 'state', 'audio'].forEach(load);
  const q = ctx.DQ; q.notify = q.pulse = q.floatAt = q.flash = q.burstAt = q.burstEl = q.toast = q.go = () => {};
  ['engine', 'systems', 'plan', 'meta', 'mastery'].forEach(load);
  q.ui = { V: {}, DO: {}, B: {}, homeSections: [], render() {}, tabState: () => null }; q.tips = { item: () => '' }; q.goals = () => [];
  ['research', 'journey', 'local_standing', 'skill_perks', 'build_costs', 'level_spread', 'depth', 'depth_gather', 'thieving_jobs'].forEach(load);
  q.S = q.newState(); q.fxDirty(); return q;
}
const q0 = boot(), D0 = q0.data;
const targets = D0.NODES.thieve.filter(n => n.job === 'burgle' || n.job === 'heist');
const rows = [];
for (const over of [0, 10]) for (const t of targets) {
  const q = boot(), D = q.data, S = q.S, n = D.NODE['thieve:' + t.id], L = Math.min(99, n.lvl + over);
  q.unattended = () => true; /* as away: a caught hero takes no damage, so no defeat or recovery slows the job and the rates are its own */
  S.settings.notify = false; S.unlocked.thieving = true; S.xp.thieving = D.XPF[L];
  for (const tw of D.TOWNS) S.towns[tw.id] = { visited: true }; S.town = n.town; S.coins = 0; q.fxDirty(); q.simulate(1000); S.coins = 0;
  const kit = () => { for (const [id, k] of Object.entries(n.kit || {})) if (q.have(id) < k * 20) q.give(id, k * 40); };
  kit(); const value = id => (D.ITEMS[id] || {}).val || 0;
  const inv0 = JSON.stringify(S.inv), c0 = S.coins; let learnedAt = null, xpGot = 0;
  const kit0 = Object.fromEntries(Object.keys(n.kit || {}).map(id => [id, 0]));
  q.startAct('thieve', n.id, { quiet: true });
  for (let m = 1; m <= hours * 60; m++) {
    S.hp = q.maxHp ? q.maxHp() : S.hp; S.xp.thieving = D.XPF[L]; /* stay at this level */
    for (const [id, k] of Object.entries(n.kit || {})) { const h = q.have(id); if (h < k * 20) { q.give(id, k * 40); kit0[id] += k * 40; } }
    if (!q.act) q.startAct('thieve', n.id, { quiet: true });
    const x0 = S.xp.thieving; q.simulate(60000); xpGot += S.xp.thieving - x0;
    if (learnedAt == null && q.lockInfo && q.lockInfo(n.id) && q.lockInfo(n.id).open) learnedAt = m;
  }
  /* what came in: coins, XP and the value of finds, less the kit put in (spent kit is what was given and is gone) */
  const inv1 = S.inv, before = JSON.parse(inv0); let finds = 0, kitUsed = 0;
  for (const id of new Set([...Object.keys(before), ...Object.keys(inv1)])) { const d = (inv1[id] || 0) - (before[id] || 0) - (kit0[id] || 0); if (n.kit && n.kit[id] != null) kitUsed -= d; else if (d > 0) finds += d * value(id); }
  rows.push({ id: n.id, job: n.job, lvl: L, over, xp: Math.round(xpGot / hours), coins: Math.round((S.coins - c0) / hours), finds: Math.round(finds / hours), kit: n.kit ? +(kitUsed / hours).toFixed(1) : '', learned: learnedAt == null ? '' : learnedAt + ' min' });
}
console.log(`Thieving balance · ${hours}h a target · js from ${path.relative(process.cwd(), root) || '.'}`);
console.log('target          job     lvl  XP/h      coins/h    finds/h  kit/h  lock learned');
for (const r of rows) console.log(r.id.padEnd(16) + r.job.padEnd(8) + String(r.lvl).padEnd(5) + String(r.xp).padEnd(10) + String(r.coins).padEnd(11) + String(r.finds).padEnd(9) + String(r.kit).padEnd(7) + r.learned);
