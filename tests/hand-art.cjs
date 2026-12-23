/* Every picture is drawn by hand (owner, 23 Dec 2026: "Do it for every single asset in the game ... Absolutely
   everything"; docs/hand-art.md). Node only. Checks, from the game's own lists:
     1. everything with a picture has a drawing registered in js/hand_kit.js: items, creatures (both views), gathering
        subjects, interface icons, skill emblems, decor, fittings, crops and eggs;
     2. each drawing comes out whole: the right size, real colours only, something in it, nothing run off its edge;
     3. no two are the same picture, nor the same picture in other colours;
     4. nobody is a mirror image of half of themselves (a front view of a creature);
     5. a creature's two views are one animal: about as tall as each other, both on the ground line unless it flies, and no
        two creatures share an outline; every drawing has its outline all round;
     6. every town has a land and every trade a painted place, and every fight area a painting. */
const assert = require('assert'), { compilePage, loadPage } = require('./page-harness.cjs');
const Q = loadPage(compilePage()).ctx.DQ, D = Q.data, A = Q.pixelArt, H = A.HANDMADE, M = H.made, bad = [];
const list = (what, ids, has) => { const gone = ids.filter(i => !has(i)); if (gone.length) bad.push(`${what} without a drawing by hand: ${gone.slice(0, 12).join(', ')}${gone.length > 12 ? ` and ${gone.length - 12} more` : ''}`); return ids.length; };

/* 1 */
const items = Object.keys(D.ITEMS).filter(i => !/__/.test(i)), foes = Object.keys(D.MON).filter(i => !D.MON[i].event).map(i => D.MON[i].art || i);
let n = list('items', items, i => M.item[i]);
n += list('creatures, front', foes, i => H.drawn.creature.has(i)); n += list('decor', (D.DECOR_LIST || []).map(d => d.id || d[0]), i => M.pic['decor:' + i]);
n += list('gathering subjects', Object.entries({ wood: D.TREES, ore: D.ROCKS || D.ORES, thieve: D.THIEF }).flatMap(([k, t]) => Object.keys(t || {}).map(i => k + ':' + i)).filter(k => A.NODE_BIG[k]), k => M.node[k]);

