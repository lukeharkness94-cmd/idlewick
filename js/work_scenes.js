/* Idlewick: work scenes that live (owner, 28 Nov 2026; three approved polish items on top of the skill realism rig).
   Three small canvases lie over the activity backdrop (towns.js districtFor, 240 x 100 drawn, shown at 3x), in the
   district's own pixels so they line up with the painted scene, the hero and the station exactly:

   - Work leaves a mark (canvas.work-marks, under the hero). Each visible strike (js/strike_sync.js calls strike()
     on the frame the tool lands) changes the scene a little: a notch deepens in the trunk and chips settle round its
     foot, pits open in the rock face, hammer scale falls round the anvil, sawdust heaps under the cut. The pile of
     what you make grows only on a real yield (the engine's 'workcycle' with a quantity, never a miss): logs beside the
     tree, an ore heap, fish in a basket on the jetty, pieces cooling from orange to grey on the smith's rack, planks,
     bowls (a burnt one is a black lump), bottles, runes, coins. Everything is capped and stays put while you keep at
     the same activity; starting a different one clears it.
   - Small life in each workplace (canvas.work-life, under the hero): one or two tiny creatures or effects per place,
     occasional and subtle (a squirrel along the fence, a fish leaping, embers, steam and a sleeping cat at the
     hearth, a drip in the mine, a moth at the herbalist's candle after dark...).
   - The town's weather and hour (div.work-tint, canvas.work-sky over the hero): outdoor workplaces show the current
     town's weather from DQ.townWeather (rain with ripples, snow that settles, sea mist, cloud), its light from
     DQ.townHour / DQ.townLight (a gentle dusk or night wash, stars, a lantern that glows) and the season's touch
     (autumn leaves, spring blossom, summer butterflies), the way js/town_life.js does for the town scenes. Indoor
     workplaces (every workshop: forge, kitchen, bench, study) show it only in the panes of their painted windows
     (A.SCENERY.glass, js/scenery_rooms.js); a place with no glass shows none.

   What is drawn is js/hand_work_3.js (A.HANDMADE.WORKLIFE and .CRITTERS): this file places it and moves it, and shows
   nothing where a drawing is missing.

   One subscriber of the shared clock (DQ.frame); per frame it touches only the live rig's own scene. Under Reduce
   effects and reduced motion no creature, drop or particle moves or shows; the marks (still pictures) and the hour's
   light stay. Settings → Display → Town life → Weather off turns the weather here off too (DQ.townWeather says
   'clear'). Presentation only: nothing here is saved, and a forecast or a simulation (time away) changes nothing. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S;
if (!Q.workRig || !Q.frame) return;
const R = () => Q.workRig;
const DW = 240, DH = 100, PX = 3;
const still = () => R().calm();
const rand = (a, b) => a + Math.random() * (b - a), pick = l => l[Math.floor(Math.random() * l.length)];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const itemCol = id => (id && D.ITEMS[id] && /^#[0-9a-f]{6}$/i.test(D.ITEMS[id].col || '') ? D.ITEMS[id].col : '#a8845a');

/* ---------- a pen for one 240 x 100 canvas ----------
   Each layer is drawn at the 3x it is shown at (a 720 x 300 canvas, its context scaled by FK), in the district's own
   coordinates: put() stands a drawing on a row, at() hangs one from its top left corner, and d() fills fine
   pixels (drops, stars, motes). */
const K = A0 => (A0 && A0.fineK ? A0.fineK(PX) : 1);
const FK = K(Q.pixelArt), U = 1 / FK, rd = v => Math.round(v * FK) / FK;
const ART = () => (Q.pixelArt && Q.pixelArt.HANDMADE) || {}, W = () => ART().WORKLIFE || null;
/* a drawing as a canvas, kept; the empty rows under its feet are counted, so it stands on the ground whatever its margin */
const pics = new Map();
const pic = (n, a) => { const key = n + '|' + a.join('|'); let c = pics.get(key); if (c !== undefined) return c;
  const f = (ART().WORKLIFE || {})[n] || (ART().CRITTERS || {})[n], g = f ? f(...a) : null; c = null;
  if (g) { c = Q.pixelArt.toCanvas({ w: g.w, h: g.h, hand: true, render: () => g.d }); let y = g.h - 1; while (y > 0 && !g.d.slice(y * g.w, (y + 1) * g.w).some(Boolean)) y--; c.under = g.h - 1 - y; }
  if (pics.size > 500) pics.clear(); pics.set(key, c); return c; };
const NOARG = [];
const pen = x => ({ x,
  /* one fine pixel, or a run of them (sizes in fine pixels) */
  d(c, X, Y, wf = 1, hf = 1) { x.fillStyle = c; x.fillRect(rd(X), rd(Y), wf * U, hf * U); },
  /* a drawing by its top left corner */
  at(n, X, Y, a = NOARG, dir = 1) { const c = pic(n, a); if (!c) return null; const w = c.width / PX, h = c.height / PX;
    if (dir < 0) { x.save(); x.translate(rd(X) + w, rd(Y)); x.scale(-1, 1); x.drawImage(c, 0, 0, w, h); x.restore(); } else x.drawImage(c, rd(X), rd(Y), w, h); return c; },
  /* a drawing standing on district row Y with its left side at X (its one pixel of outline outside that); dir < 0 turns it round */
  put(n, X, Y, a = NOARG, dir = 1) { const c = pic(n, a); return c && this.at(n, rd(X) - 1 / PX, rd(Y + 1) - (c.height - c.under) / PX, a, dir); },
  ell(c, cx, cy, rx, ry) { x.fillStyle = c; const n = Math.ceil(ry), r2 = ry * ry + .01; for (let i = -n * FK; i < (n + 1) * FK; i++) { const t = i / FK, tc = FK > 1 ? t + U / 2 - .5 : t, w = rd(rx * Math.sqrt(Math.max(0, 1 - (tc * tc) / r2))); if (w > 0) x.fillRect(rd(cx - w), rd(cy + t), w * 2, U); } },
  ring(c, cx, cy, r) { x.fillStyle = c; const n = Math.max(6, Math.round(r * 5 * FK)); for (let i = 0; i < n; i++) { const t = i / n * 6.283; x.fillRect(rd(cx + Math.cos(t) * r), rd(cy + Math.sin(t) * r * .35), U, U); } } });

/* ---------- the session: what this activity has left in the scene ---------- */
const keyOf = a => (a ? a.kind + ':' + a.id : null);
let ses = null;
const fresh = a => ({ key: keyOf(a), kind: a.kind, id: a.id, s: 0, n: 0, burnt: 0, bits: [], items: [], rev: 0 });
/* the live rig's own work (the farm's hoeing has no running activity: js/farm_scene.js), else the running activity */
const session = () => { const r = Q.workRig && Q.workRig.live, a = r && r.act ? r.act : Q.act, k = keyOf(a); if (k && (!ses || ses.key !== k)) ses = fresh(a); return ses; };
const CAP_BITS = 40;
const addBit = (n, x, y, a = NOARG, cap = CAP_BITS) => { ses.bits.push({ n, x, y, a: [...a, Math.floor(Math.random() * 4)] }); if (ses.bits.length > cap) ses.bits.splice(0, ses.bits.length - cap); };
const bits = g => { for (const b of ses.bits) g.put(b.n, b.x, b.y, b.a); };
/* what the activity yields (what the pile is made of) */
const outOf = s => { const r = s.kind === 'recipe' && D.RECIPES[s.id]; if (r) return Object.keys(r.out || {})[0];
  const n = D.NODE && D.NODE[s.kind + ':' + s.id]; return n && n.item; };

/* ---------- each workplace's marks ----------
   Anchors (district px): C the tool's contact at the strike (the rig's own point), B the row things rest on (one above
   the ground line), T the target's box and span at the contact row, X0 the station's centre (stage 0 = district 120).
   strike(b) runs on each visible strike; draw(g, A) paints the lot behind the station, over(g, A) what is on the station
   itself (cuts, arrows, chalk). What is piled up keeps to the room each place leaves for it. */
const sp = (x0, w) => x0 + Math.round(rand(0, w));
/* a stack: [position along the row (half steps up the rows), row], bottom row first */
const pyramid = (n, base) => { const out = []; for (let row = 0, left = n; left > 0 && base - row > 0; row++) { const k = Math.min(left, base - row); for (let i = 0; i < k; i++) out.push([i + row / 2, row]); left -= k; } return out; };
/* forge and smelting: a piece glows when it comes off the work and cools to its own metal over a few seconds */
const HOT = 7000;
const heat = (it, now) => { if (still() || !it.t) return -1; const k = (now - it.t) / HOT; return k < .15 ? 0 : k < .4 ? 1 : k < .7 ? 2 : k < 1 ? 3 : -1; };
/* finished pieces set down in threes, the second three behind the first; swords, bows and hides lie on each other */
const laid = (g, items, x, y, step, now) => { const made = outOf(ses), k = W().kindOf(made);
  if (W().long(k)) { let Y = y; items.forEach((it, i) => { const c = g.put('made', x + (i % 3) * .67, Y, [made, k, heat(it, now)], i % 2 ? -1 : 1); if (c) Y -= (c.height - 4) / PX; }); return; }
  for (let i = items.length - 1; i >= 0; i--) { const r = Math.floor(i / 3); g.put('made', x + (i % 3) * step + r * 1.67, y - r * 1.67, [made, k, heat(items[i], now)]); } };
