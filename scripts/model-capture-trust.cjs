/* Beastmastery Capture's trust loop against the single roll it replaced (owner, 4 Dec 2026; js/beast_capture.js).
   A three-state chain: Wary -> Curious -> Trusting (the trap springs). A good read moves up a stage, a bad one back a
   stage (never below Wary). One bait and one cycle of the same length per try, before and after, so expected baits and
   expected time are both "tries" here. Its kind stays Curious after a capture, so a hero who has learned the answers
   starts each further capture from Curious; the first capture of a species starts from Wary.
     node scripts/model-capture-trust.cjs            the table in docs/beastmastery.md
     node scripts/model-capture-trust.cjs --check    exits 1 if the learned case is not within 10% of before */
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const old = d => clamp(.55 + .025 * d, .35, .9);                 /* the old chance of a try, and the long-run chance now */
const pRight = d => Math.sqrt(old(d)), pWrong = d => pRight(d) / 2;
/* expected tries to the trap from Curious and from Wary when the read at Wary works with w and at Curious with c:
   E_C = 1 + (1 - c) E_W,  E_W = 1 + w E_C + (1 - w) E_W  =>  E_C = 1 / (w c),  E_W = 1 / w + 1 / (w c) */
const fromCurious = (w, c) => 1 / (w * c), fromWary = (w, c) => 1 / w + 1 / (w * c);
/* the same by brute force, to check the algebra: 200,000 captures on a fixed generator */
const sim = (w, c, start) => { let s = 987654321, n = 0; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, N = 200000;
  for (let i = 0; i < N; i++) { let st = start; while (st < 2) { n++; st = rnd() < (st ? c : w) ? st + 1 : Math.max(0, st - 1); } } return n / N; };
const f = x => x.toFixed(2), pc = x => (x >= 0 ? '+' : '') + (x * 100).toFixed(1) + '%';
const rows = [0, 5, 10, 14].map(d => { const r = pRight(d), w = pWrong(d), before = 1 / old(d), learned = fromCurious(r, r);
  return { d, before, r, w, learned, diff: learned / before - 1, first: fromWary(r, r), blind: fromCurious(w, w), blindFirst: fromWary(w, w), mc: sim(r, r, 1) }; });
console.log('| Levels above the beast | Before: chance, tries | Read right / wrong | Now, answers learned: tries | Change | First capture of a species (from Wary) | Wrong answer every time |');
console.log('|---|---|---|---|---|---|---|');
for (const x of rows) console.log(`| ${x.d >= 0 ? '+' + x.d : x.d} | ${Math.round(old(x.d) * 100)}%, ${f(x.before)} | ${(x.r * 100).toFixed(1)}% / ${(x.w * 100).toFixed(1)}% | ${f(x.learned)} | ${pc(x.diff)} | ${f(x.first)} | ${f(x.blind)} |`);
console.log('\nTries = baits = cycles (a try is as long as before). Brute-force check of the learned column: ' + rows.map(x => f(x.mc)).join(', ') + '.');
if (process.argv.includes('--check')) { const bad = rows.filter(x => [0, 10, 14].includes(x.d) && (Math.abs(x.diff) > .10 || Math.abs(x.mc / x.learned - 1) > .02 || !(x.blind > x.learned) || !Number.isFinite(x.blind)));
  if (bad.length) { console.error('FAIL capture trust model', bad); process.exit(1); } console.log('PASS capture trust model: learned answers within 10% of the old tries at +0, +10 and +14; a wrong answer is slower and still finishes.'); }
