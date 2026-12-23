/* node --expose-internals scripts/strip-comments.cjs < files.json > files.json: takes the makers' notes out of the
   packaged game (owner, 22 Dec 2026). The sources keep every comment; only `Play Idlewick.html` loses them. JavaScript is
   read by the parser Node ships (acorn), so a // inside a string or a picture's data is never mistaken for a comment, and
   each file is parsed again and compared with its original before it is used. A file that can't be checked is left as it
   is. scripts/package-game.py calls this; stdin and stdout are { "path": "source" }. */
let acorn = null;
for (const id of ['internal/deps/acorn/acorn/dist/acorn', 'internal/deps/acorn/dist/acorn']) { try { acorn = require(id); break; } catch (e) { /* another Node keeps it elsewhere */ } }

const options = { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true };
/* the program without its positions, for comparing two texts of it */
const shape = src => JSON.stringify(acorn.parse(src, options), (k, v) => k === 'start' || k === 'end' ? undefined : typeof v === 'bigint' ? String(v) : v instanceof RegExp ? String(v) : v);
const WORD = /[\w$]/;
/* cut each [start, end) out of the text: a note alone on its line takes the line with it, any other leaves what kept the
   words on either side apart */
const cut = (src, notes) => { let out = '', at = 0;
  for (const [a, b] of notes) { let s = a, e = b;
    const lineStart = src.lastIndexOf('\n', a - 1) + 1, nl = src.indexOf('\n', b), lineEnd = nl < 0 ? src.length : nl;
    const alone = lineStart >= at && !src.slice(lineStart, a).trim() && !src.slice(b, lineEnd).trim();
    if (alone) { s = lineStart; e = nl < 0 ? src.length : nl + 1; }
    else if (!src.slice(b, lineEnd).trim()) while (s > at && (src[s - 1] === ' ' || src[s - 1] === '\t')) s--;
    out += src.slice(at, s);
    if (!alone) out += src.slice(a, b).includes('\n') ? '\n' : WORD.test(src[s - 1] || '') && WORD.test(src[e] || '') ? ' ' : '';
    at = e; }
  return out + src.slice(at); };
const js = src => { if (!acorn) return src; try { const notes = []; acorn.parse(src, { ...options, onComment: (block, text, start, end) => notes.push([start, end]) });
  const out = cut(src, notes); return shape(out) === shape(src) ? out : src; } catch (e) { return src; } };
/* a stylesheet's notes, stepping over its strings and url(...) */
const css = src => { const notes = [], re = /"(?:[^"\\\n]|\\[\s\S])*"|'(?:[^'\\\n]|\\[\s\S])*'|url\(\s*(?:"(?:[^"\\\n]|\\[\s\S])*"|'(?:[^'\\\n]|\\[\s\S])*'|[^)]*)\s*\)|\/\*[\s\S]*?\*\//g; let m;
  while ((m = re.exec(src))) if (m[0].startsWith('/*')) notes.push([m.index, m.index + m[0].length]);
  return cut(src, notes); };
const html = src => { const notes = [], re = /<!--[\s\S]*?-->/g; let m; while ((m = re.exec(src))) notes.push([m.index, m.index + m[0].length]); return cut(src, notes); };

module.exports = { js, css, html };
if (require.main === module) { let text = ''; process.stdin.setEncoding('utf8'); process.stdin.on('data', d => { text += d; }); process.stdin.on('end', () => {
  const files = JSON.parse(text), out = {}, kept = []; for (const [path, src] of Object.entries(files)) { out[path] = path.endsWith('.css') ? css(src) : path.endsWith('.html') ? html(src) : js(src); if (path.endsWith('.js') && out[path] === src && /\/\*|\/\//.test(src)) kept.push(path); }
  if (kept.length) process.stderr.write(`Kept the notes in ${kept.length} script${kept.length > 1 ? 's' : ''}: ${kept.slice(0, 5).join(', ')}${kept.length > 5 ? '…' : ''}\n`);
  process.stdout.write(JSON.stringify(out)); }); }