/* where each target's middle is, from the centre and up from the ground, in fine pixels (js/hand_work_2.js H.yard) */
const BULL = { butts: [1, 42], swing: [-20, 46], long: [-18, 46], wind: [-17, 46] };
const BAG = { sand: '#d8c090', twin: '#d8c090', runed: '#8a7cae', chain: '#9aa3ad', leather: '#b88a5a' };
const MARK = {
  comb: { cap: 9,
    strike(A) { for (let i = 0; i < 2; i++) addBit('fluff', A.C[0] + rand(-8, 6), A.B - rand(0, 2), ['#b98458']); },
    draw(g, A, items) { bits(g); pyramid(items.length, 4).forEach(([i, row], k) => g.put('fleece', A.C[0] - 44 + i * 5, A.B - row * 2.67, [null, k % 3])); } },
  wood: { cap: 10,
    strike(A) { ses.notch = Math.min(4, (ses.notch || 0) + .34); for (let i = 0; i < 2; i++) addBit('chip', A.C[0] + rand(-12, 6), A.B - rand(0, 2), [outOf(ses)]); },
    draw(g, A, items) { const d = Math.floor(ses.notch || 0), id = outOf(ses); if (d > 0) g.at('notch', A.span[0], Math.round(A.C[1]) - 3, [id, d]);
      bits(g); pyramid(items.length, 4).forEach(([i, row], k) => g.put('log', A.span[1] + 4 + i * 5, A.B - row * 4, [id, k % 3])); } },
  mine: { cap: 12,
    strike(A) { if ((ses.pits || []).length < 8) (ses.pits = ses.pits || []).push([A.C[0] + 1 + rand(-1, 3), A.C[1] + rand(-4, 4)]); for (let i = 0; i < 2; i++) addBit('grit', A.C[0] + rand(-6, 10), A.B - rand(0, 1.5), [outOf(ses)]); },
    draw(g, A, items) { const id = outOf(ses); (ses.pits || []).forEach(([x, y], k) => g.put('pit', x, y, [id, k % 3])); bits(g);
      const x0 = Math.max(A.span[1], A.T ? A.T[2] - 6 : A.C[0] + 10) + 2; pyramid(items.length, 5).forEach(([i, row], k) => g.put('ore', x0 + i * 3.67, A.B - row * 2.33, [id, k % 3])); } },
  fish: { cap: 8,
    strike(A, b) { if (b && b.sfx === 'splash') addBit('wet', sp(70, 30), 73 + Math.round(rand(0, 4)), NOARG, 10); },
    draw(g, A, items) { bits(g); /* wet planks where the splash landed */
      /* a wicker basket on the jetty behind the angler, filling with the catch */
      const id = outOf(ses); for (let i = items.length - 1; i >= 0; i--) g.put('tail', 65 + (i % 4) * 2.33 + (i > 3 ? 1.2 : 0), 69 - (i > 3 ? 2 : 0) - (i % 3) * .67, [id, i], i % 2 ? -1 : 1);
      g.put('basket', 64, 71); } },
  thieve: { cap: 8,
    draw(g, A, items) { /* the take, tucked behind a barrel by the wall */
      g.put('barrel', 71, A.B); for (let i = items.length - 1; i >= 0; i--) g.put('loot', 60 + (i % 4) * 2.67 + (i > 3 ? 1.3 : 0), A.B - (i > 3 ? 2 : 0), [0, i]); } },
  forge: { cap: 6, hot: true,
    strike(A) { for (let i = 0; i < 2; i++) addBit('scale', A.X0 + rand(-10, 9), A.B - rand(0, 1.2), NOARG, 30); },
    /* a low rack to the side, the finished pieces laid on it to cool */
    draw(g, A, items, now) { bits(g); g.put('rack', A.X0 + 12, A.B); laid(g, items, A.X0 + 13, A.B - 3, 5.67, now); } },
  smelt: { cap: 9, hot: true,
    strike(A) { addBit('ash', A.X0 + rand(-8, 8), A.B - rand(0, 1), NOARG, 16); },
    draw(g, A, items, now) { bits(g); pyramid(items.length, 4).forEach(([i, row], k) => g.put('made', A.X0 + 20 + i * 5.33, A.B - row * 2.33, [outOf(ses), 'bar', heat(items[k], now)])); } },
  saw: { cap: 8,
    strike(A, b) { if (b && b.sfx !== 'saw') return; ses.dust = Math.min(14, (ses.dust || 0) + 1); if (Math.random() < .5) addBit('shaving', A.C[0] + rand(-6, 10), A.B - rand(0, 1), [outOf(ses)], 16); },
    draw(g, A, items) { const id = outOf(ses), d = Math.ceil((ses.dust || 0) / 4); if (d) g.put('heap', Math.round(A.C[0]) - 4.5, A.B, [id, d]); /* the sawdust under the cut */ bits(g);
      items.forEach((it, i) => g.put('plank', A.X0 + 22, A.B - i * 2.33, [id, i % 4])); } },
  cook: { cap: 6,
    draw(g, A, items) { /* what you cooked, on a board on the flagstones beside the warming stone; a burnt one is a black lump */
      if (items.length) g.put('board', A.X0 + 20, A.B + 1, [items.length]); items.forEach((it, i) => g.put('dish', A.X0 + 21 + i * 6, A.B, [outOf(ses), it.burnt ? 1 : 0])); } },
  stitch: { cap: 6,
    strike(A) { if (Math.random() < .6) addBit('scrap', A.X0 + rand(-8, 8), A.B - rand(0, 1), [itemCol(outOf(ses))], 20); },
    draw(g, A, items, now) { bits(g); laid(g, items, A.X0 + 10, A.B, 5.67, now); } },
  runes: { cap: 9,
    strike(A) { addBit('dust', A.X0 + rand(-8, 8), A.B - rand(0, 1), NOARG, 24); },
    draw(g, A, items) { bits(g); pyramid(items.length, 4).forEach(([i, row], k) => g.put('stone', A.X0 + 11 + i * 5, A.B - row * 4, [outOf(ses), k % 3])); } },
  engrave: { cap: 6,
    strike(A) { addBit('dust', A.X0 + rand(-6, 8), A.B - rand(0, 1), NOARG, 18); },
    draw(g, A, items, now) { bits(g); g.put('cloth', A.X0 + 9, A.B + 1); laid(g, items, A.X0 + 9.67, A.B - .33, 5.33, now); } },
  grind: { cap: 10,
    strike(A) { addBit('leaf', A.X0 + rand(-7, 10), A.B - 12, NOARG, 16); },
    draw(g, A, items) { bits(g); /* green flecks on the table top */
      /* the bottles made so far stand in two rows by the table's foot */
      const row = (a, b) => { for (let i = a; i < Math.min(b, items.length); i++) g.put('bottle', A.X0 + 16 + (i % 5) * 3 + (i > 4 ? 1.33 : 0), A.B - (i > 4 ? 1.67 : 0), [outOf(ses), i % 2]); }; row(5, 10); row(0, 5); } },
  survey: { cap: 6,
    draw(g, A, items) { items.forEach((it, i) => g.put('chart', A.X0 + 11 + (i % 3) * 4.33 + (i > 2 ? 2 : 0), A.B - (i > 2 ? 2 : 0), [0, i % 3])); } },
  alch: { cap: 12,
    draw(g, A, items) { pyramid(items.length, 5).forEach(([i, row], k) => g.put('coin', A.C[0] + 10 + i * 2.33, A.B - row * 1.33, [0, k % 3])); } },
  hunt: { cap: 6,
    strike(A) { if ((ses.prints || 0) < 10) { ses.prints = (ses.prints || 0) + 1; } },
    draw(g, A, items) { for (let i = 0; i < (ses.prints || 0); i++) g.put('print', A.X0 + 30 - i * 7, A.B + (i % 2), [0, i % 2]);
      /* the day's catch: bundled skins on the grass beside the hunter */
      for (let i = items.length - 1; i >= 0; i--) g.put('skin', 52 + (i % 3) * 5.33 + (i > 2 ? 2 : 0), A.B - (i > 2 ? 2.67 : 0), [0, i]); } },
  capture: { cap: 15, any: true,
    tried() { addBit('straw', 150 + rand(-10, 18), 95 - rand(0, 2), NOARG, 14); },
    /* a tally cut into the post for each one caught alive */
    draw(g, A, items) { bits(g); g.put('tally', 69, 90, [0, items.length]); } },
  /* the hoe turns up clods along the furrow it works (no pile: the harvest goes to the pack, not the field) */
  hoe: { cap: 0,
    strike(A) { for (let i = 0; i < 2; i++) addBit('clod', A.C[0] + rand(-4, 3), A.B - rand(0, 1), NOARG, 30); }, draw: bits },
  stake: { cap: 6,
    strike(A) { addBit('clod', A.C[0] + rand(-4, 4), A.B - rand(0, 1), NOARG, 12); },
    draw(g, A, items) { bits(g); const x = A.C[0] + 14; items.forEach((it, i) => { if (i) g.at('line', x - 6 + i * 6, A.B - 5.67); }); items.forEach((it, i) => g.put('peg', x - 1 + i * 6, A.B, [0, i % 3])); } },
  haul: { cap: 6,
    draw(g, A, items) { items.forEach((it, i) => g.put('crate', 58 + (i % 3) * 6.33 + (i > 2 ? 3 : 0), A.B - (i > 2 ? 6 : 0), [0, i % 3])); } },
  pell: { cap: 0,
    strike(A) { const c = ses.cuts = ses.cuts || []; if (c.length < 8) c.push([A.C[0] + rand(-.67, .67), A.C[1] + rand(-5, 3)]); const d = ses.drill || 'straw';
      if (d === 'oak') addBit('chip', A.X0 + rand(-8, 8), A.B - rand(0, 1), ['log_oak'], 24); else addBit({ straw: 'straw', iron: 'scale' }[d] || 'dust', A.X0 + rand(-8, 8), A.B - rand(0, 1), NOARG, 24); },
    draw: bits, over(g) { (ses.cuts || []).forEach(([x, y], k) => g.at('cut', x, y, [ses.drill || 'straw', k % 3])); } },
  /* The Bags: what the bag is stuffed with drifts down under it, and the sand scuffs where the feet turn */
  jab: { cap: 0,
    strike(A) { addBit('fluff', A.C[0] + rand(0, 6), A.B - rand(0, 1), [BAG[ses.course] || '#f0e6d0'], 26); if (ses.bits.length % 4 === 0) addBit('scuff', A.C[0] - rand(6, 14), A.B + 1, NOARG, 26); }, draw: bits },
  /* The Pendulum: the sand is scuffed where the feet plant for each duck */
  duck: { cap: 0,
    strike(A) { addBit('scuff', A.X0 + rand(-9, 7), A.B + rand(0, 1), NOARG, 22); }, draw: bits },
  /* The Haul: the weight dents the sand where it lands, and each lap is a chalk mark on the post, five to a gate */
  lift: { cap: 10,
    strike(A, b) { if (!b || b.sfx !== 'stake') return; addBit('scuff', A.X0 + rand(-3, 8), A.B + rand(0, 1), NOARG, 18); }, draw: bits,
    over(g, A, items) { items.forEach((it, i) => { const y = 9 + i * 3 + Math.floor(i / 5) * 2; g.at('chalk', A.X0 + (ses.course === 'sack' || !ses.course ? 33 + y * .26 : 46) / PX - 1.33, A.GY - y, [0, i % 5]); }); } },
  butts: { cap: 0,
    strike(A, b) { if (b && b.sfx !== 'stake') return; const a = ses.arrows = ses.arrows || []; if (a.length < 8) a.push([Math.round(rand(-8, 8)), Math.round(rand(-9, 9))]); }, draw() {},
    /* each by its head, which is in the straw */
    over(g, A) { const [cx, cy] = BULL[ses.drill] || BULL.butts; (ses.arrows || []).forEach(([dx, dy], k) => g.at('arrow', A.X0 + (cx + dx - 20) / PX, A.GY - (cy + dy + 6) / PX, [0, k % 4])); } }
};

