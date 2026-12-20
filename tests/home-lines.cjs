/* Writing pass, area 7: home and town screens (owner, 20 Dec 2026). Home's next step, the room's labels, the boss
   checklist and the Town projects card keep the pass's words: a hand-in says Claim reward, odds read "Your odds: about
   N% wins", a restoration is finished (never "completed" as a project), the place is a town, and the room's labels name
   the page they open. Node only: reads the scripts as text. node tests/home-lines.cjs */
const fs = require('fs'), path = require('path'), assert = require('node:assert/strict');
const dir = path.join(__dirname, '..', 'js'), all = fs.readdirSync(dir).filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(dir, f), 'utf8')).join('\n');
const gone = [
  [/Claim your victory reward/, 'a hand-in says Claim reward'],
  [/The battle forecast wins/, 'odds read "Your odds"'],
  [/`Forecast: \$\{/, 'odds read "Your odds"'],
  [/Check the forecast on the Combat page/, 'nothing said twice'],
  [/Accepting makes the victory count/, 'plain words'],
  [/to improve your current style/, 'every fight raises Combat'],
  [/'Complete the project'|>Complete project</, 'a restoration is finished'],
  [/Every village project is complete/, 'the place is a town'],
  [/Collect village proceeds|restored village businesses/, 'the place is a town'],
  [/'Bundles complete'/, 'plain words'],
  [/'Bookshelf: the Guide'|'Map of the world'|'Desk: activity and goals'/, 'a room label names its page'],
  [/First victory: \$\{/, 'a first win'],
];
for (const [re, why] of gone) assert.ok(!re.test(all), `${why}: ${re}`);
assert.match(all, /label: 'Bookshelf: Field guide'/);
assert.match(all, /Your odds: about \$\{Math\.round\(f\.winRate \* 100\)\}% wins/);
console.log('PASS home and town screens keep the area 7 wording rules');
