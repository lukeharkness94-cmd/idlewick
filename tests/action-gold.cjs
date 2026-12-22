/* Gold means act now (owner, 7 Dec 2026, restored 22 Dec 2026): on every page, in a fight, on the title and in the
   pop-ups, each button that starts or commits something is gold, no button is green, and nothing you can't press is
   gold. The sweep itself is scripts/audit-colours.cjs, on the mid-game sample hero. */
const { spawnSync } = require('node:child_process');
const path = require('node:path');
const r = spawnSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'audit-colours.cjs')], { encoding: 'utf8', env: { JOBS: '3', ...process.env }, timeout: 540000 });
process.stdout.write(r.stdout || ''); process.stderr.write(r.stderr || '');
if (r.status !== 0) { console.error('action-gold: colours out of place, listed above'); process.exit(1); }
console.log('action-gold: ok');