/* ---------- the place: indoor or out, and where its lantern hangs ---------- */
const placeOf = sc => { const kind = sc.dataset.kind, key = (sc.className.match(/skill-([\w-]+)/) || [])[1] || '';
  const dk = kind === 'hunt' || kind === 'capture' || (D.RECIPES[sc.dataset.task] || {}).scene ? 'train' : kind; /* combing a mammoth is out in the snow (js/town_events_data.js) */
  const out = ['wood', 'mine', 'fish', 'sail', 'thieve', 'train', 'farm', 'course', 'drill'].includes(dk) || key === 'exploration'; /* a survey is made in the open */
  const magic = kind === 'alch' || key === 'magic' || key === 'enchanting';
  /* the panes of the painted room's own windows, in district px (js/scenery_rooms.js, js/scenery_shops_*.js, over the same
     middle 720 of the painting as this canvas): none out of doors, none where the painting has no glass */
  const A = Q.pixelArt || {}, panes = !out && A.SCENERY && A.districtPlace && (A.SCENERY.glass || {})[A.districtPlace(kind, key)], windows = (panes || []).map(r => r.map(v => v / PX));
  /* a lantern on a fence post, the mine's own lamp, the mooring post, the quay bollard, a wall bracket, a stake by the trap line: [x, y, the top of what holds it, already painted] */
  const LAMP = { wood: [163, 63.67, 66], mine: [151, 66, 0, true], fish: [151, 58, 61], sail: [115, 75, 78], thieve: [104, 60, 0], train: [184, 84, 96], farm: [48, 60, 0], course: [63.33, 60.67, 62] };
  const SKY = { wood: 50, mine: 34, fish: 52, sail: 50, thieve: 22, train: 48, farm: 50, course: 48 };
  /* the practice yards (outdoors, 12 Dec 2026): a lantern on the training yard's fence post, on the archery range's bow rack */
  if (dk === 'drill') return { kind, dk, key, out, magic, windows, lamp: key === 'ranged' ? [54, 63, 64] : [65.33, 56.67, 58], sky: key === 'ranged' ? 46 : 48 };
  const inside = kind === 'thieve' && ((D.BURGLE_PLAN || {})[sc.dataset.task] || (D.HEIST_LOCK || {})[sc.dataset.task]); /* a burglary or a heist draws its own building (js/thieving_scene.js): no street lantern over it */
  return { kind, dk, key, out, magic, windows, lamp: inside ? null : LAMP[dk], sky: SKY[dk] || 0 }; };

/* ---------- small life: one or two creatures or effects per workplace ---------- */
/* Each animal is its own drawing (A.HANDMADE.CRITTERS, js/hand_work_3.js) at the hero's pixel, facing right; here is
   where it goes and when. */
const LIFE = {};
/* a squirrel scampers along the fence rail, stops, flicks its tail and goes on */
LIFE.squirrel = () => ({ x: -10, y: 68, dir: 1, mode: 'away', wait: rand(4, 10), f: 0,
  step(dt) { if (this.mode === 'away') { if ((this.wait -= dt) <= 0) { this.dir = Math.random() < .5 ? 1 : -1; this.x = this.dir > 0 ? 40 : 200; this.goal = rand(80, 160); this.mode = 'run'; } return; }
    if (this.mode === 'sit') { this.f = Math.sin(this.t = (this.t || 0) + dt * 5) > .3 ? 1 : 0; if ((this.wait -= dt) <= 0) { this.mode = 'off'; } return; }
    this.x += this.dir * 32 * dt; this.f = Math.floor(this.x / 3) % 2;
    if (this.mode === 'run' && (this.dir > 0 ? this.x >= this.goal : this.x <= this.goal)) { this.mode = 'sit'; this.wait = rand(1.5, 3.5); }
    if (this.mode === 'off' && (this.x < 30 || this.x > 210)) { this.mode = 'away'; this.wait = rand(12, 26); } },
  draw(g) { if (this.mode !== 'away') g.put((this.mode === 'sit' ? 'squirrelSit' : 'squirrelRun') + (this.f ? 1 : 0), Math.round(this.x) - 2, this.y, NOARG, this.dir); } });
/* a robin follows the hoe for the worms in the turned soil: it hops in, pecks, watches and hops off (as they do) */
LIFE.robin = () => ({ x: -10, dir: 1, mode: 'away', wait: rand(5, 12), f: 0, t: 0,
  step(dt, L) { this.t += dt; if (this.mode === 'away') { if ((this.wait -= dt) <= 0) { this.dir = Math.random() < .5 ? 1 : -1; this.x = this.dir > 0 ? 58 : 236; this.goal = rand(96, 150); this.mode = 'hop'; } return; }
    if (this.mode === 'hop' || this.mode === 'off') { this.hopT = (this.hopT || 0) + dt; this.x += this.dir * 18 * dt; this.f = Math.floor(this.hopT * 6) % 2;
      if (this.mode === 'hop' && (this.dir > 0 ? this.x >= this.goal : this.x <= this.goal)) { this.mode = 'peck'; this.wait = rand(2.5, 5); }
      if (this.mode === 'off' && (this.x < 56 || this.x > 238)) { this.mode = 'away'; this.wait = rand(14, 30); } return; }
    this.f = Math.sin(this.t * 7) > .55 ? 2 : 0; if ((this.wait -= dt) <= 0) { this.mode = 'off'; this.dir = Math.random() < .5 ? 1 : -1; } },
  draw(g, L) { if (this.mode !== 'away') g.put(this.f === 2 ? 'robinPeck' : 'robin0', Math.round(this.x) - 2, (L.A ? L.A.B : 95) - (this.f === 1 ? 1 : 0), NOARG, this.dir); } });
