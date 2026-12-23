/* node tests/plain-look.cjs: the plain look (owner, 22 Dec 2026: "remove/change anything that might obviously be AI"),
   read from the packaged game, so run scripts/package-game.py first (scripts/run-tests.cjs does). Node only.
   1 the package carries no makers' notes and still holds every script;
   2 no middle dots between facts, no typed sparkles, chevrons or picture characters in what the player reads;
   3 no small capitals: nothing is put into capitals by the stylesheet;
   4 no coloured stripe down one side of a box: a thing is marked by its fill or an edge all round;
   5 the marks the text does use (ticks, crosses, stars, arrows, dots) are drawn in the game's own font;
   6 About says what the game is, and the makers' tools stay out of Settings unless they are asked for. */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const ROOT = path.resolve(__dirname, '..'), page = fs.readFileSync(path.join(ROOT, 'Play Idlewick.html'), 'utf8'), index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const scripts = [...page.matchAll(/<script>\n([\s\S]*?)\n<\/script>/g)].map(m => m[1]), css = [...page.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n').replace(/url\(data:[^)]*\)/g, 'url()');
const lines = (text, re) => text.split('\n').filter(l => re.test(l)).map(l => { const i = l.search(re); return l.slice(Math.max(0, i - 50), i + 50); });

/* 1 */
assert.equal(scripts.length, [...index.matchAll(/<script src="([^":]+)"><\/script>/g)].length, 'every script is in the package');
const js = scripts.join('\n');
for (const [what, re] of [['a note about who asked for what', /\bowner, \d/], ['the name of the tool that wrote it', /\b(codex|chatgpt|claude|copilot)\b/i]]) assert.deepEqual(lines(js + css, re).slice(0, 5), [], 'the package holds ' + what);
assert.ok(!/\/\*/.test(css), 'the stylesheets carry no notes');

/* 2: \u00b7 is the middle dot */
for (const [what, re] of [['a middle dot', /\u00b7/], ['a sparkle', /[\u2726\u2728]/], ['a typed chevron', /[\u2039\u203a\u00bb]/], ['a picture character', /[\u{1F300}-\u{1FAFF}\u2705\u274c]/u], ['"about equal"', /\u2248/]]) assert.deepEqual(lines(js, re).slice(0, 5), [], `the text holds ${what}`);

/* 3 */
assert.deepEqual(lines(css, /text-transform:\s*(uppercase|capitalize)|font-variant(-caps)?:\s*[^;]*small-caps/).slice(0, 5), [], 'no capitals from the stylesheet');
assert.deepEqual(lines(css, /(?<!'Jersey 15',\s?)'Silkscreen'(?!;src|;font-)/).filter(l => !/font-family:\s*'Silkscreen'/.test(l)).slice(0, 5), [], 'nor from a face that has no small letters: Silkscreen only ever stands behind Jersey 15');

/* 4: the dividers and the opening's own boxes are not stripes */
const OK = /\.op-say|\.op-inset|\.op-titlecard|\.page-tabs\{margin-left|\.bar\{|\.chest-moment/;
assert.deepEqual(css.split('\n').filter(l => !OK.test(l) && /(?<![-\w])border-(left|inline-start):\s*[3-9]px solid (?!transparent)|inset [3-9]px 0 (?:0 )?(?:0 )?(?:var|#|color-mix|rgb)/.test(l)).map(l => l.trim().slice(0, 140)), [], 'no side stripes');

/* 5 */
const fonts = fs.readFileSync(path.join(ROOT, 'fonts', 'fonts.css'), 'utf8'), marks = fonts.split('@font-face').filter(f => /IdlewickMarks\.woff2/.test(f));
assert.equal(marks.length, 2, 'the drawn marks stand in for both lettering faces'); for (const f of marks) for (const u of ['U+2713', 'U+2717', 'U+2192', 'U+2665']) assert.ok(f.includes(u), `${u} is drawn`);
assert.ok(fs.statSync(path.join(ROOT, 'fonts', 'IdlewickMarks.woff2')).size > 400);

/* 6 */
assert.ok(!/Everything is a dashboard|generated live|generated score/.test(js)); assert.match(js, /finding out who took their bells/);
const layout = fs.readFileSync(path.join(ROOT, 'js', 'settings_layout.js'), 'utf8'); assert.match(layout, /if\(makers\)helpCards\.push\(card\('Testing & artwork'/, 'the makers’ tools show only when asked for');
console.log('PASS plain look: a package without notes, no dots, sparkles or small capitals, no side stripes, drawn marks, and Settings without the makers’ tools');
