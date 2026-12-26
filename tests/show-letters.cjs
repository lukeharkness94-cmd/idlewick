/* Letters that notice what is on show (js/show_letters.js; owner, 26 Dec 2026). Node only.
   1 every person has at least one line, every line is one person's, names a thing and a place, keeps docs/voices.md
   2 every line reads with every thing it could be about: no gaps, no capital left in the middle, no cameo's long name
   3 one letter in three at most, each thing mentioned once, each line used once; the closest line is chosen first
   4 a lodger writes about what hangs over their own table, only that
   5 nothing on show, no such letter; none in a forecast; no coins, items or XP come with it */
const assert = require('node:assert/strict'), { compilePage, loadPage } = require('./page-harness.cjs');
const Q = loadPage(compilePage()).ctx.DQ, D = Q.data, L = D.SHOW_LETTERS; Q.save = () => true; if (Q.ui) Q.ui.render = () => {};
/* 1 */
assert.deepEqual([...new Set(L.map(l => l.who))].sort().join(), D.FOLK.map(f => f.id).sort().join(), 'all 34 people have something to say'); assert.equal(new Set(L.map(l => l.id)).size, L.length); assert.equal(new Set(L.map(l => l.text)).size, L.length);
for (const l of L) { assert.ok(l.text.includes('{at}'), l.id + ' says where'); if (!l.about.includes(':')) assert.ok(l.text.includes('{it}'), l.id + ' says what'); assert.ok(!/[—–"']/.test(l.text), l.id + ': no dashes, no straight quotes'); assert.ok(l.text.length < 330, l.id + ' is short: ' + l.text.length);
  if (['corwen', 'piers', 'orrin', 'warden', 'hrod'].includes(l.who)) assert.ok(!/\b(I’m|I’ve|don’t|didn’t|can’t|won’t|it’s|that’s|you’ve|doesn’t|I’d|there’s)\b/i.test(l.text), l.id + ' never shortens a word'); }
/* 2 */
const mk = (kind, id, name) => ({ key: kind + ':' + id, kind, id, name }), things = [...Object.keys(D.DEPTH_RARE).map(i => mk('find', i, D.ITEMS[i].name)), ...Object.values(D.ITEMS).filter(i => i.type === 'relic').map(i => mk('relic', i.id, i.name)), ...D.CURIOS.map(c => mk('curio', c.id, c.name)),
  ...D.RAIDS.exhibits.map(e => mk('exhibit', e.id, e.name)), ...Object.values(D.MON).filter(m => m.champ).map(m => mk('champ', 'keep_' + m.id, m.champ.keep)), ...D.WINGS.map(w => mk('wing', w.id, w.name + ' medal'))];
for (const x of things) { const it = Q.showCalled(x); assert.ok(/^(the |Edda|Greymuzzle|Spratt|Cinderjaw|Sir Rattlesby)/.test(it) && !/^the (the|a|an) /i.test(it), it);
  for (const l of L.filter(l => l.about === x.key || l.about === Q.showKind(x) || l.about === 'any')) for (const [at, lodger] of [['shelf:0'], ['house:hollow'], ['house:saltmere', true]]) { const t = Q.showSay(l, x, at, lodger); assert.ok(!/[{}]|undefined|\bnull\b| {2}/.test(t), l.id + ': ' + t); } }
for (const about of new Set(L.map(l => l.about).filter(a => a.includes(':')))) assert.ok(about.startsWith('trophy:') ? D.TOWNS.some(t => t.boss === about.slice(7)) : about.startsWith('fitting:') || things.some(x => x.key === about), about + ' exists');
for (const t of D.TOWNS) assert.ok(L.some(l => l.about === 'trophy:' + t.boss), t.name + '’s boss gets a mention');
/* a cameo is named for the person who lost it, or the place it was lost (26 Dec 2026: "Tollkeeper's cottage lost cameo") */
{ const cam = Object.keys(D.DEPTH_RARE).map(i => D.ITEMS[i].name).filter(n => /cameo/i.test(n)); assert.ok(cam.length > 20); for (const n of cam) assert.match(n, /^(Lost cameo from the [a-z’ -]+|[A-Z][a-z]+(?: [a-z]+)*’s lost cameo)$/, n);
  assert.ok(cam.includes('Farmer’s lost cameo') && cam.includes('Lost cameo from the tollkeeper’s cottage'), cam.slice(0, 4).join()); }
/* 3 */
Q.folkMet = () => D.FOLK; const M = Q.S.museum = { got: {}, wings: {}, curios: {}, gifts: {} }; Q.S.letters = { list: [], played: 0, next: 1e9 }; Q.S.show = { shelf: [null, null, null, null], had: [] };
const write = () => { const l = Q.letterWrite({ force: true, quiet: true }); l.read = true; return l; };
for (let i = 0; i < 3; i++) assert.notEqual(write().kind, 'show', 'nothing on show, nothing said');
['d:rare_fish_shrimp', 'x:star', 'd:rare_mine_copper', 'd:legend_cooking'].forEach((k, i) => (M.got[k] = 1e12 + i)); Q.S.show.shelf = ['find:rare_fish_shrimp', 'curio:star', 'find:rare_mine_copper', 'find:legend_cooking'];
const coins = Q.S.coins, inv = JSON.stringify(Q.S.inv || Q.S.items || {}), run = []; for (let i = 0; i < 20; i++) run.push(write()); const said = run.filter(l => l.kind === 'show');
assert.equal(said.length, 4, 'each of the four gets one letter'); assert.equal(new Set(said.map(l => l.thing)).size, 4); assert.equal(new Set(said.map(l => l.line)).size, 4); run.forEach((l, i) => { if (l.kind === 'show') assert.ok(!run.slice(Math.max(0, i - 2), i).some(x => x.kind === 'show'), 'one in three at most'); });
assert.equal(said[0].from, 'merrow', 'the line for that very thing first: ' + said[0].line); assert.ok(['ilsa', 'piers'].includes(said.find(l => l.thing === 'find:rare_fish_shrimp').from), 'a fish from somebody who knows fish'); assert.equal(Q.S.coins, coins); assert.equal(JSON.stringify(Q.S.inv || Q.S.items || {}), inv);
/* only somebody you know writes */
Q.folkMet = () => D.FOLK.filter(f => f.id === 'mabel'); M.got['d:rare_wood_oak'] = 2e12; Q.S.show.shelf[0] = 'find:rare_wood_oak'; { const n = Q.showNotice(['mabel'], Q.S.letters.list); assert.equal(n && n.from, 'mabel'); assert.equal(Q.showNotice([], Q.S.letters.list), null); }
/* 4 */
Q.S.houses = { saltmere: { at: 0, last: 0, use: 'guest', lodger: 'brannoc', mail: 0, trophy: 'find:rare_mine_gold' }, ironpeak: { at: 0, last: 0, trophy: 'curio:raid' } }; M.got['d:rare_mine_gold'] = 2e12; M.got['x:raid'] = 2e12; Q.S.letters.list = [];
const post = Q.lodgerPost('saltmere'); assert.ok(post && post.thing === 'find:rare_mine_gold' && /on the wall here/.test(post.text), JSON.stringify(post)); assert.ok(Object.keys(post.gift).length, 'with the usual parcel'); post.read = true; const post2 = Q.lodgerPost('saltmere'); assert.ok(!post2.thing, 'once');
/* 5 */
Q.forecasting = true; assert.equal(Q.showNotice(D.FOLK.map(f => f.id), []), null); Q.forecasting = false;
console.log(`PASS letters that notice: ${L.length} lines from 34 people, each thing once, one letter in three at most`);