/* birds cross the sky now and then */
LIFE.birds = (y0 = 52) => ({ x: -20, dir: 1, wait: rand(8, 20), on: false,
  step(dt) { if (!this.on) { if ((this.wait -= dt) <= 0) { this.on = true; this.dir = Math.random() < .5 ? 1 : -1; this.x = this.dir > 0 ? 40 : 200; this.y = y0 + rand(-4, 4); this.n = 2 + Math.floor(rand(0, 2)); this.t = 0; } return; }
    this.x += this.dir * 22 * dt; this.t = (this.t || 0) + dt; if (this.x < 30 || this.x > 210) { this.on = false; this.wait = rand(18, 40); } },
  draw(g, L) { if (!this.on) return; const c = [L.dark > .5 ? '#1a1a2a' : '#3a3a44']; for (let i = 0; i < this.n; i++) { const f = Math.floor(this.t * 6 + i) % 2; g.put('bird' + f, Math.round(this.x - this.dir * i * 6) - 1.5, Math.round(this.y + (i % 2) * 2) + (f ? 0 : 1), c); } } });
/* a drip gathers on the mine's lintel and falls; dust hangs in the lamp light */
LIFE.drip = () => ({ y: 59, grow: 0, wait: rand(2, 5), mode: 'grow',
  step(dt) { if (this.mode === 'grow') { this.grow += dt; if (this.grow > this.wait) { this.mode = 'fall'; this.v = 0; } }
    else if (this.mode === 'fall') { this.v += 160 * dt; this.y += this.v * dt; if (this.y >= 88) { this.mode = 'splash'; this.t = 0; } }
    else if ((this.t += dt) > .35) { this.mode = 'grow'; this.y = 59; this.grow = 0; this.wait = rand(3, 8); } },
  draw(g) { if (this.mode === 'grow') { if (this.grow > this.wait * .5) g.at('drop', 162.67, 58.67, [0, 0]); } else if (this.mode === 'fall') g.at('drop', 162.33, this.y, [0, 1]); else { const k = this.t > .17 ? 3 : 2; g.put('drop', 163.2 - k * .67, 88, [0, k]); } } });
LIFE.dust = (box, col = '255,236,190') => ({ m: Array.from({ length: 7 }, () => ({ x: rand(box[0], box[2]), y: rand(box[1], box[3]), p: rand(0, 6.28), s: rand(.4, 1) })),
  step(dt) { for (const d of this.m) { d.x += Math.sin(d.p += dt * .7 * d.s) * 2 * dt; d.y -= 1.2 * d.s * dt; if (d.y < box[1]) { d.y = box[3]; d.x = rand(box[0], box[2]); } } },
  draw(g) { for (const d of this.m) { const a = .35 + .4 * (Math.sin(d.p * 2) + 1) / 2; g.d(`rgba(${col},${a.toFixed(2)})`, d.x, d.y, d.s > .7 ? 2 : 1, d.s > .85 ? 2 : 1); } } });
/* Shoals stay in the background. They use only scene time, never catch rolls. */
LIFE.shoal = () => ({
  step() {},
  fixed(g, L) { for (let i = 0; i < 10; i++) { const dir = i % 2 ? 1 : -1, t = L.t, u = (i * 49 + t * (7 + i % 4)) % (DW + 26);
    const x = Math.round((dir > 0 ? u : DW + 26 - u) - 13), y = Math.round(83 + i % 3 * 5 + Math.sin(t * 2 + i));
    g.at('swim', x - 5, y - 2.5, [i % 3, Math.floor(t * 4 + i) % 2], dir); if (i % 2) g.d('#b2e3db', x + dir * 7, y - 2 - Math.floor((t * 3 + i) % 4), 2, 2); } },
  draw() {}
});
/* a fish leaps out in the open water */
LIFE.fishjump = (box = [130, 66, 200, 82]) => ({ wait: rand(4, 9), on: false,
  step(dt) { if (!this.on) { if ((this.wait -= dt) <= 0) { this.on = true; this.t = 0; this.x0 = rand(box[0], box[2]); this.y0 = rand(box[1], box[3]); this.dir = Math.random() < .5 ? 1 : -1; } return; }
    if ((this.t += dt) > 1.3) { this.on = false; this.wait = rand(7, 16); } },
  draw(g) { if (!this.on) return; const k = this.t / .7, c = 'rgba(230,244,250,.8)';
    if (k <= 1) g.put(k < .5 ? 'fishUp' : 'fishDown', Math.round(this.x0 + this.dir * k * 10) - 1, Math.round(this.y0 - Math.sin(k * Math.PI) * 7) + 1, NOARG, this.dir);
    if (this.t < .45) g.ring(c, this.x0, this.y0 + 1, 1 + this.t * 6); const t2 = this.t - .7; if (t2 > 0 && t2 < .5) g.ring(c, this.x0 + this.dir * 10, this.y0 + 1, 1 + t2 * 6); } });
/* a dragonfly hovers and darts over the water by day */
LIFE.dragonfly = (box = [96, 64, 160, 84]) => ({ x: rand(box[0], box[2]), y: rand(box[1], box[3]), gx: 0, gy: 0, wait: 0,
  step(dt, L) { this.t = (this.t || 0) + dt; if ((this.wait -= dt) <= 0) { this.gx = rand(box[0], box[2]); this.gy = rand(box[1], box[3]); this.wait = rand(1.5, 4); }
    this.x += (this.gx - this.x) * Math.min(1, dt * 4); this.y += (this.gy - this.y) * Math.min(1, dt * 4); this.vis = L.dark < .4; },
  draw(g) { if (!this.vis) return; g.put('dragonfly' + Math.floor(this.t * 20) % 2, Math.round(this.x), Math.round(this.y), NOARG, this.gx < this.x ? -1 : 1); } });
/* a pigeon pecks at the cobbles, and flutters off when it has had enough */
LIFE.pigeon = (x0 = 140, x1 = 186, y = 95) => ({ x: rand(x0, x1), dir: 1, mode: 'peck', wait: rand(1, 3), f: 0, yy: y,
  step(dt) { this.t = (this.t || 0) + dt; if (this.mode === 'peck') { this.f = Math.sin(this.t * 6) > .5 ? 1 : 0; if ((this.wait -= dt) <= 0) { this.mode = Math.random() < .12 ? 'fly' : 'walk'; this.goal = clamp(this.x + rand(-12, 12), x0, x1); this.dir = this.goal < this.x ? -1 : 1; } }
    else if (this.mode === 'walk') { this.x += this.dir * 6 * dt; this.f = Math.floor(this.t * 5) % 2; if (this.dir > 0 ? this.x >= this.goal : this.x <= this.goal) { this.mode = 'peck'; this.wait = rand(1.5, 4); } }
    else if (this.mode === 'fly') { this.x += this.dir * 40 * dt; this.yy -= 22 * dt; this.f = Math.floor(this.t * 10) % 2; if (this.yy < 40) { this.mode = 'gone'; this.wait = rand(10, 20); } }
    else if ((this.wait -= dt) <= 0) { this.mode = 'peck'; this.yy = y; this.x = rand(x0, x1); this.wait = rand(2, 4); } },
  draw(g) { if (this.mode !== 'gone') g.put(this.mode === 'fly' ? 'pigeonFly' + this.f : this.f ? 'pigeonPeck' : 'pigeon0', Math.round(this.x) - 1, Math.round(this.yy), NOARG, this.dir); } });
/* a rabbit in the far meadow: sits, twitches an ear, hops a little way */
LIFE.rabbit = (x0 = 70, x1 = 180, y = 80) => ({ x: rand(x0, x1), y0: y, dir: 1, mode: 'sit', wait: rand(2, 5), f: 0,
  step(dt) { this.t = (this.t || 0) + dt; if (this.mode === 'sit') { this.f = Math.sin(this.t * 3) > .85 ? 1 : 0; if ((this.wait -= dt) <= 0) { this.mode = 'hop'; this.h = 0; this.dir = Math.random() < .5 ? -1 : 1; } }
    else { this.h += dt; this.x = clamp(this.x + this.dir * 14 * dt, x0, x1); if (this.h > .45) { this.mode = 'sit'; this.wait = rand(2.5, 7); } } },
  draw(g, L) { g.put('rabbit' + (this.f ? 1 : 0), Math.round(this.x) - 1, this.y0 - (this.mode === 'hop' ? Math.round(Math.sin(this.h / .45 * Math.PI) * 2) : 0), [L.dark > .6], this.dir); } });
/* butterflies by day (summer, or wherever flowers are), fireflies at night */
LIFE.butterfly = (box = [70, 60, 190, 86], always = false) => ({ b: Array.from({ length: 2 }, () => ({ x: rand(box[0], box[2]), y: rand(box[1], box[3]), p: rand(0, 6.28), c: pick(['y', 'w', 'o']) })),
  step(dt, L) { this.t = (this.t || 0) + dt; this.vis = L.dark < .4 && (always || L.season === 'summer'); for (const b of this.b) { b.x = clamp(b.x + Math.cos(this.t * .7 + b.p) * 10 * dt, box[0], box[2]); b.y = clamp(b.y + Math.sin(this.t * 1.3 + b.p) * 6 * dt, box[1], box[3]); } },
  draw(g) { if (!this.vis) return; for (const b of this.b) g.at('butterfly' + Math.floor(this.t * 8 + b.p) % 2, b.x - 1.5, b.y - 1, [b.c]); } });
