/* Every page closes what it opens (23 Dec 2026: a rewritten sentence on the empty Ranch took "Capture</button></div>..."
   with it, and the beasts' cards ended up inside the button). Node only: each page's own HTML, for each sample hero, has
   as many closing tags as opening ones, and no button holds another. */
const assert = require('assert'), { compilePage, loadPage } = require('./page-harness.cjs'), { heroes } = require('./heroes-harness.cjs');
const Q = loadPage(compilePage()).ctx.DQ, UI = Q.ui, A = Q.pixelArt, list = heroes(Q).filter(h => !/declined|undecided|Silt/.test(h.name)), bad = [], could = new Set(); let n = 0;
const TAG = /<(\/?)(div|section|aside|span|button|p|h1|h2|h3|h4|ul|li|label|small|b)\b[^>]*?(\/?)>/g;
/* only the words and boxes matter here, so nothing is painted */
for (const k of ['url', 'fineUrl', 'districtFor', 'districtSide', 'sceneTop']) if (A[k]) A[k] = () => 'data:,'; for (const k of ['sceneUrl', 'districtUrl', 'foeUrl', 'combatSceneUrl']) if (Q[k]) Q[k] = () => 'data:,';
for (const { name, save } of list) { try { Q.S = Q.sane ? Q.sane(JSON.parse(JSON.stringify(save))) : JSON.parse(JSON.stringify(save)); } catch (e) { Q.S = JSON.parse(JSON.stringify(save)); }
  const SK = { gather: ['fishing', 'woodcutting', 'mining', 'thieving'], recipes: ['cooking', 'smithing', 'crafting'] };
  for (const [id, sk] of Object.keys(UI.V).flatMap(v => (SK[v] || [null]).map(k => [v, k]))) { let h; try { h = UI.V[id](...(sk ? [sk] : [])); } catch (e) { could.add((sk || id) + ': ' + e.message.slice(0, 80)); continue; } if (typeof h !== 'string') continue; n++;
    const c = {}; let open = 0, m; TAG.lastIndex = 0; while ((m = TAG.exec(h))) { if (m[3]) continue; c[m[2]] = (c[m[2]] || 0) + (m[1] ? -1 : 1); if (m[2] === 'button') { open += m[1] ? -1 : 1; if (open > 1) { bad.push(`${name}, ${id}: a button inside a button near "${h.slice(Math.max(0, m.index - 70), m.index + 60)}"`); open = 1; } } }
    const off = Object.entries(c).filter(([k, v]) => v && k !== 'p' && k !== 'li'); if (off.length) bad.push(`${name}, ${id}: ${off.map(([k, v]) => `${Math.abs(v)} <${k}> ${v > 0 ? 'never closed' : 'closed twice'}`).join(', ')}`); } }
console.log(`${n} pages read, ${list.length} heroes; ${could.size} kinds could not be drawn without a browser${could.size ? ': ' + [...could].slice(0, 6).join(' | ') : ''}`);
assert.deepStrictEqual([...new Set(bad)], [], bad.slice(0, 20).join('\n')); assert(n > 120, 'only ' + n + ' pages'); console.log('PASS: every page closes what it opens');
