/* Idlewick: the world remembers, the rules (polish stage 7, owner 28 Nov 2026: "The world remembers"; docs/polish-pass.md).
   What the player has done stays visible in the hearth: the best tool of each family hangs on a rack over the window,
   field-guide entries finished to the last entry are pinned as small sketched pages under the window sill, the main
   goals already done stay on the notice board as faded slips under today's note, and the boots by the bookshelf wear
   with how far down the road the hero has walked. Every placed thing has its own spot in one layout table (room pixels,
   the room's own coordinates as js/hearth.js: x 0-540, y -40 (the rafters) to 240 (the floor's front edge)), and no two
   spots overlap each other or the room's fixed furniture, the hero or the rug.
   This file is only the timings table (seconds), the layout and the decisions, as pure functions: no DOM, no audio, no
   Math.random, nothing read from or written to the save (callers pass in what the save says), so Node can test them
   (tests/polish-remember.cjs). js/remember.js draws and wires what these decide. */
(() => {
const DQ = window.DQ;

/* ---------- the timings, in seconds ---------- */
const T = {
  /* a tool that changed since Home last showed the rack (an upgrade bought or smithed) catches the light once */
  swap: { delay: .25, glint: .9 },
  /* interface motion elsewhere in the polish pass: ease-out, about a quarter second */
  ui: .25
};

/* ---------- the room's fixed pieces (room px; the same numbers as js/hearth.js, checked by tests/hearth-overlap.cjs) ----------
   what a new piece may never cover. Furniture with a hotspot first, then the rest of what is painted on the wall and
   the floor. */
const ROOM = { x: 0, y: -40, w: 540, h: 280 };
const FIXED = {
  /* the furniture's own hotspots (js/hearth.js SPOTS) */
  window: { x: 206, y: 46, w: 96, h: 72, spot: true },
  board: { x: 152, y: 52, w: 46, h: 62 },
  shelf: { x: 6, y: 62, w: 40, h: 114, spot: true },
  map: { x: 6, y: 20, w: 40, h: 36, spot: true },
  chest: { x: 162, y: 182, w: 38, h: 26, spot: true },
  desk: { x: 208, y: 146, w: 92, h: 40, spot: true },
  kitchen: { x: 326, y: 104, w: 88, h: 72, spot: true },
  /* the rest: the window's frame, curtains and sill; the fireplace with its chimney breast and mantel; the timber posts;
     (as far as they show past the chimney breast and the board), the ceiling beam and the lantern; what stands on the desk (the candle and its flame, the book, the inkpot and quill,
     the spring and summer flowers); the hero (three times the room's scale, js/hearth.js HERO_K) and the rug */
  windowFrame: { x: 195, y: 39, w: 118, h: 87 },
  fireplace: { x: 45, y: 13, w: 110, h: 165 },
  ceiling: { x: -1, y: -1, w: 542, h: 15 },
  postL: { x: 47, y: 13, w: 5, h: 160 }, postC: { x: 147, y: 13, w: 4, h: 160 }, postW: { x: 199, y: 13, w: 10, h: 160 }, postR: { x: 303, y: 13, w: 10, h: 160 }, postK: { x: 417, y: 13, w: 10, h: 160 }, postE: { x: 531, y: 13, w: 10, h: 160 },
  lantern: { x: 244, y: -28, w: 13, h: 35 },
  candle: { x: 217, y: 132, w: 7, h: 19 }, book: { x: 237, y: 141, w: 24, h: 10 }, quill: { x: 267, y: 137, w: 7, h: 14 }, flowers: { x: 276, y: 125, w: 16, h: 20 },
  letters: { x: 274, y: 137, w: 22, h: 16 },
  /* the rest of the cottage (18 Dec 2026): the kitchen's herbs, shelves, pans, worktop, barrel, sack and basket, the
     coat pegs and stick, the fern, the bed nook and its rug */
  herbs: { x: 326, y: 12, w: 62, h: 30 }, kitchenShelves: { x: 325, y: 40, w: 64, h: 54 }, pans: { x: 389, y: 45, w: 26, h: 27 },
  worktop: { x: 323, y: 100, w: 70, h: 73 }, barrel: { x: 393, y: 141, w: 22, h: 36 }, sack: { x: 375, y: 151, w: 18, h: 27 }, veg: { x: 332, y: 181, w: 29, h: 23 },
  pegs: { x: 427, y: 57, w: 34, h: 60 }, stick: { x: 460, y: 109, w: 8, h: 67 }, fern: { x: 425, y: 130, w: 42, h: 46 },
  nook: { x: 467, y: 23, w: 66, h: 154 }, bedRug: { x: 465, y: 196, w: 70, h: 20 },
  hero: { x: 80, y: 100, w: 72, h: 96 },
  rug: { x: 37, y: 199, w: 127, h: 31 },
  /* the earlier keepsakes' rows (js/hearth.js ROWS): the named weapons' rack and the museum shelf under the rafters, the
     beasts' baskets on the floor (the trophies hang on the chimney breast, inside the fireplace) */
  weaponRack: { x: 106, y: -24, w: 86, h: 22 }, museumShelf: { x: 12, y: -21, w: 82, h: 19 }, baskets: { x: 206, y: 208, w: 106, h: 30 }
};

/* ---------- where the new keepsakes go ---------- */
const SLOTS = {
  /* the tool rack: a rail on the plaster over the window, between the posts and under the ceiling beam, each tool
     hanging from its own peg (one per family: D.TOOLS has five) */
  tools: { slots: [[211, 22], [229, 22], [247, 22], [265, 22], [283, 22]], w: 16, h: 16, rail: { x: 209, y: 17, w: 92, h: 4 } },
  /* the field guide's finished pages, pinned to the wall under the window sill, over the desk */
  pages: { slots: [[226, 126], [240, 126], [254, 126]], w: 11, h: 11 },
  /* the goals already done, faded slips on the notice board under today's note (on the board, so inside it) */
  slips: { slots: [[156, 82], [170, 86], [184, 81]], w: 11, h: 13, on: 'board' },
  /* the boots, on the floor between the bookshelf and the rug */
  boots: { slots: [[10, 192]], w: 24, h: 14 },
  /* the bells brought home from the King's vaults (js/bell_raids.js): one short rail over the notice board, one bell a
     twist, each in its own place; one hotspot for the lot */
  bells: { slots: [[156, 16]], w: 42, h: 20, at: { heavy: 1, hides: 11, shields: 21, payday: 31 } },
  /* the hero's own treatises (js/treatises.js), standing in the bookcase in place of the old books: the bookcase keeps
     its way to the Field guide, and its tooltip counts them */
  books: { slots: [[8, 64]], w: 36, h: 110, on: 'shelf' },
  /* magic around the house (js/house_magic.js, drawn moving on the light layer): the broom's bit of floor by the coat
     pegs, two pairs of candles either side of the lantern, the teapot over its stool by the chest, the quill in the book
     on the desk, the weather globe on the windowsill */
  magic_broom: { slots: [[404, 180]], w: 58, h: 43 },
  magic_candles: { slots: [[198, -30], [260, -30]], w: 44, h: 28 },
  magic_teapot: { slots: [[166, 211]], w: 38, h: 29 },
  magic_quill: { slots: [[238, 137]], w: 22, h: 13, on: ['book', 'desk'] },
  magic_globe: { slots: [[222, 103]], w: 16, h: 16, on: ['window', 'windowFrame'] }
};

/* ---------- boxes ---------- */
const hit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const inside = (a, b) => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;
/* a piece and what it sits on (one host, or a list of them) */
const sits = (a, b) => [].concat(a.on || []).includes(b.key);
/* every pair of boxes that overlap, except a piece and the host it sits on */
const overlaps = list => { const out = [];
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const a = list[i], b = list[j];
    if (sits(a, b) || sits(b, a)) continue; if (hit(a, b)) out.push([a.key, b.key]); }
  return out; };
/* every box of the layout, by key: the fixed pieces and each new slot (tools:0 ...) and the rail */
const boxes = () => [].concat(Object.entries(FIXED).map(([key, b]) => Object.assign({ key }, b)),
  ...Object.entries(SLOTS).map(([row, R]) => R.slots.map(([x, y], i) => ({ key: row + ':' + i, x, y, w: R.w, h: R.h, on: R.on }))),
  [Object.assign({ key: 'tools:rail' }, SLOTS.tools.rail)]);

/* ---------- a row of fixed slots: a full row ends in "+N" in its last slot (as DQ.hearthKeep does) ---------- */
const row = (name, list) => { const R = SLOTS[name], n = R.slots.length, over = list.length > n, out = [];
  list.slice(0, over ? n - 1 : n).forEach((e, i) => out.push(Object.assign({ row: name, x: R.slots[i][0], y: R.slots[i][1], w: R.w, h: R.h }, R.on ? { on: R.on } : {}, e)));
  if (over) { const rest = list.slice(n - 1), [x, y] = R.slots[n - 1];
    out.push(Object.assign({ row: name, key: name + ':more', more: rest.length, x, y, w: R.w, h: R.h, label: `${rest.length} more: ${rest.map(e => e.name).join(', ')}`, act: rest[0].act }, R.on ? { on: R.on } : {})); }
  return out; };

/* ---------- the tool rack ----------
   families: [[key, skill, icon, label]] (D.TOOLS order); tiers: { skill: tier } (DQ.toolTier, 0 = none owned).
   One tool per family you own one of: the best, so an upgrade swaps it on the rack. */
const rackTools = (families, tiers) => (families || []).map(([key, skill]) => ({ key, skill, tier: +((tiers || {})[skill] || 0) }))
  .filter(t => t.tier > 0).map(t => ({ fam: t.key, skill: t.skill, tier: t.tier, id: `tool_${t.key}_${t.tier}` }));
/* which families changed since the rack was last seen (both { fam: id }); none the first time (nothing remembered) */
const swapped = (before, now) => !before ? [] : Object.keys(now || {}).filter(f => before[f] && before[f] !== now[f]);
/* the glint on a swapped tool s seconds after Home showed it: 0 to 1, a sweep across the tool; never under calm */
const glintAt = (s, calm = false) => { if (calm || !(s >= T.swap.delay)) return -1; const u = (s - T.swap.delay) / T.swap.glint; return u < 1 ? u : -1; };

/* ---------- the field guide's finished pages ----------
   entries: [{ topic, key, name, kind, lvl, order, filled, total, locked, known }] as the field guide lists them.
   A page is pinned only when every entry is filled and the thing is known by name (locked or unmet things never
   appear). The save keeps no date for when an entry was finished, so "the latest" are the furthest along the road:
   the highest level first (then the guide's own order). */
const finished = e => !!e && e.total > 0 && e.filled >= e.total && !e.locked && e.known !== false && !!e.name && e.name !== '???';
const guidePins = entries => (entries || []).filter(finished).slice().sort((a, b) => (b.lvl || 0) - (a.lvl || 0) || (b.order || 0) - (a.order || 0));
/* a pinned page's little sketch, by what kind of entry it is */
const SKETCH = { creature: 'paw', capture: 'paw', fish: 'fish', wood: 'tree', mine: 'rock', thieve: 'purse', recipe: 'pot', crop: 'sprout', animal: 'egg', brew: 'bottle', sail: 'boat', train: 'trap', drill: 'sticks', course: 'sticks' };
const sketchOf = kind => SKETCH[kind] || 'lines';
/* the sketches themselves, 7 x 6 room px of ink on the page (x: a stroke) */
const SKETCHES = {
  paw: [' x x x ', '       ', '  xxx  ', ' xxxxx ', ' xxxxx ', '  x x  '],
  fish: ['       ', '  xxx x', ' x x xx', ' xxxxxx', '  xxx x', '       '],
  tree: ['  xxx  ', ' xxxxx ', 'xxxxxxx', ' xxxxx ', '   x   ', '   x   '],
  rock: ['       ', '  xxx  ', ' xx xx ', 'xxxxx x', 'xxxxxxx', '       '],
  purse: ['  x x  ', '   x   ', ' xxxxx ', 'xx   xx', 'xx   xx', ' xxxxx '],
  pot: ['x xxx x', 'xxxxxxx', ' x   x ', ' x   x ', ' xxxxx ', '       '],
  sprout: [' xx xx ', '  xxx  ', '   x   ', '   x   ', ' xxxxx ', '       '],
  egg: ['   x   ', '  x x  ', ' x   x ', ' x   x ', '  xxx  ', '       '],
  bottle: ['  xxx  ', '   x   ', '  x x  ', ' x   x ', ' xxxxx ', '       '],
  boat: ['   x   ', '   xx  ', '   xxx ', '   x   ', 'xxxxxxx', ' xxxxx '],
  trap: ['x x x x', 'xxxxxxx', 'x     x', 'x     x', 'xxxxxxx', '       '],
  sticks: ['x     x', ' x   x ', '  x x  ', '   x   ', '  x x  ', ' x   x '],
  lines: ['xxxxx  ', '       ', 'xxxxxx ', '       ', 'xxxx   ', '       ']
};

/* ---------- the boots: they wear with how far down the road you have walked ----------
   reached: towns visited (S.towns[id].visited), total: towns on the road. 0 new, 1 scuffed, 2 worn, 3 patched,
   4 worn through. */
const BOOT_WEAR = ['new', 'scuffed', 'worn', 'patched', 'worn through'];
const bootWear = (reached, total = 8) => { const r = Math.max(0, Math.min(total, Math.floor(+reached || 0))); if (r <= 1) return 0; if (r >= total) return 4; return Math.max(1, Math.min(3, Math.floor(r / 2))); };
const bootLabel = (reached, total = 8) => { const r = Math.max(1, Math.min(total, Math.floor(+reached || 0))), w = BOOT_WEAR[bootWear(r, total)];
  return `Your boots: ${w}, ${r === 1 ? 'one town' : r + ' towns'} of ${total} walked to`; };

/* ---------- the goals already done: faded slips under today's note ----------
   chain: the main quests in order; states: { id: 'done' | ... }. The last few done, oldest first (the newest on top). */
const doneSlips = (chain, states, n = SLIPS_MAX) => (chain || []).filter(id => (states || {})[id] === 'done').slice(-n);
const SLIPS_MAX = 3;

/* ---------- the whole plan: what the hearth shows from what the save says ----------
   input: { tools: [{ fam, id, name }], pages: [{ topic, key, name, kind, ... }] (already finished and sorted),
   slips: [{ id, name }], bells: [{ id, name }], books: [{ id, name }], magic: [{ id, name }], reached, total }. Returns the placed pieces in room px, each with its hotspot's label and
   action (slips have none: they sit under the note, which keeps the way to Quests). */
const plan = ({ tools = [], pages = [], slips = [], bells = [], books = [], magic = [], reached = 1, total = 8 } = {}) => [].concat(
  row('tools', tools.map(t => ({ key: 'tool:' + t.fam, id: t.id, fam: t.fam, name: t.name, label: `${t.name}, on the rack, open Tools`, act: ['go', 'tools'] }))),
  row('pages', pages.map(p => ({ key: 'page:' + p.topic + '|' + p.key, kind: p.kind, sketch: sketchOf(p.kind), name: p.name, label: `Field guide: ${p.name}, every entry`, act: ['rememberguide', p.topic + '|' + p.key] }))),
  row('slips', slips.map(s => ({ key: 'slip:' + s.id, id: s.id, name: s.name, noSpot: true, label: `Done: ${s.name}` }))),
  row('boots', [{ key: 'boots:' + bootWear(reached, total), wear: bootWear(reached, total), name: 'Your boots', label: bootLabel(reached, total), act: ['go', 'map'] }]),
  row('bells', !bells.length ? [] : [{ key: 'bells:' + bells.map(b => b.id).join('+'), bells: bells.map(b => b.id), name: 'Vault bells', label: `From the King’s vaults: ${bells.map(b => b.name.replace(/^The /, 'the ')).join(', ')}. Open Bell Raids`, act: ['go', 'bellraids'] }]),
  row('books', !books.length ? [] : [{ key: 'books:' + books.map(b => b.id).join('+'), books: books.map(b => b.id), name: 'Your books', noSpot: true, label: `${books.length} of your own books` }]),
  ...magic.map(m => row(m.id, SLOTS[m.id].slots.map((_, i) => ({ key: m.id + ':' + i, id: m.id, name: m.name, noSpot: true, label: m.name })))));

/* ---------- when it may run ---------- */
/* off: nothing (a simulation, a forecast); still: the end state, nothing moves (Reduce effects or reduced motion) */
const gate = ({ sim = false, forecasting = false, calm = false } = {}) => sim || forecasting ? 'off' : calm ? 'still' : 'live';

DQ.REMEMBER = { T, ROOM, FIXED, SLOTS, hit, inside, sits, overlaps, boxes, row, rackTools, swapped, glintAt, finished, guidePins, SKETCH, SKETCHES, sketchOf, BOOT_WEAR, bootWear, bootLabel, doneSlips, SLIPS_MAX, plan, gate };
})();
