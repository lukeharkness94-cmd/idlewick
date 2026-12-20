/* node tests/people-lines.cjs: the writing pass over people and letters (owner, 20 Dec 2026, area 9). A person's
   note never repeats the role shown under their name, speech breaks off with an ellipsis rather than a dash,
   a question ends in a question mark, and a letter's button names the page it opens. */
const fs = require('node:fs'), path = require('node:path');
const { harness } = require('./engine-harness.cjs');
const { q, load } = harness();
['folk', 'folk_personality'].forEach(load);
const D = q.data, bad = [];
for (const f of D.FOLK) {
  for (const [key, t] of f.notes) {
    if (/—/.test(t)) bad.push(`${f.id} ${key}: dash`);
    if (key === 'meet' && /^[A-Z][a-z]+ of /.test(t) && t.split(/[ .]/)[0].toLowerCase() === f.role.split(' ')[0].toLowerCase()) bad.push(`${f.id}: note repeats the role`);
    if (key === 'meet' && new RegExp('^(A|An) [a-z]+ ' + f.role.split(' ').pop() + ' who', 'i').test(t)) bad.push(`${f.id}: note restates the role`);
  }
  const v = D.FOLK_VOICES[f.id] || {}, L = D.FOLK_LETTERS[f.id] || {};
  for (const t of [].concat(v.offers || [], v.thanks || [], L.hi || [], L.bye || [], L.gossip || [])) if (/—/.test(t)) bad.push(`${f.id}: dash in "${t.slice(0, 40)}"`);
}
if (!/who can argue\?/.test(D.FOLK.find(f => f.id === 'alder').notes[0][1])) bad.push('alder: question mark');
const src = fs.readFileSync(path.join(__dirname, '../js/hearth_letters.js'), 'utf8');
if (/Open Fight/.test(src)) bad.push('letters: Open Fight');
if (/to go\.`/.test(src)) bad.push('letters: goal tip says the count twice');
if (bad.length) { console.error('FAIL people-lines\n  ' + bad.join('\n  ')); process.exit(1); }
console.log('PASS people-lines: notes, voices and letters read cleanly');