LIFE.fireflies = (box = [60, 60, 190, 92]) => ({ f: Array.from({ length: 6 }, () => ({ x: rand(box[0], box[2]), y: rand(box[1], box[3]), p: rand(0, 6.28), s: rand(.6, 1.4) })),
  step(dt, L) { this.t = (this.t || 0) + dt; this.a = clamp((L.dark - .5) * 2); },
  draw(g) { if (this.a <= 0) return; for (const f of this.f) { const a = (Math.sin(this.t * 2.2 * f.s + f.p) + 1) / 2; if (a < .5) continue; g.d(`rgba(214,255,140,${Math.min(1, (a - .5) * 2.4 * this.a).toFixed(2)})`, f.x + Math.sin(this.t * .5 * f.s + f.p) * 8, f.y + Math.cos(this.t * .4 * f.s + f.p) * 4, 2, 2); } } });
/* gulls wheel over the harbour */
LIFE.gulls = () => ({ g: Array.from({ length: 2 }, () => ({ cx: rand(90, 170), cy: rand(48, 58), r: rand(10, 22), a: rand(0, 6.28), sp: rand(.4, .7) * (Math.random() < .5 ? -1 : 1) })),
  step(dt) { this.t = (this.t || 0) + dt; for (const q of this.g) q.a += q.sp * dt; },
  draw(g) { for (const q of this.g) { const x = q.cx + Math.cos(q.a) * q.r * 1.6, y = q.cy + Math.sin(q.a) * q.r * .4, f = Math.floor(this.t * 4 + q.r) % 2; g.put('gull' + f, Math.round(x) - 2, Math.round(y) + (f ? 0 : 1)); } } });
/* embers lift off a fire and fade */
LIFE.embers = (x0, x1, y0, rise = 26) => ({ e: [], wait: 0,
  step(dt) { if ((this.wait -= dt) <= 0 && this.e.length < 9) { this.e.push({ x: rand(x0, x1), y: y0, t: 0, life: rand(1, 2), dx: rand(-4, 4) }); this.wait = rand(.25, .8); }
    this.e = this.e.filter(e => (e.t += dt) < e.life); },
  draw(g) { for (const e of this.e) { const k = e.t / e.life; g.at('ember', e.x + e.dx * k + Math.sin(e.t * 5) * .8, e.y - k * rise, [0, Math.min(3, Math.floor(k * 4))]); } } });
/* steam and smoke: puffs that swell, drift and thin out */
LIFE.steam = (x, y, n = () => 2, col = '#a8b4c0', rise = 18) => ({ p: [], wait: 0,
  step(dt) { if ((this.wait -= dt) <= 0 && this.p.length < n() * 2) { this.p.push({ t: 0, life: rand(1.6, 2.6), dx: rand(-1.5, 1.5) }); this.wait = rand(.5, 1.2) / Math.max(1, n() * .6); }
    this.p = this.p.filter(q => (q.t += dt) < q.life); },
  draw(g) { for (const q of this.p) { const k = q.t / q.life; g.x.globalAlpha = .8 * (1 - k) * Math.min(1, q.t * 3); g.at('puff', x + q.dx + k * 5 + Math.sin(q.t * 2) - 3.3, y - k * rise - 3, [col, Math.min(2, Math.floor(k * 3))]); } g.x.globalAlpha = 1; } });
/* the pot bubbles at its rim */
LIFE.bubbles = (x, y, w) => ({ b: [], step(dt) { if (Math.random() < dt * 4 && this.b.length < 4) this.b.push({ x: x + rand(0, w), t: 0 }); this.b = this.b.filter(q => (q.t += dt) < .5); },
  draw(g) { for (const q of this.b) g.put('bubble', q.x, y, [0, q.t < .3 ? 0 : 1]); } });
/* a cat asleep by the warm hearth: breathes, flicks its tail, now and then lifts its head and looks about */
LIFE.cat = (x, y, col = '#e0a060') => ({ wait: rand(6, 12), mode: 'sleep',
  step(dt) { this.t = (this.t || 0) + dt; if ((this.wait -= dt) <= 0) { this.mode = this.mode === 'sleep' ? 'look' : 'sleep'; this.wait = this.mode === 'look' ? rand(2, 4) : rand(10, 22); } },
  draw(g) { g.put((this.mode === 'look' ? 'catLook' : 'catSleep') + (Math.sin(this.t * 1.6) > .2 ? 0 : 1), x - 1, y, [col]); } });
/* a mouse scurries along the skirting, stops to sniff, runs on */
LIFE.mouse = (y = 96) => ({ x: -5, mode: 'away', wait: rand(5, 12), dir: 1,
  step(dt) { this.t = (this.t || 0) + dt; if (this.mode === 'away') { if ((this.wait -= dt) <= 0) { this.mode = 'run'; this.dir = Math.random() < .5 ? 1 : -1; this.x = this.dir > 0 ? 50 : 190; this.stop = rand(90, 150); } return; }
    if (this.mode === 'sniff') { if ((this.wait -= dt) <= 0) this.mode = 'off'; return; }
    this.x += this.dir * 40 * dt; if (this.mode === 'run' && Math.abs(this.x - this.stop) < 2) { this.mode = 'sniff'; this.wait = rand(.8, 1.8); }
    if (this.x < 40 || this.x > 200) { this.mode = 'away'; this.wait = rand(14, 30); } },
  draw(g) { if (this.mode !== 'away') g.put('mouse0', Math.round(this.x) - 2 + (this.mode === 'sniff' && Math.sin(this.t * 14) > 0 ? .33 : 0), y, NOARG, this.dir); } });
/* a sparrow or a crow hops about the yard floor and pecks */
LIFE.hopper = (x0, x1, y, col = '#8a6a4a', belly = '#d8c8a8') => ({ x: rand(x0, x1), dir: 1, wait: rand(1, 3), mode: 'peck',
  step(dt) { this.t = (this.t || 0) + dt; if (this.mode === 'peck') { if ((this.wait -= dt) <= 0) { this.mode = 'hop'; this.h = 0; this.dir = Math.random() < .5 ? -1 : 1; } }
    else { this.h += dt; this.x = clamp(this.x + this.dir * 16 * dt, x0, x1); if (this.h > .25) { this.mode = Math.random() < .3 ? 'hop' : 'peck'; this.h = 0; this.wait = rand(.8, 3); } } },
  draw(g) { g.put(this.mode === 'peck' && Math.sin(this.t * 7) > .4 ? 'hopperPeck' : 'hopper0', Math.round(this.x) - 1, y - (this.mode === 'hop' ? 1 : 0), [col, belly], this.dir); } });
/* magic motes rise from the circle and twinkle */
LIFE.motes = (box = [70, 60, 170, 96], col = '200,176,255') => LIFE.dust(box, col);
/* a candle on the herbalist's table: a moth circles it after dark, a bee visits the herbs by day */
LIFE.candle = (x, y) => ({ step(dt) { this.t = (this.t || 0) + dt; },
  fixed(g, L) { g.put('candle', x - 1.33, y - 1); if (L.still) g.at('flame', x - .67, y - 6.67, [0, 0]); },
  draw(g) { g.at('flame', x - .67, y - 6.67, [0, Math.sin(this.t * 9) > .3 ? 1 : 0]); } });
/* the forge's ash door at the foot of the hearth: the coals glow and flicker, and an ember slips up now and then */
LIFE.ashdoor = (x, y) => { const e = LIFE.embers(x + 2, x + 9, y, 16), d0 = e.draw;
  e.fixed = (g, L) => { if (L.still) g.at('ashdoor', x, y, [0, 0]); };
  e.draw = function (g) { const t = performance.now() / 1000; g.at('ashdoor', x, y, [0, Math.sin(t * 3) + Math.sin(t * 4.3) > .2 ? 1 : 0]); d0.call(this, g); };
  return e; };
LIFE.moth = (x, y) => ({ step(dt, L) { this.t = (this.t || 0) + dt; this.vis = L.dark > .45; },
  draw(g) { if (!this.vis) return; const a = this.t * 2.6, mx = x + Math.cos(a) * 5 + Math.sin(a * 2.3) * 1.5, my = y - 7 + Math.sin(a) * 3, f = Math.floor(this.t * 14) % 2; g.at('moth' + f, mx - 1.5, my - 1); } });
LIFE.bee = (box) => ({ x: (box[0] + box[2]) / 2, y: (box[1] + box[3]) / 2, wait: 0, step(dt, L) { this.t = (this.t || 0) + dt; this.vis = L.dark < .4; if ((this.wait -= dt) <= 0) { this.gx = rand(box[0], box[2]); this.gy = rand(box[1], box[3]); this.wait = rand(.6, 2); } this.x += (this.gx - this.x) * Math.min(1, dt * 3) + Math.sin(this.t * 13) * .15; this.y += (this.gy - this.y) * Math.min(1, dt * 3); },
  draw(g) { if (this.vis) g.at('bee' + Math.floor(this.t * 20) % 2, this.x, this.y, NOARG, this.gx < this.x ? -1 : 1); } });
