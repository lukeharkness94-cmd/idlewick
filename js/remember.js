/* Idlewick: the world remembers (polish stage 7, owner 28 Nov 2026: "The world remembers"; docs/polish-pass.md). What
   the player has done stays visible in the hearth (js/hearth.js), read from the save and never written to it:
   - the tool rack: the best tool you own of each family hangs on a rail over the window, drawn from its own item art at
     the room's scale; an upgrade swaps it there, and the first time Home shows the new one it catches the light once;
     each opens Tools;
   - the field guide's finished pages: an entry filled to its last entry (five for things you do, six for creatures) is
     pinned as a small sketched page under the window sill, the furthest along first, "+N" for the rest; each opens
     that page of the guide. Only finished entries appear, so nothing locked or unmet is ever named;
   - the goals already done: the last few main-story quests you finished stay on the notice board as faded slips under
     today's note (the note's tooltip names them);
   - the boots by the bookshelf: new at the start, scuffed, worn, patched and worn through as you walk to more towns.
   The decisions and the one layout table are pure functions in js/remember_rules.js (tests/polish-remember.cjs); the
   room's spots never overlap (tests/hearth-overlap.cjs). Nothing here runs in a simulation or a forecast; under calm and
   reduced motion the glint never plays and the rack simply shows the new tool. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, A = Q.pixelArt, S = () => Q.S, R = Q.REMEMBER;
if (!R || !Q.hearthKeep || !A) return;
const INK = '#120a08', brass = '#c8a050', brassLt = '#f4dc8a', mix = A.mix || ((a) => a);
const calm = () => document.documentElement.classList.contains('calm') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const off = () => R.gate({ sim: !!(Q.sim && Q.sim.on), forecasting: !!Q.forecasting }) === 'off';

/* ---------- what the save says ---------- */
const toolsNow = () => R.rackTools(D.TOOLS, Object.fromEntries((D.TOOLS || []).map(([, sk]) => [sk, Q.toolTier ? Q.toolTier(sk) : 0])))
  .filter(t => D.ITEMS[t.id]).map(t => Object.assign(t, { name: D.ITEMS[t.id].name }));
/* the guide's own topics and entries (js/guide_materials.js), so a pin is exactly a page the book shows as finished.
   Cached on the set of finished things (it changes only when an entry finishes, never with each action), and only the
   topics holding one are read. A recipe topic lists every recipe of its skill (Smithing's takes a good part of a second
   to build), so a finished recipe is checked the way the guide checks it instead: heard of if secret, and discovered. */
const pageCache = { sig: null, list: [] };
const pagesNow = () => { if (!Q.guideTopics) return [];
  const st = S(), mast = st.mast || {}, kills = (st.beast && st.beast.kills) || {}, done = [], beasts = [];
  for (const k of Object.keys(mast)) { const i = k.indexOf(':'); if (Q.mastStars(k.slice(0, i), k.slice(i + 1)) >= 5) done.push(k); }
  for (const id of Object.keys(kills)) { const m = D.MON[id]; if (m && kills[id] > 0 && Q.research) { const r = Q.research(m); if (r && r.rank >= ((D.RESEARCH && D.RESEARCH.ranks.length) || 6)) beasts.push(id); } }
  const sig = [done.join(','), beasts.join(','), Object.keys(st.towns || {}).filter(t => st.towns[t].visited).join(','), Object.keys(st.unlocked || {}).filter(k => st.unlocked[k]).join(','), Object.keys((st.museum && st.museum.got) || {}).length].join('|');
  if (sig === pageCache.sig) return pageCache.list;
  const out = []; let topics = []; try { topics = Q.guideTopics(); } catch (e) { return []; }
  const want = new Set(done.map(k => { const kind = k.slice(0, k.indexOf(':')), id = k.slice(k.indexOf(':') + 1); return kind === 'recipe' ? null : kind === 'drill' ? 'drill:' + id.split(':')[0] : kind; }).filter(Boolean));
  const beastTopics = new Set(beasts.map(id => D.MON[id].hl ? 'c:hunt' : 'c:' + D.MON[id].town));
  topics.forEach((t, ti) => { if (!want.has(t.id) && !beastTopics.has(t.id)) return;
    let items = []; try { items = t.items(); } catch (e) { return; }
    items.forEach((e, i) => { if (e.filled >= e.total) out.push({ topic: t.id, key: e.key, name: e.name, kind: e.kind, lvl: e.lvl || 0, order: ti * 1000 + i, filled: e.filled, total: e.total, locked: !!e.locked, known: e.known }); }); });
  for (const k of done.filter(k => k.startsWith('recipe:'))) { const x = D.RECIPES[k.slice(7)], ti = x ? topics.findIndex(t => t.id === 'recipe:' + x.skill) : -1; if (ti < 0) continue;
    if (x.secret && !(Q.recipeKnown && Q.recipeKnown(x.secret))) continue; if (Q.recipeDiscovered && !Q.recipeDiscovered(x)) continue;
    out.push({ topic: 'recipe:' + x.skill, key: x.id, name: x.name, kind: 'recipe', lvl: x.lvl || 0, order: ti * 1000, filled: 5, total: 5, locked: false, known: true }); }
  pageCache.sig = sig; pageCache.list = R.guidePins(out); return pageCache.list; };
