/* Nothing in the interface is a dead end (housekeeping, 26 Dec 2026). The whole game is loaded in Node and read as text:
   1. every button the scripts draw (data-do="x") has an action behind it, so none does nothing when it's clicked;
   2. every action and every live figure (UI.DO, UI.B) is still asked for somewhere, so a page that goes takes its
      handlers with it: 60 of them had been left behind by pages replaced since the autumn;
   3. a page (UI.V) drawn again by a later script builds on the one before it, or the one before is a stand-in for when
      that script is left out (STAND_IN), so an old page never sits underneath a new one unseen. Node only. */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const { compilePage, loadPage } = require('./page-harness.cjs');
const root = path.join(__dirname, '..');
const UI = loadPage(compilePage()).ctx.DQ.ui;
const files = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<script[^>]*src="js\/([^"?]+)/g)].map(m => m[1]);
assert.ok(files.length > 100, 'the scripts are read from index.html');
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, x => x.replace(/[^\n]/g, ' '));
const src = Object.fromEntries(files.map(f => [f, strip(fs.readFileSync(path.join(root, 'js', f), 'utf8'))]));
/* the list of button colours names every action, so it is no proof that one is used */
const all = files.filter(f => f !== 'control_language.js').map(f => src[f]).join('\n') + strip(fs.readFileSync(path.join(root, 'index.html'), 'utf8'));

/* 1 */
const drawn = new Set([...all.matchAll(/data-do=\\?["']([a-z][\w]*)\\?["']/gi)].map(m => m[1]));
assert.ok(drawn.size > 250, `the buttons are found (${drawn.size})`);
const mute = [...drawn].filter(k => typeof UI.DO[k] !== 'function');
assert.deepEqual(mute, [], 'a button with nothing behind it: ' + mute.join(', '));

/* 2: named somewhere that isn't its own definition. Two names are put together as the board is drawn (`board${kind}`) */
const JOINED = ['boardguard', 'boardwind'];
const esc = k => k.replace(/\$/g, '\\$');
const used = k => { for (const m of all.matchAll(new RegExp(`(^|[^\\w$])${esc(k)}(?![\\w$])`, 'g'))) { const at = m.index + m[0].length, after = all.slice(at, at + 80), before = all.slice(Math.max(0, m.index - 12), m.index + 1);
  if (/^\s*:/.test(after) && /[,{\s]$/.test(before)) continue; /* { k: ... } */
  if (/^\s*\([^)]*\)\s*\{/.test(after) && /[,{\s]$/.test(before)) continue; /* { k() { ... } } */
  if (/(?:DO|B)\.$/.test(before) && /^\s*=(?!=)/.test(after)) continue; /* DO.k = ... */
  return true; } return false; };
const idle = [...Object.keys(UI.DO), ...Object.keys(UI.B)].filter(k => k !== 'noop' && !JOINED.includes(k) && !used(k));
assert.deepEqual(idle, [], 'an action or live figure nothing asks for: ' + idle.join(', '));

/* 3 */
const STAND_IN = { achievements: 'ui_pages.js', beastmastery: 'skills_new.js' };
const first = {}, under = [];
for (const f of files) for (const m of src[f].matchAll(/\bV\.([a-z]\w*)\s*=(?!=)/g)) { const k = m[1];
  const builds = new RegExp(`(?:UI?|DQ\\.ui|Q\\.ui)\\.V\\.${k}\\b(?!\\s*=[^=])`).test(src[f]);
  if (first[k] && first[k] !== f && !builds && STAND_IN[k] !== first[k]) under.push(`${k}: ${first[k]}, then ${f}`); first[k] = first[k] || f; }
assert.ok(Object.keys(first).length > 30, 'the pages are found');
assert.deepEqual(under, [], 'an old page left under a new one: ' + under.join('; '));
console.log(`dead-ends: ${drawn.size} buttons, ${Object.keys(UI.DO).length} actions, ${Object.keys(UI.B).length} live figures and ${Object.keys(first).length} pages, none left over; ok`);
