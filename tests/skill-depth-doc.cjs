/* node tests/skill-depth-doc.cjs: docs/skill-depth.md's step tables match the game's data (13 Dec 2026). The tables
   are written by scripts/document-depth.cjs from D.DEPTH and D.DEPTH_REWARDS; this runs it in --check mode, and checks
   that Defence and Health, attributes with no depth, have no tables. */
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs'), path = require('node:path');
const run = spawnSync(process.execPath, [path.join(__dirname, '..', 'scripts', 'document-depth.cjs'), '--check'], { encoding: 'utf8' });
assert.equal(run.status, 0, (run.stderr || run.stdout).trim());
const doc = fs.readFileSync(path.join(__dirname, '..', 'docs', 'skill-depth.md'), 'utf8');
assert.doesNotMatch(doc, /^### (Defence|Health)$/m, 'no step tables for Defence or Health');
console.log('PASS docs/skill-depth.md step tables match D.DEPTH and D.DEPTH_REWARDS; none for Defence or Health');