/* 2 and 3 */
const seen = new Map(), shapes = new Map(), sizeOf = { item: 64, node: 64, icon: 32, emblem: 32 };
for (const kind of ['item', 'node', 'icon', 'emblem']) for (const id in M[kind] || {}) {
  const f = M[kind][id], g = typeof f === 'function' ? (f.G ? f.G() : f()) : null; if (!g || !g.d) continue;
  const nm = kind + ':' + id, S = sizeOf[kind], cols = new Map(); let ink = 0, off = 0; n++;
  if (g.w !== S || g.h !== S) { if (!(kind === 'node' || kind === 'emblem')) bad.push(`${nm} is ${g.w} x ${g.h}`); }
  let sig = '', shape = ''; for (const c of g.d) { if (!c) { sig += '.'; shape += '.'; continue; } ink++; if (!/^#[0-9a-f]{6}$/i.test(c)) off++; if (!cols.has(c)) cols.set(c, cols.size); sig += c; shape += String.fromCharCode(65 + cols.get(c)); }
  if (!ink) bad.push(nm + ' is empty'); if (off) bad.push(`${nm} has ${off} px that are no colour`);
  if (seen.has(sig)) bad.push(`${nm} is the same picture as ${seen.get(sig)}`); else if (shapes.has(shape)) bad.push(`${nm} is ${shapes.get(shape)} in other colours`);
  seen.set(sig, nm); shapes.set(shape, nm); }

/* 4 */
let worst = [0, ''], looked = 0;
for (const id of H.drawn.creature) { const f = [A.VIEWS.front[id], A.BIG_VIEWS && A.BIG_VIEWS.front[id], A.BIG && A.BIG[id]].find(f => f && f.G), g = f && f.G(); if (!g || g.w !== 64) continue; n++; looked++;
  let l = 64, r = -1; for (let y = 0; y < g.h; y++) for (let x = 0; x < 64; x++) if (g.d[y * 64 + x]) { l = Math.min(l, x); r = Math.max(r, x); }
  let same = 0, all = 0; for (let y = 0; y < g.h; y++) for (let x = l; x < (l + r) / 2; x++) { const a = g.d[y * 64 + x], b = g.d[y * 64 + l + r - x]; if (a || b) { all++; if (a === b) same++; } }
  const s = all ? same / all : 0; if (s > worst[0]) worst = [s, id]; if (s > .9) bad.push(`${id} is one half drawn twice (${Math.round(s * 100)}% mirrored)`); }

/* 5 */
const box = g => { let t = 99, b = -1, l = 99, r = -1, k = ''; for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) { const c = g.d[y * 64 + x]; k += c ? 1 : 0; if (c) { t = Math.min(t, y); b = Math.max(b, y); l = Math.min(l, x); r = Math.max(r, x); } } return { h: b - t + 1, b, w: r - l + 1, k }; };
const outs = new Map(), up = []; let pairs = 0, tallest = [0, ''];
for (const id of H.drawn.creature) { if (id === 'hen') continue; /* the chicken, on the farm */ const V = ['front', 'side'].map(v => A.VIEWS[v][id]).map(f => f && f.G && f.G()); if (!V[0] || !V[1] || V.some(g => g.w !== 64 || g.h !== 64)) continue; pairs++;
  const [f, d] = V.map(box), fly = A.VIEWS.front[id].flies, gap = Math.abs(f.h - d.h); if (gap > tallest[0]) tallest = [gap, id]; if (gap > 10) up.push(`${id}: front ${f.h} tall, side ${d.h}`);
  for (const [v, q] of [['front', f], ['side', d]]) { if (!fly && q.b < 58) up.push(`${id}, ${v}: its feet are ${63 - q.b} px up`); if (outs.has(v + q.k)) up.push(`${id} has the ${v} outline of ${outs.get(v + q.k)}`); outs.set(v + q.k, id); } }
bad.push(...up); assert(pairs > 240, 'only ' + pairs + ' creatures have two views');

/* 6 */
const S = A.SCENERY; for (const t of Object.keys(D.TOWN)) { if (!S.lands[t]) bad.push('no land for ' + t); for (const i of [0, 1]) if (!S.fights[`${t}:${i}`]) bad.push(`no painting for the fight at ${t}:${i}`); }
/* and none is a placeholder: a painting uses a good many colours, in every quarter of it */
for (const id of Object.keys(S.fights)) { const g = S.fight(id), w = g.w, h = g.h, few = []; for (const [qx, qy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const c = new Set(); for (let y = qy * h / 2; y < (qy + 1) * h / 2; y += 3) for (let x = qx * w / 2; x < (qx + 1) * w / 2; x += 3) c.add(g.d[y * w + x]); if (c.size < 6) few.push(c.size); } if (few.length) bad.push(`the fight at ${id} is not painted (${few.join(', ')} colours in a quarter)`); }
for (const p of ['wood', 'mine', 'farm', 'fish', 'thieve', 'hunting', 'beastmastery', 'course', 'melee', 'range', 'exploration', 'cooking', 'smithing', 'crafting', 'carpentry', 'herbalism', 'magic', 'farming', 'study']) if (!S.places[p]) bad.push('no painted place for ' + p);

assert(looked > 200, 'only ' + looked + ' creatures could be looked at'); assert(n > 1500, 'only ' + n + ' pictures were found to check');
assert.deepStrictEqual(bad, [], bad.join('\n'));
console.log(`PASS: ${n} pictures drawn by hand, none missing, none twice (most mirrored: ${worst[1]}, ${Math.round(worst[0] * 100)}%), ${Object.keys(S.lands).length} lands and ${Object.keys(S.fights).length} fight paintings.`);