const slipsNow = () => { const chain = Q.mainQuestChain ? Q.mainQuestChain() : [], q = S().q || {};
  return R.doneSlips(chain, Object.fromEntries(chain.map(id => [id, q[id] && q[id].s]))).map(id => ({ id, name: (D.QM[id] || {}).name || id })); };
const reachedNow = () => (D.TOWNS || []).filter(t => S().towns[t.id] && S().towns[t.id].visited).length;

/* the room's keepsakes (js/hearth.js DQ.hearthKeep) gain the rack, the pages, the slips and the boots */
const keep0 = Q.hearthKeep;
const rack = { seen: null, at: {} };
Q.hearthKeep = () => { const out = keep0(); if (off()) return out;
  try { const tools = toolsNow(), now = Object.fromEntries(tools.map(t => [t.fam, t.id]));
    /* a tool that changed since Home last showed the rack catches the light (in memory only, never saved) */
    if (document.querySelector('.home-scene .hearth')) { const t = performance.now() / 1000; for (const f of R.swapped(rack.seen, now)) rack.at[f] = t; rack.seen = now; }
    return out.concat(R.plan({ tools, pages: pagesNow(), slips: slipsNow(), reached: reachedNow(), total: (D.TOWNS || []).length || 8 })); }
  catch (e) { console.error('remember', e); return out; } };
UI.DO.rememberguide = a => { const s = String(a || ''), i = s.indexOf('|'); if (i < 0) return; const topic = s.slice(0, i), key = s.slice(i + 1);
  UI.beastTab = null; UI.guideTopic = topic; (UI.guideSel = UI.guideSel || {})[topic] = key; Q.go('bestiary'); };

/* ---------- drawing, in room pixels inside the room's translated canvas (js/hearth.js room()) ---------- */
const imgs = {};
/* the highest drawn pixel of a 16 x 16 item drawing near its middle columns (where it hangs from its peg) */
const tops = new WeakMap();
const topOf = im => { if (tops.has(im)) return tops.get(im); let out = null;
  try { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0, im.naturalWidth || 16, im.naturalHeight || 16, 0, 0, 16, 16); /* a fine drawing read at its 16 x 16 logical size */ const d = g.getImageData(0, 0, 16, 16).data;
    for (let y = 0; y < 16 && !out; y++) for (const x of [7, 8, 6, 9, 5, 10]) if (d[(y * 16 + x) * 4 + 3] > 40) { out = { x, y }; break; } } catch (e) { /* cosmetic */ }
  tops.set(im, out); return out; };
