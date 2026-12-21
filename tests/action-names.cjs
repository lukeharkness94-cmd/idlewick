/* Each button action (UI.DO.<name>) has one owner. A later script may wrap an action (it reads the old one first) or
   replace it on purpose (KNOWN); a new feature that reuses a name by accident silently takes over the old button.
   21 Dec 2026: the Notice board's boardopen took the Opening Move's, so choosing one opened the Notice board. */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..');
/* replaced on purpose: Hunting's own ground replaces the combat window's; the board sheet replaces the older tactics sheet */
const KNOWN = { huntground: ['hunt_stalk.js'], tactics: ['combat_board.js', 'combat_journal.js'] };
const files = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<script[^>]*src="js\/([^"?]+)/g)].map(m => m[1]);
assert.ok(files.length > 100, 'the scripts are read from index.html');
const owner = {}, clash = [];
for (const f of files) {
  const src = fs.readFileSync(path.join(root, 'js', f), 'utf8');
  for (const name of new Set([...src.matchAll(/\bDO\.([A-Za-z0-9_$]+)\s*=(?![=>])/g)].map(m => m[1]))) {
    const wraps = new RegExp(`=\\s*(?:\\(?\\s*(?:UI?|DQ\\.ui)\\.DO\\s*&&\\s*)?(?:UI?|DQ\\.ui)\\.DO\\.${name.replace(/\$/g, '\\$')}\\s*[;,)|]`).test(src);
    if (owner[name] && !wraps && !(KNOWN[name] || []).includes(f)) clash.push(`${name}: ${owner[name]}, then ${f}`);
    owner[name] = owner[name] || f;
  }
}
assert.deepEqual(clash, [], 'an action name taken by a second script: ' + clash.join('; '));
console.log(`action-names: ${Object.keys(owner).length} actions, one owner each; ok`);
