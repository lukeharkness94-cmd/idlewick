/* The board's Auto at every boss (owner, 4 Dec 2026; AGENTS.md, The board): Auto alone clears every boss, mini-boss and
   tower boss at its gate at least as well as the plain hero. Runs scripts/sim-bosses.cjs twice (seeded, 96 fights a
   row) and compares each row's win rate; 6 points of slack is the run's own noise (a few fights in 96). Node only. */
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const sim = path.join(__dirname, '..', 'scripts', 'sim-bosses.cjs');
const rows = auto => { const out = execFileSync(process.execPath, [sim], { env: { ...process.env, AUTO: auto ? '1' : '' }, encoding: 'utf8', maxBuffer: 1 << 24, timeout: 600000 });
  const r = new Map(); for (const line of out.split('\n')) { const m = line.match(/^(·?[a-z]+)\s+\d+\s+\d+\s+\d+\s+\d+\s+\S+ \(\d+\)\s+(\d+)\s/); if (m && !r.has(m[1])) r.set(m[1], +m[2]); } return r; };
const plain = rows(false), auto = rows(true), worse = [];
assert.ok(plain.size >= 20, 'the sim lists the bosses: ' + plain.size);
for (const [id, p] of plain) { const a = auto.get(id); assert.ok(a != null, id + ' missing from the Auto run'); if (a < p - 6) worse.push(`${id} ${p}% plain, ${a}% Auto`); }
assert.deepEqual(worse, [], 'Auto is worse than the plain hero at: ' + worse.join('; '));
console.log(`PASS Auto at every boss: ${plain.size} rows, none more than 6 points under the plain hero`);