/* which life belongs where (district coordinates of the painted scene) */
const lifeFor = (spec, P) => { const id = spec.id;
  if (id === 'wood') return [LIFE.squirrel(), LIFE.birds(52)];
  if (id === 'mine') return [LIFE.drip(), LIFE.dust([142, 58, 178, 84])];
  if (id === 'fish') return [LIFE.shoal(), LIFE.fishjump([130, 64, 200, 74]), LIFE.dragonfly()];
  if (id === 'haul') return [LIFE.gulls(), LIFE.fishjump([140, 58, 220, 74])];
  if (id === 'thieve') return [LIFE.pigeon(), LIFE.birds(30)];
  if (id === 'hoe') return [LIFE.robin(), LIFE.birds(40)];
  if (id === 'comb') return [LIFE.birds(40)];
  if (id === 'hunt' || id === 'capture' || id === 'stake') return [LIFE.rabbit(), LIFE.butterfly([70, 66, 190, 88], true), LIFE.fireflies()];
  if (id === 'forge') return [LIFE.ashdoor(166, 75), LIFE.embers(158, 186, 61, 24)];
  if (id === 'smelt') return [LIFE.embers(118, 122, 69, 18), LIFE.steam(120, 66, () => 1, '#8c8488', 20)];
  if (id === 'cook') return [LIFE.steam(120, 83, () => 1 + Math.min(3, Math.floor(((ses && ses.n) || 0) / 2))), LIFE.bubbles(117, 85, 6), LIFE.cat(64, 95)];
  if (id === 'saw') return [LIFE.hopper(144, 186, 96), LIFE.dust([140, 60, 186, 92])];
  if (id === 'stitch') return [LIFE.mouse(97)];
  if (id === 'runes' || id === 'engrave' || id === 'alch') return [LIFE.motes()];
  if (id === 'grind') return [LIFE.candle(134, 87), LIFE.moth(134, 87), LIFE.bee([136, 66, 176, 84])];
  if (id === 'survey') return [LIFE.butterfly([136, 64, 186, 86], true), LIFE.birds(46)];
  if (id === 'jab' || id === 'duck' || id === 'lift') return [LIFE.pigeon(150, 180, 97), LIFE.birds(44)];
  if (id === 'pell' || id === 'butts') return [LIFE.hopper(146, 190, 96, '#2a2a34', '#3a3a48')];
  return []; };

/* ---------- weather and light ---------- */
const tintOf = ({ dark, warm }) => { const sun = [255, 176, 120], night = [70, 84, 150];
  const a = [255, 255, 255].map((v, i) => v + (sun[i] - v) * warm * .45); return a.map((v, i) => Math.round(v + (night[i] - v) * dark * .72 * (1 - warm * .4))); };
Q.workTint = h => tintOf(Q.townLight(h == null ? Q.townHour() : h)); /* the hour's wash, for a picture that stands beside a scene (js/farm_estate.js) */
const SEASON = { autumn: [['#d07a34', '#8e4a24'], ['#b9502e', '#7c3222'], ['#dcae4c', '#a07430']], spring: [['#f4c4d0', '#d696a8'], ['#f8dce4', '#dcb0c0'], ['#ffffff', '#dcd6e4']] };
const weatherStep = (L, dt) => { const wx = L.weather, ox = L.ox || 0, oy = L.oy || 0, want = Math.round((wx === 'rain' ? 56 : wx === 'snow' ? 38 : 0) * (L.sw || DW) / DW * (DH + (L.oy || 0)) / DH), G = L.A ? L.A.B : 95;
  if (L.drops.length < want) for (let i = 0; i < Math.min(4, want - L.drops.length); i++) L.drops.push({ x: rand(-10 - ox, DW + 20 + ox), y: rand(-DH * .6 - oy, -oy), kind: wx, s: wx === 'rain' ? rand(120, 160) : rand(8, 14), p: rand(0, 6.28), big: Math.random() < .2 });
  L.drops = L.drops.filter(d => { if (d.kind === 'rain') { d.y += d.s * dt; d.x -= d.s * .18 * dt; } else { d.y += d.s * dt; d.x += Math.sin(L.t * 1.3 + d.p) * 4 * dt; }
    if (d.y > (L.P.dk === 'fish' ? 76 : DH)) { if (L.drops.length > want) return false; d.y = -3 - oy; d.x = rand(-10 - ox, DW + 20 + ox); } return true; });
  /* rain rings the puddles and the water; snow settles in flecks that fill in over a minute and a half, and melts when it stops */
  if (wx === 'rain' && Math.random() < dt * 9) L.rings.push({ x: rand(40, 200), y: rand(G - 1, L.P.dk === 'fish' ? 76 : 99), t: 0 });
  L.rings = L.rings.filter(r => (r.t += dt) < .5);
  L.snow = clamp(L.snow + (wx === 'snow' ? dt / 30 : -dt / 50), 0, 3);
  if (L.season === 'autumn' || L.season === 'spring') { if (!L.fall) L.fall = Array.from({ length: 6 }, () => ({ x: rand(0, DW), y: rand(0, DH), p: rand(0, 6.28), s: rand(6, 11), c: Math.floor(rand(0, 3)) }));
    for (const f of L.fall) { f.y += f.s * dt; f.x += Math.sin(L.t * 1.1 + f.p) * 7 * dt - 2 * dt; if (f.y > DH || f.x < -4) { f.y = -3; f.x = rand(0, DW + 30); } } } };
const drawLife = (L, g) => { g.x.clearRect(0, 0, DW, DH); for (const c of L.critters) if (c.fixed) c.fixed(g, L); if (L.still) return;
  for (const c of L.critters) c.draw(g, L);
  if (!L.P.out) return;
  /* settled snow along the ground and on the pile */
  if (L.snow > .05) { const k = L.snow / 3; for (const s of L.spots) if (k > s.th) { const c = s.y > L.A.B - 2 ? 'rgba(250,252,255,.92)' : 'rgba(240,246,252,.8)'; g.d(c, s.x + U, s.y + U, s.w * FK - 2, 2); g.d(c, s.x, s.y + 2 * U, s.w * FK, 1); } }
  for (const r of L.rings) g.ring('rgba(210,228,240,.7)', r.x, r.y, .6 + r.t * 5);
  /* the season: a leaf or a petal turning as it falls (in the light of the hour, under the wash) */
  if (L.fall && (L.season === 'autumn' || L.season === 'spring')) for (const f of L.fall) { const [c, dk] = SEASON[L.season][f.c];
    if (Math.sin(L.t * 3 + f.p) > 0) { g.d(c, f.x + U, f.y, 4, 1); g.d(c, f.x, f.y + U, 6, 1); g.d(dk, f.x + 2 * U, f.y + U, 3, 1); g.d(c, f.x + U, f.y + 2 * U, 3, 1); } else { g.d(c, f.x, f.y, 1, 4); g.d(dk, f.x + U, f.y + U, 1, 2); } } };
