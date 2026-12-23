/* Writing pass, area 6: creatures and fights (owner, 20 Dec 2026). Every creature's field note is one to three
   sentences and its legend two to four, never the note again (AGENTS.md, Field guide); a mini-boss's or champion's
   note keeps its special and leaves weak spots to the Weak points entry; no epic register; a first win's title starts
   with a capital. Node only. node tests/creature-lines.cjs */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { harness } = require('./engine-harness.cjs');
const { q, load } = harness();
['lore', 'champions_data', 'minibosses', 'beastmastery_data', 'hunt_tiers_data'].forEach(load);
const D = q.data, sentences = s => (String(s || '').match(/[.!?](?=\s|$)/g) || []).length;
const EPIC = /\b(realm|awaits?|destiny|forsaken|doom|eternal|unleash|behold)\b/i;
const bad = [];
const check = (where, id, v, needLegend) => {
  const n = sentences(v.note), l = sentences(v.legend);
  if (n < 1 || n > 3) bad.push(`${where} ${id}: note has ${n} sentences`);
  if (needLegend && (l < 2 || l > 4)) bad.push(`${where} ${id}: legend has ${l} sentences`);
  if (v.legend && v.legend === v.note) bad.push(`${where} ${id}: legend repeats the note`);
  if (EPIC.test(`${v.note} ${v.legend || ''}`)) bad.push(`${where} ${id}: epic register`);
  if (/[—–]/.test(`${v.note}${v.legend || ''}`)) bad.push(`${where} ${id}: dash`);
};
for (const [id, v] of Object.entries(D.LORE)) check('LORE', id, v, !(D.MYTH_NOTES && D.MYTH_NOTES[id]));
for (const [id, v] of Object.entries(D.TOWER_FLOOR_LORE || {})) check('TOWER', id, v, true);
assert.deepEqual(bad, [], bad.join('\n'));
/* a challenger's weak spots live in the guide's Weak points entry, not its note */
const WEAKLINE = /(bite deep|knock the swagger|rattle him apart|cools it right down|break his guard|bring (her|it) down;|crack the shell|find him;|turn it;|shake it apart|work; stabbing|break its crust|trouble her|stop it;|reach it;|get through his hide)/;
for (const m of D.MONLIST.filter(m => m.mini || m.champ)) assert.ok(!WEAKLINE.test((D.LORE[m.id] || {}).note || ''), `${m.id}: weak spots belong in Weak points`);
const engine = fs.readFileSync(path.join(__dirname, '..', 'js', 'engine.js'), 'utf8');
assert.match(engine, /m\.mini\.short\.charAt\(0\)\.toUpperCase\(\)/, 'a mini-boss win title starts with a capital');
console.log('PASS creature notes, legends and fight titles keep the area 6 rules');
