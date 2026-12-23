/* Writing pass, area 5: notes and messages (owner, 20 Dec 2026). The toasts, side notes and Welcome Back keep the
   rules the pass settled: no epic register, a closed road names both ways through, a companion's level is its bond,
   the cottage is a cottage (the towns' houses are houses), and refusals say what to do in plain words.
   Node only: reads the scripts as text. node tests/note-lines.cjs */
const fs = require('fs'), path = require('path'), assert = require('node:assert/strict');
const dir = path.join(__dirname, '..', 'js'), src = Object.fromEntries(fs.readdirSync(dir).filter(f => f.endsWith('.js')).map(f => [f, fs.readFileSync(path.join(dir, f), 'utf8')]));
const all = Object.values(src).join('\n');
const gone = [
  [/^(?!\s*\/\*|\s*\/\/|.*\bwho is buying up).*the realm/im, 'no epic register: "the realm"'],
  [/realm’s history/, 'no epic register'],
  [/Mossbarrow, past Grubnash/, 'a closed road names both ways through'],
  [/'The livestock trader is in Mossbarrow'/, 'a closed road names both ways through'],
  [/'That road (is not|isn’t) open yet', true/, 'a closed road names both ways through'],
  [/reached level \$\{after\}!/, 'a companion levels its bond'],
  [/Beast bonuses are stronger/, 'a companion levels its bond'],
  [/You own a house!/, 'the cottage is called a cottage'],
  [/Your barn is as big as it gets/, 'there is no barn; there are pens'],
  [/Merchant’s ward protects/, 'say what the ward does'],
  [/already acquired/, 'plain words'],
  [/Farming is not unlocked yet/, 'refusals say what to do'],
  [/Learn \$\{s\.name\}\. Speak to/, 'no skill waits on a quest'],
  [/the count on the Now card \(top left\), or the arrow on any card/, 'say only what is true'],
  [/Village and other progress/, 'the place is Town'],
];
for (const [re, why] of gone) assert.ok(!re.test(all), `${why}: ${re}`);
assert.match(src['engine.js'], /That road isn’t open yet\. Beat \$\{boss\.boss\.short\} or finish restoring \$\{prev\.name\}\./);
assert.match(src['engine.js'], /can teach you \$\{s\.name\}\./);
console.log('PASS notes and messages keep the area 5 wording rules');