const drawSky = (L, g) => { const ox = L.ox || 0; g.x.setTransform(1, 0, 0, 1, 0, 0); g.x.clearRect(0, 0, g.x.canvas.width, g.x.canvas.height); g.x.setTransform(FK, 0, 0, FK, ox * FK, (L.oy || 0) * FK); const P = L.P, dk = L.dark;
  if (P.out) {
    /* stars over the skyline after dark */
    const T = L.A && L.A.T || [0, 0, 0, 0]; /* none on the tree */
    if (dk > .45 && P.sky) for (const s of L.stars) if (s.y < P.sky && (s.x < T[0] || s.x > T[2] || s.y < T[1])) g.d(`rgba(255,250,232,${((dk - .45) / .55 * (.5 + .4 * Math.sin(L.t * 1.5 + s.p))).toFixed(2)})`, s.x + U, s.y + U, s.p > 4.5 ? 2 : 1, 1);
    /* clouds cross the sky, sea mist lies along the ground: behind the tree, which is cut out of them */
    if (!L.still && (L.weather === 'mist' || L.weather === 'cloud')) { const cl = L.weather === 'cloud', oy = L.oy || 0, n = cl ? 6 : 9, W0 = DW + 2 * ox, low = (P.sky || 44) - 14;
      g.x.globalAlpha = (cl ? .8 : .4) * (1 - dk * .55); for (let i = 0; i < n; i++) { const span = W0 + 80, off = (L.t * (cl ? 1.6 + i % 3 * .5 : 2.4 + i % 3) + i * span * .382) % span - 75 - ox, y = cl ? -oy + 2 + (i * 5 % n) / n * (low + oy) : 52 + (i * 4 % 9) * 4 + Math.sin(L.t * .2 + i) * 1.5; g.at(cl ? 'cloud' : 'bank', off, y, [0, i]); } g.x.globalAlpha = 1;
      const im = T[2] - T[0] > 40 && L.sc.querySelector('.scene-target img'); if (im && im.naturalWidth) { g.x.globalCompositeOperation = 'destination-out'; g.x.drawImage(im, T[0], T[1], T[2] - T[0], T[3] - T[1]); g.x.globalCompositeOperation = 'source-over'; } }
    /* the lantern lights at dusk */
    if (P.lamp) { const [lx, ly, pole, painted] = P.lamp, lit = dk > .2;
      if (lit) { const a = clamp((dk - .2) / .6) * .11; for (const [rx, ry] of [[17, 13], [9, 7]]) g.ell(`rgba(255,206,122,${a.toFixed(3)})`, lx + .5, ly, rx, ry); }
      if (!painted) { if (pole - ly > 4) g.put('stand', lx - 1.33, pole - 1); g.put('lantern', lx - 1.33, ly + 1, [0, lit ? 1 : 0]); } }
    if (L.still) return;
    for (const d of L.drops) { if (d.kind === 'rain') { /* a thin slanted streak, brighter at its head */ g.d('rgba(206,222,242,.4)', d.x + 2 * U, d.y - 2, 1, 3); g.d('rgba(206,222,242,.6)', d.x + U, d.y - 1, 1, 3); g.d('rgba(226,236,250,.8)', d.x, d.y, 1, 3); }
      else if (d.big) { g.d('rgba(252,253,255,.95)', d.x + U, d.y, 1, 3); g.d('rgba(252,253,255,.95)', d.x, d.y + U, 3, 1); } else g.d('rgba(252,253,255,.95)', d.x, d.y, 2, 2); }
    return; }
  /* indoors: the hour and the weather only in the window panes. The view through them is the painting's own, by day */
  const fill = (c, X, Y, w, h) => { g.x.fillStyle = c; g.x.fillRect(X, Y, w, h); }, fall = (h, v, i) => L.t * v / (h + 2) + i * .618;
  P.windows.forEach(([X, Y, w, h], n) => {
    if (L.warm > .05) fill(`rgba(240,150,90,${(L.warm * .3).toFixed(2)})`, X, Y, w, h); if (dk > .05) fill(`rgba(22,28,64,${(dk * .62).toFixed(2)})`, X, Y, w, h);
    if (dk > .6 && L.weather === 'clear') { g.d('#f2ecd8', X + w * (n % 2 ? .3 : .68), Y + h * .14); if (n % 3 < 2) g.d('#c8cbe4', X + w * (n % 2 ? .74 : .22), Y + h * .3); }
    if (L.still) return; const wx = L.weather, m = Math.min(9, Math.max(3, Math.round(w * h / 30)));
    if (wx === 'rain') for (let i = 0; i < m; i++) { const f = fall(h, 26, i), c = Math.floor(f), y = (f - c) * (h + 2) - 2, a = Math.max(0, y), b = Math.min(h, y + 2); if (b > a) fill('rgba(214,228,244,.75)', X + rd((i * .381 + c * .23) % 1 * (w - U)), Y + rd(a), U, Math.max(U, rd(b - a))); }
    else if (wx === 'snow') for (let i = 0; i < m; i++) { const f = fall(h, 3.4, i), c = Math.floor(f), y = (f - c) * (h + 2) - 1; if (y >= 0 && y < h - 1) g.d('#f6f9ff', X + clamp((i * .381 + c * .23) % 1 * w + Math.sin(L.t + i) * .8, 0, w - 2 * U), Y + y, 2, 2); }
    else if (wx === 'mist') { fill('rgba(226,232,238,.3)', X, Y, w, h); fill('rgba(226,232,238,.26)', X, Y + rd(h * .52), w, rd(h * .48)); }
    else if (wx === 'cloud') fill('rgba(214,224,232,.24)', X, Y, w, rd(h * .45)); }); };

/* ---------- mounting the layers on the live rig's scene ---------- */
const canvas = (cls, z, lw = DW, lh = DH) => { const c = document.createElement('canvas'); c.width = lw * FK; c.height = lh * FK; if (FK > 1) { const x = c.getContext('2d'); x.scale(FK, FK); x.imageSmoothingEnabled = false; } c.className = 'work-layer ' + cls; c.setAttribute('aria-hidden', 'true'); if (z != null) c.style.zIndex = z; return c; };
let L = null;
const mount = r => {
  const sc = r.sc; sc.querySelectorAll(':scope > .work-layer, :scope > .work-tint').forEach(e => e.remove());
  /* the weather spans the whole frame: where the frame is wider than the district (the full-width scene on big windows,
     its sides the district mirrored) the sky layer is as wide as the frame, the district's own 240 in its middle */
  const wide = Math.max(DW, 2 * Math.ceil((sc.clientWidth || 0) / PX / 2)), ox = (wide - DW) / 2, tall = Math.max(DH, Math.ceil((sc.clientHeight || 0) / PX)), oy = tall - DH;
  const marks = canvas('work-marks'), life = canvas('work-life'), sky = canvas('work-sky', null, wide, tall), tint = document.createElement('div'); tint.className = 'work-tint'; tint.setAttribute('aria-hidden', 'true');
  if (wide > DW) sky.style.setProperty('--sky-w', wide * PX + 'px'); if (tall > DH) sky.style.setProperty('--sky-h', tall * PX + 'px'); sc.prepend(marks, life); sc.append(tint, sky); /* the marks and the life behind the station, the companion and the hero; the wash and the weather over them */
  /* the piece being worked (polish stage 9): over the station, under the hero */
  const prog = canvas('work-prog'); const stn = sc.querySelector(':scope > .work-station'); if (stn) stn.after(prog); else sc.prepend(prog);
  /* centred on the frame and on its floor like the painting and the station, on every page */
  for (const [c, w, h] of [[marks, DW, DH], [life, DW, DH], [prog, DW, DH], [sky, wide, tall]]) for (const [k, v] of [['left', `calc(50% - ${w * PX / 2}px)`], ['top', 'auto'], ['bottom', '0'], ['width', w * PX + 'px'], ['height', h * PX + 'px']]) c.style.setProperty(k, v, 'important');
  const P = placeOf(sc), seed = [...String(r.spec.id)].reduce((h, c) => h * 31 + c.charCodeAt(0) >>> 0, 7);
  let s = seed; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  L = { r, sc, P, marks, life, sky, tint, prog, gp: pen(prog.getContext('2d')), pstep: -1, gm: pen(marks.getContext('2d')), gl: pen(life.getContext('2d')), gs: pen(sky.getContext('2d')),
    critters: lifeFor(r.spec, P), drops: [], rings: [], snow: 0, t: 0, rev: -1, measured: 0, weather: 'clear', wxAt: 0, dark: 0, warm: 0, ox, oy, sw: wide,
    stars: Array.from({ length: Math.round(26 * wide / DW) }, () => ({ x: Math.floor(rnd() * wide) - ox, y: Math.floor(rnd() * 50), p: rnd() * 6.28 })),
    /* where snow settles first: flecks over the ground in front, filling in as it lies deeper */
    spots: Array.from({ length: 260 }, () => ({ x: Math.floor(rnd() * DW), y: 0, f: rnd(), th: rnd() * .9, w: 1 + Math.floor(rnd() * 3) })) };
  sc._ws = L; ses && (ses.rev++); return L; };
/* where the rig and the target are, in district pixels (measured when the marks are drawn, at most twice a second) */
const spanOf = (img, box, Y) => { try { const w = img.naturalWidth, h = img.naturalHeight; if (!w) return null; const c = spanOf.c || (spanOf.c = document.createElement('canvas')); c.width = w; c.height = h; const x = c.getContext('2d'); x.clearRect(0, 0, w, h); x.drawImage(img, 0, 0);
  const row = Math.round((Y - box[1]) / (box[3] - box[1]) * h); if (row < 0 || row >= h) return null; const d = x.getImageData(0, row, w, 1).data; let a = -1, b = -1;
  for (let i = 0; i < w; i++) if (d[i * 4 + 3] > 40) { if (a < 0) a = i; b = i; } else if (a >= 0) break; if (a < 0) return null; const k = (box[2] - box[0]) / w; return [box[0] + a * k, box[0] + (b + 1) * k]; } catch (e) { return null; } };
const measure = (L, now) => { const { r, sc } = L, spec = r.spec, GY = DH - (spec.ground || 4);
  const A = { GY, B: GY - 1, X0: 120, C: r.contactStage ? [120 + r.contactStage[0], GY + r.contactStage[1]] : [120, GY - 10], T: null, span: null };
  const img = sc.querySelector('.scene-target img');
  if (img && !sc.querySelector('.scene-target.on-station,.scene-target.rig-hidden')) { const sr = sc.getBoundingClientRect(), k = sr.width / (sc.offsetWidth || 1) || 1, ir = img.getBoundingClientRect();
    const ox = sc.clientWidth / 2 - DW * PX / 2, oy = sc.clientHeight - DH * PX, tx = v => ((v - sr.left) / k - sc.clientLeft - ox) / PX, ty = v => ((v - sr.top) / k - sc.clientTop - oy) / PX;
    A.T = [tx(ir.left), ty(ir.top), tx(ir.right), ty(ir.bottom)]; A.span = spanOf(img, A.T, A.C[1]); }
  if (!A.span) A.span = [A.C[0], A.C[0] + 6];
  L.A = A; L.measured = now; for (const s of L.spots) s.y = Math.min(DH - 1, Math.round(A.B - 9 + s.f * (DH - A.B + 9))); return A; };
const paintMarks = (L, now) => { const m = MARK[L.r.spec.id], g = L.gm; g.x.clearRect(0, 0, DW, DH); if (!m || !ses) return;
  if (!W()) return; m.draw(g, L.A, ses.items, now); if (m.over) { L.gp.x.clearRect(0, 0, DW, DH); m.over(L.gp, L.A, ses.items); } };

