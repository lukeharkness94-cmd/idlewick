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
   - the hero's own treatises, spines out in the bookcase (js/treatises.js, H.BOOKCASE in js/hand_library_1.js);
   - the bells from the King's vaults: one a twist, on a short rail over the notice board (js/bell_raids.js);
   - the boots by the bookshelf: new at the start, scuffed, worn, patched and worn through as you walk to more towns.
   The decisions and the one layout table are pure functions in js/remember_rules.js (tests/polish-remember.cjs); the
   room's spots never overlap (tests/hearth-overlap.cjs). Nothing here runs in a simulation or a forecast; under calm and
   reduced motion the glint never plays and the rack simply shows the new tool. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, A = Q.pixelArt, S = () => Q.S, R = Q.REMEMBER;
if (!R || !Q.hearthKeep || !A) return;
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
  const want = new Set(done.map(k => { const kind = k.slice(0, k.indexOf(':')), id = k.slice(k.indexOf(':') + 1); return kind === 'recipe' ? null : kind; }).filter(Boolean));
  const beastTopics = new Set(beasts.length ? ['creatures'] : []);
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
    return out.concat(R.plan({ tools, pages: pagesNow(), slips: slipsNow(), bells: Q.raidBells ? Q.raidBells() : [], books: Q.treatisesWritten ? Q.treatisesWritten() : [], magic: Q.houseMagic ? Q.houseMagic() : [], reached: reachedNow(), total: (D.TOWNS || []).length || 8 })); }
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
/* the rail and its pegs, the pinned pages, the done goals' slips and the boots are painted in js/hand_rooms_1.js
   (A.ROOMS.hearth); at(sheet, x, y) lays one at a room point, at the detail K the room is shown at. A tool on the rail is
   its own item art */
Q.hearthKeepDraw = async (x, { K = 1, at }, list, load) => { const H = A.ROOMS && A.ROOMS.hearth, mine = list.filter(e => ['tools', 'pages', 'slips', 'boots', 'bells', 'books'].includes(e.row)); if (!mine.length || !H || !H.rail) return;
  const tools = mine.filter(e => e.row === 'tools'), r = R.SLOTS.tools.rail; if (tools.length) at(H.rail.g(), r.x - 1, r.y - 1);
  for (const e of tools) { if (e.more) { at(H.peg(), e.x + 6, r.y + r.h - 2); at(H.tag(18, 12), e.x + 4, e.y + 5); continue; }
    const ik = e.id + '@' + K, im = imgs[ik] || (imgs[ik] = await load(Q.hearthItemUrl ? Q.hearthItemUrl(e.id, K) : A.itemUrl ? A.itemUrl(e.id) : null)); if (!im) continue; imgs[e.id] = im; /* at the room's detail */
    /* a brass-capped peg over the top of the tool's own drawing, and a short cord down to it */
    const t = topOf(im), px = e.x + (t ? t.x : 7); if (t && t.y > 0) { x.fillStyle = '#4a3420'; x.fillRect(px, r.y + r.h, K > 1 ? 2 / K : 1, Math.max(0, e.y + t.y - r.y - r.h)); }
    x.imageSmoothingEnabled = false; x.drawImage(im, e.x, e.y, 16, 16); at(H.peg(), px - 1, r.y + r.h - 2); }
  for (const e of mine.filter(e => e.row === 'pages')) { at(H.page(e.sketch, e.more), e.x, e.y); if (e.more) at(H.tag(14, 10), e.x + 2, e.y + 4); }
  mine.filter(e => e.row === 'slips').forEach((e, i) => { at(H.slip(i, e.more), e.x, e.y); if (e.more) at(H.tag(14, 10), e.x + 2, e.y + 7); });
  for (const e of mine.filter(e => e.row === 'boots')) at(H.boots(Math.max(0, Math.min(4, e.wear || 0))), e.x, e.y);
  const B = A.HANDMADE && A.HANDMADE.BELLS; if (B) for (const e of mine.filter(e => e.row === 'bells')) { at(B.rail(), e.x, e.y); for (const id of e.bells) if (B[id]) at(B[id](), e.x + R.SLOTS.bells.at[id], e.y + 4); }
  const S = A.HANDMADE && A.HANDMADE.BOOKCASE; if (S) for (const e of mine.filter(e => e.row === 'books')) at(S(e.books), S.at[0], S.at[1]); };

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
