/* Every hook a later script wraps still has a caller in the game (owner, 22 Dec 2026). Six files kept adding lines to
   UI.returnExtras after the one screen that showed them stopped asking for it, so Welcome Back quietly lost six sections.
   A wrapped hook is a function on DQ or DQ.ui that one file saves ("const x0 = UI.name") and then replaces; somewhere in
   js/ or index.html something must still call it by name, or hand it on as a value. Node only. */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const files = [...html.matchAll(/<script[^>]*src="js\/([^"?]+)/g)].map(m => m[1]);
assert.ok(files.length > 100, 'the scripts are read from index.html');
/* comments and strings of prose must not count as callers */
const strip = s => s.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/(^|[^:'"`\\])\/\/[^\n]*/g, '$1');
const src = Object.fromEntries(files.map(f => [f, strip(fs.readFileSync(path.join(root, 'js', f), 'utf8'))]));
const OBJ = '(?:window\\.)?(?:UI|U|DQ\\.ui|Q\\.ui|DQ|Q)';
const wrapped = new Map();
for (const [f, s] of Object.entries(src)) {
  for (const m of s.matchAll(new RegExp(`(?:const|let|var|,)\\s*([A-Za-z_$][\\w$]*)\\s*=\\s*${OBJ}\\.([A-Za-z_$][\\w$]*)\\s*(?=[;,\\n])`, 'g'))) {
    const name = m[2]; /* replaced by a function, not a plain value such as the chosen tab */
    if (!new RegExp(`${OBJ}\\.${name.replace(/\$/g, '\\$')}\\s*=\\s*(?:async\\s*)?(?:function\\b|\\([^=]*\\)\\s*=>|[\\w$]+\\s*=>)`).test(s)) continue;
    wrapped.set(name, [...(wrapped.get(name) || []), f]);
  }
}
assert.ok(wrapped.size > 60, `the wrapped hooks are found (${wrapped.size})`);
const all = Object.values(src).join('\n') + html;
const dead = [];
for (const [name, by] of wrapped) {
  const n = name.replace(/\$/g, '\\$');
  const called = new RegExp(`\\.${n}\\s*(?:\\?\\.)?\\s*\\(`).test(all);
  /* handed on: DQ.on('x', UI.name), [UI.name], cond ? UI.name : y, ({ name } = UI) */
  const passed = new RegExp(`[(\\[,:?]\\s*${OBJ}\\.${n}\\s*[,)\\]:]`).test(all) || new RegExp(`\\{[^{}=;]*\\b${n}\\b[^{}=;]*\\}\\s*=\\s*${OBJ}\\b`).test(all);
  if (!called && !passed) dead.push(`${name} (wrapped in ${[...new Set(by)].join(', ')})`);
}
assert.deepEqual(dead, [], 'a wrapped hook nothing calls: ' + dead.join('; '));
console.log(`hook-callers: ${wrapped.size} wrapped hooks, each still called; ok`);
