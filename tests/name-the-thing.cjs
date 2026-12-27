/* Buttons and short labels name the thing they act on (owner, 27 Dec 2026: "name the thing instead of them/it/him").
   Node only: reads every short piece of text in js/ and fails on one that ends in, or opens with, a word standing in for a
   thing nobody has named. A line of speech, or one that names the thing first, is outside it. */
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'js');
const LABEL = /^(?!Got it)[A-Z][a-z’]+(?: [a-z’]+){0,2} (?:it|them|him|her)(?: (?:out|on|up|down|away|back|now|first|here|loose|open|again|standing|yourself|too|as well|with you|at home))*$/;
/* each stands under or beside the thing's own name, or is a title or a line in a story */
const FINE = new Set(['Try it now']);
/* speech, stories and drawings: people may say "it" once they've named the thing */
const SPEECH = /^(hand_|pixel_|lore|folk|supper_|show_letters|orders_data|quest_people|quest_story|story|adventures|villains|minibosses|mastery_guilds|commission_data|ladder_stories|champions_data|decor|chart_data|treatises|hunt_tiers_data|barber|wardrobe|noncombat_ladders|data)/;
const bad = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js') && !SPEECH.test(f))) {
  /* comments are blanked, line for line, so only the game's own words are read */
  const src = fs.readFileSync(path.join(dir, f), 'utf8'), code = src.replace(/\/\*[^]*?\*\//g, c => c.replace(/[^\n]/g, ' '));
  const seen = (text, at) => { const t = text.trim(); if (LABEL.test(t) && !FINE.has(t)) bad.push(`${f}:${src.slice(0, at).split('\n').length} "${t}"`); };
  for (const m of code.matchAll(/(['"`])([A-Z][^'"`\n<>{}$]{2,44})\1/g)) seen(m[2], m.index);
  for (const m of code.matchAll(/>([A-Z][^<>{}$'"`\n]{2,44})</g)) seen(m[1], m.index);
}
const list = [...new Set(bad)];
if (list.length) { console.error('Name the thing on these labels:\n  ' + list.join('\n  ')); process.exit(1); }
/* the helpers the names come from */
global.window = global; const util = fs.readFileSync(path.join(dir, 'util.js'), 'utf8');
for (const h of ['DQ.nameOr =', 'DQ.siteName =']) if (!util.includes(h)) { console.error('missing ' + h); process.exit(1); }
console.log('name-the-thing: every button and short label names its thing');
