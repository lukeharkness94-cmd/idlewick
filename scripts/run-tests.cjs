#!/usr/bin/env node
/* Idlewick: run the whole test suite safely and quickly (26 Nov 2026).
   Why: the suite took over an hour one test at a time, and two runs on the same machine broke each other because every
   browser test talked to the one preview server on port 8765 (one run's rebuild or shutdown failed the other's tests).
   This runner builds the game once, serves it from its own page server on a free port (13 Dec 2026: no rebuild per
   request, so a busy machine can't stall the start), points every test at it through IDLEWICK_URL and its own
   SHOT_DIR, and runs several test files at once.

   Usage:
     node scripts/run-tests.cjs                 every test in tests/ (helpers named *harness* are skipped)
     node scripts/run-tests.cjs ui- shop        only files whose names contain one of these words
     node scripts/run-tests.cjs --jobs 2        how many test files at once (default: half the CPU cores, 2 to 4)
     node scripts/run-tests.cjs --timeout 900   seconds before one test file is stopped (default 600)
     node scripts/run-tests.cjs --no-build      skip rebuilding Play Idlewick.html first
     node scripts/run-tests.cjs --no-retry      don't rerun failures by themselves at the end
   Failures are run once more by themselves at the end (some browser tests time animations and fail only on a busy
   machine); one that passes alone is reported as flaky, separately from plain passes. Exit code 0 when nothing
   failed both times. Each test's full output is kept in the run's log folder (printed
   at the start and end); the summary shows the last lines of every failure. Slowest tests start first, using the
   durations remembered from earlier runs on this machine (in the OS temp folder, never in the repository).
   Uses Node built-ins only; the browser tests use Playwright's bundled Chromium unless CHROMIUM_PATH is set. */
const { spawn, spawnSync } = require('node:child_process');
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), http = require('node:http');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2), flag = (name, dflt) => { const i = args.indexOf(name); if (i < 0) return dflt; const v = args[i + 1]; args.splice(i, 2); return v; };
const noBuild = args.includes('--no-build'); if (noBuild) args.splice(args.indexOf('--no-build'), 1);
const noRetry = args.includes('--no-retry'); if (noRetry) args.splice(args.indexOf('--no-retry'), 1);
const cores = os.cpus().length || 2;
const jobs = Math.max(1, +flag('--jobs', Math.min(4, Math.max(2, Math.floor(cores / 2)))));
const timeoutS = +flag('--timeout', 600);
const SLOW = new Set(['ui-effects.cjs', 'polish-purity.cjs', 'real-scale.cjs']); // about 5 minutes alone, over 10 under a full run
const words = args.filter(a => !a.startsWith('--'));
const python = process.platform === 'win32' ? 'py' : 'python3';

const all = fs.readdirSync(path.join(ROOT, 'tests')).filter(f => f.endsWith('.cjs') && !f.includes('harness')).sort();
const excluded = (process.env.EXCLUDE_TESTS || '').split(',').filter(Boolean);
const picked = (words.length ? all.filter(f => words.some(w => f.includes(w))) : all).filter(f=>!excluded.includes(f));
if (!picked.length) { console.error('No tests match ' + words.join(', ')); process.exit(2); }

const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const logDir = path.join(os.tmpdir(), 'idlewick-tests', stamp); fs.mkdirSync(logDir, { recursive: true });
const shotDir = path.join(logDir, 'shots'); fs.mkdirSync(shotDir, { recursive: true });
const timesFile = path.join(os.tmpdir(), 'idlewick-test-times.json');
let times = {}; try { times = JSON.parse(fs.readFileSync(timesFile, 'utf8')); } catch (e) { /* first run on this machine */ }

// Readiness probe: a HEAD request never reads the 9 MB page, so it answers quickly on a busy machine.
const up = url => new Promise(res => { const req = http.request(url, { method: 'HEAD' }, r => { r.resume(); res(r.statusCode === 200); }); req.on('error', () => res(false)); req.setTimeout(60000, () => { req.destroy(); res(false); }); req.end(); });
const fmt = ms => ms >= 60000 ? `${Math.floor(ms / 60000)}m ${Math.round(ms % 60000 / 1000)}s` : `${(ms / 1000).toFixed(1)}s`;

/* the tests' page server (13 Dec 2026): the game is built once above and served as it stands, from this process. The
   old preview.py rebuilt the game on every request for the page, so on a busy machine its first answer could take
   longer than the readiness check allowed and the run never started. "/" is the built page, as preview.py served it;
   every other path is a file under the checkout. */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.cjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg' };
const serve = (req, res) => {
  let rel; try { rel = decodeURIComponent(new URL(req.url, 'http://x').pathname); } catch (e) { res.writeHead(400); res.end(); return; }
  if (rel === '/' || rel === '') rel = '/Play Idlewick.html';
  const file = path.resolve(ROOT, '.' + rel);
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) { res.writeHead(403); res.end(); return; }
  fs.stat(file, (err, st) => {
    const target = !err && st.isDirectory() ? path.join(file, 'index.html') : file;
    fs.readFile(target, (e, body) => {
      if (e) { res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(target).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      res.end(req.method === 'HEAD' ? undefined : body);
    });
  });
};
let server = null; const running = new Set();
const cleanup = () => { for (const c of running) { try { c.kill('SIGKILL'); } catch (e) { /* already gone */ } } if (server) { try { server.close(); } catch (e) { /* already gone */ } } };
process.on('SIGINT', () => { cleanup(); process.exit(130); }); process.on('SIGTERM', () => { cleanup(); process.exit(143); });