/* q: one fine pixel of the room being drawn (js/hearth.js paints it at the scale it is shown at; 1 on a plain room) */
let q = 1;
const tag = (f, x, y, w, h) => { f(INK, x - q, y - q, w + 2 * q, h + 2 * q); f(brass, x, y, w, h); f(brassLt, x, y, w, q < 1 ? 2 * q : 1); if (q < 1) f('#fff4c8', x, y, q, q); };
/* the sketch: on a fine room a pencil line two fine pixels wide through each drawn pixel, joined to its neighbours */
const sketch = (f, name, x, y, ink) => { const rows = R.SKETCHES[name] || R.SKETCHES.lines, on = (i, j) => rows[j] && rows[j][i] === 'x';
  rows.forEach((line, j) => { for (let i = 0; i < line.length; i++) if (line[i] === 'x') { if (q >= 1) { f(ink, x + i, y + j, 1, 1); continue; }
    const pen = Math.max(q, 2 * q), c = .5 - pen / 2; f(ink, x + i + c, y + j + c, pen, pen);
    for (const [di, dj] of [[1, 0], [0, 1], [1, 1], [-1, 1]]) if (on(i + di, j + dj)) for (let t = 1; t < 3; t++) f(ink, x + i + c + di * t / 3, y + j + c + dj * t / 3, pen, pen); } }); };
/* a page pinned to the plaster: parchment with its outline, lit top-left, shaded bottom-right, a red pin */
const page = (f, e) => { const { x, y, w, h } = e, paper = '#d8ccb0';
  f(INK, x, y + 1, w, h - 1); f(paper, x + q, y + 1 + q, w - 2 * q, h - 1 - 2 * q); f(mix(paper, '#fff2c8', .4), x + 1, y + 2, w - 2, 1); f(mix(paper, '#fff2c8', .4), x + 1, y + 2, 1, h - 3);
  f(mix(paper, '#1a1838', .3), x + 1, y + h - 2, w - 2, 1); f(mix(paper, '#1a1838', .3), x + w - 2, y + 2, 1, h - 3);
  if (e.more) tag(f, x + 3, y + 5, 5, 3); else sketch(f, e.sketch, x + 2, y + 3, '#5a4630');
  f('#7a1a16', x + 5, y, 2, 2); f('#e05a4a', x + 5, y, 1, 1); if (q < 1) f('#ffb0a0', x + 5 + q, y + q, q, q); };
/* a goal already done: a faded slip with two lines of writing and a tick, held by a dull pin */
const slip = (f, e, i) => { const { x, y, w, h } = e, paper = mix('#d8ccb0', '#6e5a44', .3 + .1 * i);
  f(mix(INK, '#6e5236', .3), x, y, w, h); f(paper, x + q, y + q, w - 2 * q, h - 2 * q); f(mix(paper, '#fff2c8', .25), x + 1, y + 1, w - 2, 1);
  f(mix(paper, '#3a2a1a', .35), x + 2, y + 4, w - 4, q); f(mix(paper, '#3a2a1a', .35), x + 2, y + 6, w - 6, q); if (q < 1) { f(mix(paper, '#3a2a1a', .25), x + 2, y + 5, w - 7, q); f(mix(paper, '#3a2a1a', .25), x + 2, y + 7, w - 8, q); } /* the writing in fine lines */
  if (e.more) tag(f, x + 3, y + 8, 5, 3); else { const t = mix(paper, '#3a6a3a', .5); f(t, x + 3, y + 9, 1, 1); f(t, x + 4, y + 10, 1, 1); f(t, x + 5, y + 9, 1, 1); f(t, x + 6, y + 8, 1, 1); }
  f(mix('#8a6a2a', '#6e5236', .3), x + 5, y + 1, 1, 1); };
/* the boots: an ankle-high pair at their real size beside the six-foot hero (about 30 cm long; 1 room px is about 3 cm),
   leather outlined in its darkest brown, lit from the top left; they wear with the road. o outline, c the cuff's
   turned-down top, L the lit edge, b leather, d its shade, s the sole */
