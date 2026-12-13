/* The board's Auto at every boss (owner, 4 Dec 2026; AGENTS.md, The board): Auto alone clears every boss, mini-boss and
   tower boss at its gate at least as well as the plain hero. Runs scripts/sim-bosses.cjs twice, side by side (seeded,
   288 fights a row at the gate only: REPS=12 GATE_ONLY=1) and compares each row's win rate. Since the bosses sit at
   about 70% for the plain hero (13 Dec 2026), a row's figure moves by about 2.7 points between runs, so 10 points of
   slack is the runs' own noise (about 2.6 standard deviations of the difference). Node only. */
const assert = require('node:assert/strict');
const { execFile } = require('node:child_process');
const path = require('node:path');
const sim = path.join(__dirname, '..', 'scripts', 'sim-bosses.cjs');
const rows = auto => new Promise((ok, fail) => execFile(process.execPath, [sim], { env: { ...process.env, AUTO: auto ? '1' : '', REPS: '12', GATE_ONLY: '1' }, encoding: 'utf8', maxBuffer: 1 << 24, timeout: 580000 }, (err, out) => {
  if (err) return fail(err);
  const r = new Map(); for (const line of out.split('\n')) { const m = line.match(/^(·?[a-z]+)\s+\d+\s+\d+\s+\d+\s+\d+\s+\S+ \(\d+\)\s+(\d+)\s/); if (m && !r.has(m[1])) r.set(m[1], +m[2]); } ok(r); }));
(async () => {
  const [plain, auto] = await Promise.all([rows(false), rows(true)]), worse = [];
  assert.ok(plain.size >= 20, 'the sim lists the bosses: ' + plain.size);
  for (const [id, p] of plain) { const a = auto.get(id); assert.ok(a != null, id + ' missing from the Auto run'); if (a < p - 10) worse.push(`${id} ${p}% plain, ${a}% Auto`); }
  assert.deepEqual(worse, [], 'Auto is worse than the plain hero at: ' + worse.join('; '));
  console.log(`PASS Auto at every boss: ${plain.size} rows, none more than 10 points under the plain hero`);
})().catch(e => { console.error(e); process.exit(1); });
