/* How long each guild quest takes (programme step 4, 24 Dec 2026): every objective of the 42 is done on the real engine by a
   hero at 99 in that skill (scripts/sim-guilds.cjs) and can be finished; no quest takes more than about two hours, the
   ancient tree and the deep shaft their three; and what the save remembers of a joining task (Q.guildPrior) is what the
   task itself would have counted, or a little under (the field guide counts a double catch once). The work is split over three runs of the measurer. */
const assert = require('node:assert/strict'), { execFile } = require('node:child_process'), path = require('node:path');
if (process.argv[2]) { const { measure } = require('../scripts/sim-guilds.cjs'); process.stdout.write(JSON.stringify(measure(process.argv.slice(2)).map(r => ({ ...r, never: !Number.isFinite(r.hours), parts: r.parts.map(p => ({ label: p.o.label, ev: p.o.ev, n: p.n, prior: p.prior, why: p.why })) })))); process.exit(0); }
const SETS = [['fishing', 'woodcutting', 'mining', 'thieving', 'farming', 'cooking'], ['smithing', 'crafting', 'magic', 'research', 'melee', 'defence', 'ranged'], ['hunting', 'exploration', 'herbalism', 'enchanting', 'carpentry', 'sailing', 'beastmastery', 'athletics']];
const run = set => new Promise((ok, no) => execFile(process.execPath, [path.resolve(__filename), ...set], { encoding: 'utf8', maxBuffer: 1 << 26 }, (e, out, err) => e ? no(Error(err || e.message)) : ok(JSON.parse(out))));
(async () => { const rows = (await Promise.all(SETS.map(run))).flat();
assert.equal(rows.length, 42); const LONG = new Set(['guild_woodcutting_specialist', 'guild_mining_specialist']); let total = 0, compared = 0;
if (process.env.SHOW) for (const r of rows) for (const p of r.parts) if (p.prior != null) console.log(`${p.label}: quest ${p.n}, save ${p.prior}`);
for (const r of rows) { assert.ok(!r.never, `${r.id} can be finished: ${r.parts.map(p => p.why).filter(Boolean).join('; ')}`); total += r.hours;
  assert.ok(r.hours <= (LONG.has(r.id) ? 3.1 : 2.2), `${r.id} takes ${r.hours.toFixed(1)} hours`);
  for (const p of r.parts) if (p.prior != null) { compared++; assert.ok(p.n > 0 && p.prior <= p.n * 1.2 + 2 && p.prior >= p.n * .6 - 2, `${p.label}: the quest counted ${p.n}, the save remembers ${p.prior}`); } }
assert.ok(compared >= 24, `${compared} joining tasks compared with the save`); assert.ok(total < 45, `all 42 take ${Math.round(total)} hours`);
console.log(`PASS 42 guild quests, ${Math.round(total)} hours in all, the longest ${Math.max(...rows.map(r => r.hours)).toFixed(1)}; ${compared} joining tasks agree with the save's own counts`);
})().catch(e => { console.error(e); process.exit(1); });