const BOOT = ['oooooo     ', 'occcco     ', 'oLbbdo     ', 'oLbbdo     ', 'oLbbdo     ', 'oLbbdo     ', 'oLbbbdooo  ', 'oLbbbbbbdo ', 'oLbbbbbbbdo', 'osssssssss ', 'oooooooooo '];
const LEATHER = ['#8e5634', '#86502f', '#7c4a2c', '#734628', '#6a4226'];
const boot = (f, X, Y, wear) => { const b = LEATHER[wear], col = { o: '#2a140a', c: mix(b, '#fff2c8', .38), L: mix(b, '#fff2c8', .26), b, d: mix(b, '#1a1838', .38), s: '#22140e' };
  const cell = (i, j) => (BOOT[j] && BOOT[j][i]) || ' ', inside = (i, j) => !' o'.includes(cell(i, j));
  BOOT.forEach((line, j) => { for (let i = 0; i < line.length; i++) { const k = line[i]; if (!col[k]) continue;
    if (k !== 'o' || q >= 1) { f(col[k], X + i, Y + j, 1, 1); continue; }
    /* on a fine room the outline is the one fine pixel next to the leather, not a whole room pixel */
    if (inside(i + 1, j)) f(col.o, X + i + 1 - q, Y + j, q, 1); if (inside(i - 1, j)) f(col.o, X + i, Y + j, q, 1); if (inside(i, j + 1)) f(col.o, X + i, Y + j + 1 - q, 1, q); if (inside(i, j - 1)) f(col.o, X + i, Y + j, 1, q);
    if (inside(i + 1, j + 1)) f(col.o, X + i + 1 - q, Y + j + 1 - q, q, q); if (inside(i - 1, j + 1)) f(col.o, X + i, Y + j + 1 - q, q, q); if (inside(i + 1, j - 1)) f(col.o, X + i + 1 - q, Y + j, q, q); if (inside(i - 1, j - 1)) f(col.o, X + i, Y + j, q, q); } });
  if (q >= 1) f(col.o, X + 10, Y + 9, 1, 1); else f(col.o, X + 10, Y + 9, q, 1); /* the toe's outline closes round the sole */
  if (q < 1) { f(mix(b, '#fff2c8', .5), X + 1, Y + 2, q, 7); f(mix(b, '#1a1838', .5), X + 4 + q, Y + 1.5, q, 5); for (let t = 0; t < 3; t++) f('#e8d8b0', X + 2 + t * .67, Y + 2.5 + t, 2 * q, q); } /* a fine lit edge, the shaft's back seam and the lacing */
  const mud = '#6a5638', pale = mix(b, '#e8d8b8', .5);
  if (wear === 0) { f('#f4dcb0', X + 7, Y + 7, 1, 1); f('#f4dcb0', X + 2, Y + 3, 1, 1); f('#e8d8b0', X + 3, Y + 6, 2, 1); } /* new: a shine on the toe and the shaft, a pale lace */
  else { f(pale, X + 8, Y + 8, 1, 1); f(mix(b, '#e8d8b0', .3), X + 3, Y + 6, 2, 1); } /* a scuff on the toe, the lace gone grey */
  if (wear >= 2) { f(col.d, X + 2, Y + 4, 2, 1); f(mud, X + 1, Y + 9, 5, 1); f(mud, X + 7, Y + 9, 2, 1); } /* a crease across the ankle, mud along the sole */
  if (wear >= 3) { f('#5e5246', X + 2, Y + 2, 2, 2); f('#8a7c6a', X + 2, Y + 2, 2, 1); f('#e8d8b0', X + 4, Y + 2, 1, 1); f('#e8d8b0', X + 4, Y + 3, 1, 1); } /* a patch, stitched */
  if (wear >= 4) { f('#120a08', X + 9, Y + 8, 1, 1); f(mud, X + 2, Y + 8, 3, 1); f(mud, X + 1, Y + 9, 9, 1); f('#120a08', X + 9, Y + 10, 2, 1); } /* worn through at the toe, the sole coming away */ };