/* ---------- the piece being worked shows how far along it is (polish stage 9, owner 29 Nov 2026) ----------
   Drawn at the tool's contact point in the district's pixels, in PSTEPS steps of the running action (never a blur),
   repainted only when the step changes: stitches march along the hide at the bench, a glyph is cut stroke by stroke on
   the rune slab and the enchanting plate, the mortar's leaves turn the colour of the brew, a survey's map fills in
   line by line, and rings spread on the water as a bite comes. Under calm the piece shows finished, still. */
const PSTEPS = 8;
/* each is its own drawing with f from 0 to 8 (js/hand_work_3.js), set where the tool meets it: the slab and the plate stand on the block, their mark past the hand */
const PROG = {
  stitch(g, A, f) { g.at('seam', Math.round(A.C[0]) - 1, Math.round(A.C[1]) - 3.33, [itemCol(outOf(ses)), f]); },
  runes(g, A, f) { g.at('slab', Math.round(A.C[0]) - 4.33, Math.round(A.C[1]) - 7.67, [itemCol(outOf(ses)), f]); },
  engrave(g, A, f) { g.at('etch', Math.round(A.C[0]) - 4.33, Math.round(A.C[1]) - 7.67, [outOf(ses), f]); },
  grind(g, A, f) { g.at('mash', A.X0 + 1, A.GY - 17, [itemCol(outOf(ses)), f]); },
  /* the route inked onto the chart already on the survey table */
  survey(g, A, f) { g.at('route', Math.round(A.C[0]) + 1, Math.round(A.C[1]) - 4, [0, f]); },
  fish(g, A, f) { if (f < 5 || f > 6) return; const cx = 118, cy = 77, r = 1 + (f / PSTEPS - .55) / .45 * 5;
    g.ring('#d8ecf4', cx, cy, r); if (r > 3) g.ring('rgba(216,236,244,.45)', cx, cy, r - 2.5); }
};
const actFrac = () => (Q.workFrac ? Q.workFrac() : 0);
const paintProg = (L, calm) => { const P = PROG[L.r.spec.id]; if (!P || !L.A || !ses || !W()) { if (L.pstep !== -2 && !(MARK[L.r.spec.id] || {}).over) { L.gp.x.clearRect(0, 0, DW, DH); L.pstep = -2; } return; }
  const step = calm ? PSTEPS : Math.min(PSTEPS, Math.floor(actFrac() * PSTEPS)); if (step === L.pstep) return; L.pstep = step;
  L.gp.x.clearRect(0, 0, DW, DH); P(L.gp, L.A, step); };

/* ---------- the clock ---------- */
/* an idle work scene (nothing running) still takes the town's hour, so a night page shows no daylight square
   (28 Nov 2026, the dark-theme audit); indoors only a little, as a lamp-lit room */
let idleView = null, idleScenes = null, idleAt = 0;
const idle = now => { if (now - idleAt < 500) return; idleAt = now; const v = document.getElementById('view'); if (v !== idleView) { idleView = v; idleScenes = v ? v.getElementsByClassName('activity-scene') : null; }
  if (!idleScenes || !Q.townLight || !Q.townHour) return; const light = Q.townLight(Q.townHour());
  for (const sc of idleScenes) { let t = sc.querySelector(':scope > .work-tint'); if (!t) { t = document.createElement('div'); t.className = 'work-tint'; t.setAttribute('aria-hidden', 'true'); sc.appendChild(t); }
    const out = placeOf(sc).out, [tr, tg, tb] = tintOf(out ? light : { dark: light.dark * .4, warm: light.warm * .5 }), col = `rgb(${tr},${tg},${tb})`; if (t.style.backgroundColor !== col) t.style.backgroundColor = col; } };
const loop = (dt, now) => {
  const r = R().live; if (!r || !r.sc || !r.sc.isConnected) { L = null; idle(now); return; }
  const s = session(); if (!s) return;
  if ((r.spec.id === 'pell' || r.spec.id === 'butts') && !s.drill) s.drill = r.ctx && r.ctx.drill;
  if ((r.spec.id === 'jab' || r.spec.id === 'lift') && !s.course) s.course = r.ctx && r.ctx.course;
  if (!L || L.r !== r || r.sc._ws !== L) { mount(r); measure(L, now); }
  if (now - L.measured > 2000) measure(L, now);
  const calm = still(); L.still = calm;
  /* the hour and the weather: read twice a second */
  if (now - L.wxAt > 500) { L.wxAt = now; const town = S().town, light = Q.townLight ? Q.townLight(Q.townHour()) : { dark: 0, warm: 0, phase: 'day' };
    L.dark = light.dark; L.warm = light.warm; L.phase = light.phase; L.weather = L.P.out || L.P.windows.length ? (Q.townWeather ? Q.townWeather(town) : 'clear') : 'clear'; L.season = Q.season ? Q.season() : '';
    const [tr, tg, tb] = L.P.out ? tintOf(light) : [255, 255, 255], col = `rgb(${tr},${tg},${tb})`; if (L.tint.style.backgroundColor !== col) L.tint.style.backgroundColor = col; L.tint.dataset.phase = light.phase; }
  /* the marks: redrawn when something changed, and while a fresh piece is still cooling */
  const hot = MARK[r.spec.id] && MARK[r.spec.id].hot && !calm && s.items.some(it => it.t && now - it.t < HOT + 200);
  if (L.rev !== s.rev || L.ses !== s || (hot && now - (L.hotAt || 0) > 120)) { if (L.ses !== s) measure(L, now); L.ses = s; L.rev = s.rev; L.hotAt = now; paintMarks(L, now); }
  paintProg(L, calm);
  /* life and weather: only while things may move */
  if (!calm) { L.t += dt; for (const c of L.critters) c.step(dt, L); if (L.P.out) weatherStep(L, dt); else L.drops.length = 0; }
  else { L.drops.length = 0; L.rings.length = 0; }
  if (!calm || !L.calmDrawn || now - L.calmDrawn > 1000) { drawLife(L, L.gl); drawSky(L, L.gs); L.calmDrawn = calm ? now : 0; }
};
Q.frame.add(loop); /* the shared animation clock (util.js), after strike_sync.js's */

/* ---------- strikes and yields ---------- */
const live = () => !(Q.sim && Q.sim.on) && !Q.forecasting;
const strike = (r, b) => { if (!live()) return; const s = session(); if (!s || !r || !r.act || keyOf(r.act) !== s.key || !r.sc || !r.sc.isConnected) return; const m = MARK[r.spec.id]; s.s++;
  if (!L || L.r !== r || r.sc._ws !== L) { mount(r); measure(L, performance.now()); }
  if (m && m.strike) { m.strike(L.A, b); s.rev++; } };
Q.on('workcycle', e => { if (!live() || !e) return; const s = session(); if (!s || e.kind !== s.kind || e.id !== s.id) return; const spec = R().specFor({ kind: e.kind, id: e.id }), m = spec && MARK[spec.id]; if (!m) return;
  if (m.any && m.tried) m.tried();
  const q = e.quantity || 0; if (q <= 0) { s.rev++; return; }
  const burnt = Q.S.stats ? Q.S.stats.burn || 0 : 0, wasBurnt = burnt > (s.burnSeen == null ? burnt : s.burnSeen); s.burnSeen = burnt;
  s.n += q; if (wasBurnt) s.burnt++;
  for (let i = 0; i < q && s.items.length < (m.cap || 0); i++) s.items.push({ t: m.hot ? performance.now() : 0, burnt: wasBurnt && i === 0 });
  s.rev++; });
/* a new activity clears the scene; the same one carries on where it was */
Q.on('act', () => { const s = session(); if (s && s.burnSeen == null) s.burnSeen = Q.S.stats ? Q.S.stats.burn || 0 : 0; });

Q.workScenes = {
  strike, MARK: Object.keys(MARK), LIFE: Object.keys(LIFE),
  /* a new tree or rock in the same place (js/work_progress.js): the notch, pits and chips start again; the pile stays */
  resetTarget: () => { if (!ses) return; ses.notch = 0; ses.pits = []; ses.bits = []; ses.rev++; },
  /* for tests: what the scene is showing now */
  live: () => { const r = R().live; return { key: ses && ses.key, spec: r && r.spec.id, strikes: ses ? ses.s : 0, yields: ses ? ses.n : 0, pile: ses ? ses.items.length : 0, cap: r && MARK[r.spec.id] ? MARK[r.spec.id].cap : 0, bits: ses ? ses.bits.length : 0,
    mounted: !!(L && L.sc.isConnected), outdoor: !!(L && L.P.out), weather: L ? L.weather : null, drops: L ? L.drops.length : 0, still: !!(L && L.still), phase: L ? L.phase : null, tint: L ? L.tint.style.backgroundColor : null,
    critters: L ? L.critters.length : 0, lifeInk: L ? ink(L.life) : 0, skyInk: L ? ink(L.sky) : 0, marksInk: L ? ink(L.marks) : 0 }; },
  /* for screenshots and tests: replay n strikes and n yields through the same paths as real work */
  fake: n => { const r = R().live; if (!r) return; for (let i = 0; i < n; i++) { for (const b of r.spec.beats || []) strike(r, b); Q.emit('workcycle', { kind: r.act.kind, id: r.act.id, quantity: 1 }); } }
};
/* painted pixels on a layer (how tests tell "showing" from "empty") */
const ink = c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; };
})();