(async () => {
  const t0 = Date.now();
  if (!noBuild) { const b = spawnSync(python, ['scripts/package-game.py'], { cwd: ROOT, encoding: 'utf8' }); if (b.status !== 0) { console.error('Build failed:\n' + b.stdout + b.stderr); process.exit(2); } }
  if (!fs.existsSync(path.join(ROOT, 'Play Idlewick.html'))) { console.error('No Play Idlewick.html to test: run without --no-build'); process.exit(2); }
  server = http.createServer(serve); server.keepAliveTimeout = 0;
  const port = await new Promise((res, rej) => { server.once('error', rej); server.listen(0, '127.0.0.1', () => res(server.address().port)); });
  const base = `http://127.0.0.1:${port}/`;
  if (!(await up(base))) { console.error(`The page server did not answer on port ${port}`); cleanup(); process.exit(2); }
  console.log(`Idlewick tests: ${picked.length} files, ${jobs} at a time, preview ${base}\nLogs: ${logDir}\n`);

  /* slowest first, so the run doesn't end waiting on one long test */
  const queue = [...picked].sort((a, b) => (times[b] || 30000) - (times[a] || 30000));
  const results = [];
  const runOne = file => new Promise(res => {
    const start = Date.now(), out = fs.openSync(path.join(logDir, file + '.txt'), 'w');
    const env = { ...process.env, IDLEWICK_URL: base, SHOT_DIR: shotDir };
    const child = spawn(process.execPath, [path.join('tests', file)], { cwd: ROOT, env, stdio: ['ignore', out, out] }); running.add(child);
    /* files that run long alone get twice the limit (ui-effects ran 11 min alone on 20 Dec 2026) */
    let timedOut = false; const timer = setTimeout(() => { timedOut = true; child.kill('SIGKILL'); }, timeoutS * (SLOW.has(file) ? 2 : 1) * 1000);
    child.on('exit', code => { clearTimeout(timer); running.delete(child); fs.closeSync(out); const ms = Date.now() - start; times[file] = ms;
      const ok = code === 0 && !timedOut; results.push({ file, ok, ms, timedOut, code });
      console.log(`${ok ? 'pass' : 'FAIL'}  ${file.padEnd(40)} ${fmt(ms).padStart(8)}${timedOut ? '  (timed out)' : ''}   [${results.length}/${picked.length}]`); res(); });
  });
  const workers = Array.from({ length: Math.min(jobs, queue.length) }, async () => { while (queue.length) await runOne(queue.shift()); });
  await Promise.all(workers);
  /* a few browser tests time animations and pop-ups and can fail only because the machine is busy: each failure is run
     once more by itself; one that then passes is reported as flaky, never silently counted as a plain pass */
  const firstFails = results.filter(r => !r.ok).map(r => r.file), flaky = [];
  if (firstFails.length && !noRetry) {
    console.log(`\nRunning ${firstFails.length} failure${firstFails.length > 1 ? 's' : ''} again, one at a time:`);
    for (const file of firstFails) { const before = results.findIndex(r => r.file === file), old = results.splice(before, 1)[0];
      fs.renameSync(path.join(logDir, file + '.txt'), path.join(logDir, file + '.first-try.txt'));
      await runOne(file); const now = results[results.length - 1]; if (now.ok) { now.flaky = true; flaky.push(file); } else now.firstTry = old; }
  }
  cleanup();
  try { fs.writeFileSync(timesFile, JSON.stringify(times)); } catch (e) { /* durations are only an ordering hint */ }

  const failed = results.filter(r => !r.ok).sort((a, b) => a.file.localeCompare(b.file));
  const summary = `${results.length - failed.length - flaky.length} passed, ${flaky.length} flaky (failed alongside others, passed alone), ${failed.length} failed, in ${fmt(Date.now() - t0)} (${jobs} at a time).`;
  console.log('\n' + summary); if (flaky.length) console.log('Flaky: ' + flaky.join(', ') + `  (first-try output: *.first-try.txt in the log folder)`);
  try { fs.writeFileSync(path.join(logDir, 'summary.txt'), [summary, ...results.map(r => `${r.ok ? (r.flaky ? 'flaky' : 'pass') : 'FAIL'}\t${r.file}\t${fmt(r.ms)}`)].join('\n') + '\n'); } catch (e) { /* the console has it */ }
  for (const r of failed) { const text = fs.readFileSync(path.join(logDir, r.file + '.txt'), 'utf8').trim().split('\n').filter(l => !/^\s+at /.test(l)); console.log(`\n--- ${r.file}${r.timedOut ? ` (stopped after ${timeoutS}s)` : ` (exit ${r.code})`}\n` + text.slice(-12).join('\n')); }
  console.log(`\nFull output: ${logDir}`);
  process.exit(failed.length ? 1 : 0);
})().catch(e => { console.error(e); cleanup(); process.exit(2); });