Q.hearthKeepDraw = async (x, P, list, load) => { q = P.q || 1; const { f } = P, K = P.K || 1, mine = list.filter(e => ['tools', 'pages', 'slips', 'boots'].includes(e.row)); if (!mine.length) return;
  /* the rail over the window and a peg for each tool */
  const tools = mine.filter(e => e.row === 'tools');
  const r = R.SLOTS.tools.rail;
  if (tools.length) { f(INK, r.x, r.y, r.w, r.h); f('#3e2818', r.x + q, r.y + q, r.w - 2 * q, r.h - 2 * q); f('#8a6040', r.x + q, r.y + q, r.w - 2 * q, 1); if (q < 1) f('#b08860', r.x + q, r.y + q, r.w - 2 * q, q); }
  for (const e of tools) { if (e.more) { f(INK, e.x + 7, r.y + r.h - 1, 2, 2); tag(f, e.x + 4, e.y + 6, 8, 5); continue; }
    const ik = e.id + '@' + K, im = imgs[ik] || (imgs[ik] = await load(Q.hearthItemUrl ? Q.hearthItemUrl(e.id, K) : A.itemUrl ? A.itemUrl(e.id) : null)); if (!im) continue; imgs[e.id] = im; /* at the room's detail */
    /* a brass-capped peg over the top of the tool's own drawing, and a short cord down to it */
    const t = topOf(im), px = e.x + (t ? t.x : 7); f(INK, px - 1, r.y + r.h - 1, 2, 2); f('#c8a050', px - 1, r.y + r.h - 1, 1, 1); if (q < 1) f('#fff0b0', px - 1 + q, r.y + r.h - 1 + q, q, q);
    if (t && t.y > 0) f('#4a3420', px, r.y + r.h + 1, q < 1 ? 2 * q : 1, e.y + t.y - (r.y + r.h + 1));
    x.imageSmoothingEnabled = false; x.drawImage(im, e.x, e.y, 16, 16); }
  for (const e of mine.filter(e => e.row === 'pages')) page(f, e);
  mine.filter(e => e.row === 'slips').forEach((e, i) => slip(f, e, i));
  /* the pair side by side, the far one a step behind, on a soft shadow */
  for (const e of mine.filter(e => e.row === 'boots')) { f('rgba(10,6,4,.4)', e.x + 1, e.y + e.h - 1, 23, 1); boot(f, e.x + 12, e.y + e.h - 13, e.wear); boot(f, e.x + 1, e.y + e.h - 12, e.wear); } };

/* ---------- the glint on a swapped tool, on the hearth's light layer (js/hearth.js lights(), js/pokes.js) ---------- */
const glintCv = document.createElement('canvas'); glintCv.width = glintCv.height = 16;
/* the light layer may be at the room's detail (js/hearth.js lights()): the sweep is drawn on the same fine grid */
const glint = (x, moving) => { if (!moving) return; const now = performance.now() / 1000;
  for (const [fam, at] of Object.entries(rack.at)) {
    /* the light waits for the room drawn with the new tool (a fine room can take a moment to draw): until then its clock holds at the start */
    const want = rack.seen && rack.seen[fam]; if (want && Q.hearthRoomKey && !Q.hearthRoomKey().includes('=' + want)) { rack.at[fam] = now; continue; }
    const u = R.glintAt(now - at, calm()); if (u < 0) { if (now - at > R.T.swap.delay + R.T.swap.glint) delete rack.at[fam]; continue; }
    const id = rack.seen && rack.seen[fam], im = id && imgs[id], slotI = (D.TOOLS || []).findIndex(t => t[0] === fam), e = slotI >= 0 && R.SLOTS.tools.slots[Math.min(slotI, R.SLOTS.tools.slots.length - 1)]; if (!im || !e) continue;
    /* the light sweeps across the tool's own pixels, top-left to bottom-right */
    const G = Math.max(1, Math.round(x.getTransform ? x.getTransform().a : 1)), n = 16 * G; if (glintCv.width !== n) glintCv.width = glintCv.height = n;
    const g = glintCv.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, n, n); g.globalCompositeOperation = 'source-over'; g.drawImage(im, 0, 0, n, n); g.globalCompositeOperation = 'source-atop';
    const p = (-6 + u * 38) * G; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const d = Math.abs(i + j - p); if (d < 2.5 * G) { g.fillStyle = `rgba(255,246,214,${(.85 * (1 - d / (2.5 * G))).toFixed(2)})`; g.fillRect(i, j, 1, 1); } }
    x.drawImage(glintCv, e[0], e[1], 16, 16); } };
const fx = Q.hearthPokeFx; if (fx) { const over0 = fx.over; fx.over = (x, t, dark, moving) => { if (over0) over0(x, t, dark, moving); try { glint(x, moving); } catch (e) { /* cosmetic */ } }; }
/* for tests: what the room remembers now */
Q.rememberLive = () => ({ tools: toolsNow().map(t => t.id), pages: pagesNow().map(p => p.topic + '|' + p.key), slips: slipsNow().map(s => s.id), wear: R.bootWear(reachedNow(), (D.TOWNS || []).length), glinting: Object.keys(rack.at) });
})();
