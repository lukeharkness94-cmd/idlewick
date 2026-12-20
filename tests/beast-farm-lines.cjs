/* Writing pass, area 8: beasts and farm (owner, 20 Dec 2026). Capture explains a try in three short sentences, a
   caught beast goes to your pens, the egg timeline names drills, the farm's captions read as words (Egg every 41s,
   burnt dishes and old bones, 1 down every 30 min) and no dash stands in for a separator. Node only.
   node tests/beast-farm-lines.cjs */
const fs = require('fs'), path = require('path'), assert = require('node:assert/strict');
const dir = path.join(__dirname, '..', 'js'), all = fs.readdirSync(dir).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const gone = [
  [/A good read brings it a stage closer; a bad one sets it back a stage, and it stays/, 'keep it short'],
  [/Keep it as a beast\./, 'say what happens'],
  [/Explore captures/, 'a button names its page'],
  [/'Feed, train and win fights together'/, 'drills, not training sessions'],
  [/ burnt · \$\{fmt\(DQ\.have\('old_bone'\)\)\} bones/, 'words, not tokens'],
  [/makes \$\{pr\.name\.toLowerCase\(\)\} every/, 'words, not tokens'],
  [/toLowerCase\(\)\} - holds/, 'no dash as a separator'],
  [/\$\{nm\} · 30 min`/, 'words, not tokens'],
  [/tracks of a \$\{m\.name/, 'a or an'],
];
for (const [re, why] of gone) assert.ok(!re.test(all), `${why}: ${re}`);
console.log('PASS beasts and farm keep the area 8 wording rules');
