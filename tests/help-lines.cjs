/* node tests/help-lines.cjs: the writing pass over help and first visits (owner, 20 Dec 2026, area 10). Help speaks
   to the player as "you", each guide says what is true of its skill now, and Exploration and Herbalism keep one
   source for their words (no late override in js/crosslinks.js). */
const fs = require('node:fs'), path = require('node:path');
const src = n => fs.readFileSync(path.join(__dirname, '../js', n + '.js'), 'utf8');
const onb = src('onboarding'), cross = src('crosslinks'), bad = [];
if (/your character/.test(onb)) bad.push('onboarding: "your character" (say "you")');
if (/skillLessons\.(exploration|herbalism)/.test(cross)) bad.push('crosslinks: overrides a lesson; keep the words in onboarding.js');
for (const old of ['walk its observations', 'Look at the next region on the map', 'Buy your home first', 'Buy a home,', 'Every victory helps you learn',
  'Each new entry makes you quicker at it', 'Runes lets you make', 'Speed, Dodge and Recovery help in fights', 'Equip a bow to fight from a distance'])
  if (onb.includes(old)) bad.push(`onboarding: "${old}"`);
for (const need of ["exploration:{title:'Exploration',text:'Survey a town", "goal:'Survey Withy Green", "The stronger potions open as your level grows", "The Runes tab makes Arcane runes"])
  if (!onb.includes(need)) bad.push(`onboarding: missing "${need}"`);
if (bad.length) { console.error('FAIL help-lines\n  ' + bad.join('\n  ')); process.exit(1); }
console.log('PASS help-lines: Help and first visits say what is true, to you');
