/* Thieving's burglaries and heists at real size (owner, 12 Dec 2026: "the cottage is far too small ... consider actual
   house sizing!"; js/thieving_jobs.js has the rules, D.BURGLE_PLAN and D.HEIST_LOCK the rooms and the locks).
   The work scene is 240 x 100 district px at 3x with the hero 1.83 m tall (31 drawn rows), so a metre is 31 / 1.83 =
   16.9 district px (about 51 design px) and the scene stands 5.9 m tall. This file is the plan in metres (where each
   room, piece and lock stands), the hero's path through it and the live scene; the drawings are made by hand at one art
   pixel to one design pixel in js/hand_thieving_1.js and js/hand_thieving_2.js (A.HANDMADE.THIEVING; owner, 23 Dec 2026),
   at the same sizes: a cottage door is 2 m, a window sill 0.9 m, a single storey's eaves 2.7 m and its ridge 5.5 m, a
   two-storey house cropped at its roof, a strongbox 0.5 m on a 0.75 m table, a safe's dial at chest height, a vault
   door 2.4 m. A building is a cutaway with its front wall taken off. Without the drawings there is no set and the scene
   keeps its street.
   - The set is a canvas behind the hero in the work scene, its ground on the scene's ground line, cropped by the frame
     and never shrunk; a building wider than the frame pans to keep the hero in view.
   - The hero walks from the door (window, roof) to each room's furniture in the side-on stride, climbs the stair, and
     works the furniture with the work rig (js/work_rig.js rifle, rifle_lo, rifle_hi); a room already done this job
     stays emptied (drawers out, lid up) until the job starts again at the door.
   - A heist is one lock in its room: the dial or the pick turns with each try, the lock's tumbler pins show what is
     learned (lit), the next one jiggles, a learned one clicks in with a flash, and the door or lid swings open when the
     lock opens (Q.emit 'tumbler', 'thiefopen').
   - The cards (64 x 64, A.NODE_BIG 'thieve:<id>') are drawn in js/hand_marks_1.js.
   Presentation only: nothing here changes the save or a roll; nothing runs in a simulation, forecast or hidden window;
   under calm and reduced motion the hero stands at the current room and nothing moves. */
(() => {
const Q = window.DQ, D = Q && Q.data, A = Q && Q.pixelArt; if (!A || !D || !D.BURGLE_PLAN) return;
const MPX = 31 / 1.83; /* district px a metre */
const RB = (Q.REAL_SIZE && Q.REAL_SIZE.BUILDING) || {}, RL = (Q.REAL_SIZE && Q.REAL_SIZE.LOCK) || {}; /* js/real_size.js */
const STOREY = RB.storey || 2.6, SLAB = RB.slab || .24, WALL = RB.wall || .3, DOORH = RB.door || 2.0, SILL = RB.sill || .9, TABLE = RB.table || .75;
const HAND_ART = () => (A.HANDMADE && A.HANDMADE.THIEVING) || null;

/* ---------- each town's way of building: how high its ridge stands (its look is in js/hand_thieving_1.js and _2.js) ---------- */
const LOOKS = { cottage: { ridge: 5.5 }, mill: { ridge: 8.4 }, granary: { ridge: 8.8 }, shack: { ridge: 4.9, water: true }, harbour: { ridge: 8.6 }, fort: { ridge: 8.6 }, hut: { ridge: 5.2 }, cave: {}, abbey: { ridge: 8.6 }, vault: { arch: true }, basalt: { ridge: 5.8 } };

/* ---------- furniture: how wide each piece is, in metres ---------- */
const FW = { desk: 1.2, sacks: 1.25, chest: .9, dresser: 1.2, drawers: .9, wardrobe: 1.0, shelf: 1.2, nets: 1.3, smoke: 1.1, cabinet: .9, strongbox: .9, rack: 1.3, crates: 1.2, barrels: 1.1, cauldron: .9, coins: 1.6, geode: 1.1, altar: 1.2,
  bed: 1.9, bunk: 1.9, table: 1.1, stool: .4, chair: .5, hearth: 1.3, sackpile: .9, saddle: .7, barrel: .55, brazier: .5, anvil: .7, bookcase: 1.0, goldpile: .9, bones: .8, crystals: .6, shelfstatic: 1.0,
  window: .8, lamp: .3, picture: .5, banner: .5, torch: .25, herbs: .9, candles: .4, cobweb: .6 };
const WALLITEM = new Set(['window', 'lamp', 'picture', 'banner', 'torch', 'herbs', 'cobweb', 'shelfstatic']);
/* how high the hand works each piece (so the rig's reach matches): for tests */
const TALL = { dresser: 1.93, wardrobe: 1.98, cabinet: 1.73, rack: 1.7, bookcase: 1.9, shelf: 1.86, nets: 1.86, smoke: 1.6, hearth: 1.28 };

/* ---------- a building's layout: rooms, pieces and the hero's spots, in metres ---------- */
const layoutOf = id => {
  const P = D.BURGLE_PLAN[id]; if (!P) return null; const L = LOOKS[P.look], lift = P.lift || 0, two = P.floors.length > 1, cave = P.look === 'cave';
  const floorY = f => lift + f * (STOREY + SLAB), W = P.width, stairW = two ? (P.look === 'granary' || P.look === 'shack' ? .8 : 1.9) : 0;
  const rooms = []; for (const [f, list] of P.floors.entries()) { let x = 0; for (const r of list) { rooms.push({ r, f, x, w: r.w, y: floorY(f) }); x += r.w; } }
  for (const R of rooms) { const right = two && R.f === 0 && R.x + R.w >= W - 1e-6 ? stairW : 0, lo = R.x + .3, hi = R.x + R.w - .3 - right;
    const fl = [R.r.work, ...R.r.dress.filter(k => !WALLITEM.has(k))], walls = R.r.dress.filter(k => WALLITEM.has(k));
    /* the work piece in the middle of the free floor, the rest beside it while they fit */
    /* the work piece and as much of its dressing as fits, side by side on the free floor (the work piece first in the
       walking direction's middle), the rest left out */
    const ww = FW[R.r.work], GAP = .1, keep = fl.slice(); while (keep.length > 1 && keep.reduce((a, k) => a + FW[k] + GAP, -GAP) > hi - lo) keep.pop();
    const order = keep.length === 3 ? [keep[1], keep[0], keep[2]] : keep.length === 2 ? (R.r.i % 2 ? [keep[1], keep[0]] : keep) : keep, tot = order.reduce((a, k) => a + FW[k] + GAP, -GAP);
    let px = lo + Math.max(0, (hi - lo - tot) / 2); R.pieces = []; for (const k of order) { R.pieces.push({ k, x: px, work: k === R.r.work && !R.pieces.some(p => p.work) }); px += FW[k] + GAP; }
    R.pieces.sort((a, b) => (b.work ? 1 : 0) - (a.work ? 1 : 0));
    /* things on the wall: each where it suits, slid along so none covers another, left out when the wall is full */
    R.walls = []; const wlo = R.x + .12, whi = R.x + R.w - .12 - right;
    for (const k of walls) { const w = FW[k]; let x = k === 'herbs' || k === 'cobweb' ? wlo + .1 : k === 'lamp' || k === 'torch' ? R.pieces[0].x - .35 : R.pieces[0].x + ww + .3;
      x = Math.max(wlo, Math.min(whi - w, x)); for (let n = 0; n < 6; n++) { const hit = R.walls.find(o => x < o.x + FW[o.k] + .12 && o.x < x + w + .12); if (!hit) break; x = hit.x + FW[hit.k] + .12; if (x + w > whi) x = wlo + n * .4; }
      if (x + w <= whi && !R.walls.some(o => x < o.x + FW[o.k] + .12 && o.x < x + w + .12)) R.walls.push({ k, x }); }
    const p = R.pieces[0], reach = WORK_REACH[R.r.work] || 'mid'; R.reach = reach; R.workX = p.x + (reach === 'lo' ? .35 : .3) * ww; R.work = p; }
  return { P, L, lift, two, cave, W, stairW, rooms, floorY, ridge: cave || L.arch ? 0 : L.ridge };
};
const WORK_REACH = Object.fromEntries(Object.entries(D.THIEF_WORK || {}).map(([k, v]) => [k, v.reach]));

/* ---------- a building or a lock's room, painted once ---------- */
const FINE = 3, SCENE_H = 100, GROUND = 4; /* the drawings' pixels to a district pixel; the scene's rows; its ground line */
const toCanvas = s => { const c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const x = c.getContext('2d'), im = x.createImageData(s.w, s.h), n = new Uint32Array(im.data.buffer), seen = new Map();
  for (let i = 0; i < s.d.length; i++) { const v = s.d[i]; if (!v) continue; let q = seen.get(v); if (q == null) { const h = parseInt(v.slice(1), 16); q = (0xff000000 | ((h & 255) << 16) | (h & 0xff00) | (h >> 16)) >>> 0; seen.set(v, q); } n[i] = q; } x.putImageData(im, 0, 0); return c; };
/* the shell and each room's furniture (closed and emptied) as canvases; composite by what is done */
const SETS = new Map(), keep = (key, S) => { SETS.set(key, S); if (SETS.size > 6) SETS.delete(SETS.keys().next().value); return S; };
const setFor = (id, H = SCENE_H) => { const key = id + '|' + H; if (SETS.has(key)) return SETS.get(key); const T = HAND_ART(); if (!T || !T.houses || !T.houses[id]) return null;
  const lay = layoutOf(id), sh = T.shell(id, lay, { mL: 2.2, mR: 1.4, H }), base = toCanvas(sh);
  return keep(key, { id, lay, k: FINE, ox: sh.ox, gy: sh.h - sh.oy, base, W: base.width, H: base.height, cache: new Map(), rooms: lay.rooms.map((R, i) => ({ R, closed: null, open: null, draw: open => { const r = T.room(id, i, lay, open); return { c: toCanvas(r.s), x: sh.ox + r.x, y: sh.h - sh.oy - r.y - r.s.h }; } })) }); };
const compose = (S, done) => { const key = done.join(','); if (S.cache.has(key)) return S.cache.get(key);
  const c = document.createElement('canvas'); c.width = S.W; c.height = S.H; const x = c.getContext('2d'); x.drawImage(S.base, 0, 0);
  S.rooms.forEach((Rm, i) => { const v = done.includes(i) ? (Rm.open || (Rm.open = Rm.draw(true))) : (Rm.closed || (Rm.closed = Rm.draw(false))); x.drawImage(v.c, v.x, v.y); });
  if (S.cache.size > 8) S.cache.delete(S.cache.keys().next().value); S.cache.set(key, c); return c; };

/* ---------- the locks ---------- */
const LOCKW = { box: .9, cashchest: 1.0, safe: .9, gate: 1.8, casket: 1.1, bigsafe: 1.4, vaultdoor: 2.3, lastdoor: 2.4 };
/* how tall each lock stands from the floor (its own height from js/real_size.js, on its table or plinth) */
const LOCKH = { box: TABLE + .05 + (RL.box || .5), cashchest: .65 + (RL.cashchest || .4), casket: .86 + (RL.casket || .45), safe: RL.safe || 1.5, bigsafe: RL.bigsafe || 2.0, gate: RL.gate || 2.2, vaultdoor: RL.vaultdoor || 2.4, lastdoor: RL.lastdoor || 2.4 };
/* where a lock's dial or keyhole, its row of pins and its door are, in metres from the room's left and the floor */
const LOCKAT = { box: { dial: [.35, .94], pins: [.59, 1.31] }, cashchest: { dial: [.4, .79], pins: [.64, 1.11] }, casket: { dial: [.38, 1.0], pins: [.55, 1.42] }, safe: { dial: [.24, RL.dial || 1.25], pins: [.45, 1.62], door: [.08, .12, .74, 1.3] },
  bigsafe: { dial: [.32, RL.dial || 1.25], pins: [.7, 2.12], door: [.08, .12, 1.24, 1.8] }, gate: { dial: [.35, 1.25], pins: [.9, 2.36], door: [.14, 0, 1.52, 2.1] }, vaultdoor: { dial: [.45, 1.25], pins: [1.15, 2.52], door: [.1, .15, 2.1, 2.1] }, lastdoor: { dial: [.45, 1.25], pins: [1.2, 2.52], door: [.15, .15, 2.1, 2.1] } };
/* a lock's room: one room of its town's look with the lock where the hero can reach it */
const LOCKROOM = 6.4, lockX = kind => LOCKROOM * .56 - LOCKW[kind] / 2;
const lockInfoOf = id => { const Lk = D.HEIST_LOCK[id], x = lockX(Lk.kind), at = LOCKAT[Lk.kind], mv = p => [p[0] + x, p[1]]; return { dial: mv(at.dial), pins: mv(at.pins), door: at.door ? [at.door[0] + x, ...at.door.slice(1)] : null, top: LOCKH[Lk.kind] }; };
const lockSetFor = (id, H = SCENE_H) => { const key = 'lock:' + id + '|' + H; if (SETS.has(key)) return SETS.get(key); const T = HAND_ART(); if (!T || !T.lock || !T.houses[id]) return null;
  const Lk = D.HEIST_LOCK[id], lay = { lift: 0, two: false, cave: false, W: LOCKROOM, stairW: 0, ridge: (LOOKS[Lk.look] || {}).ridge || 0, rooms: [{ r: { name: Lk.room }, f: 0, x: 0, w: LOCKROOM, y: 0 }], floorY: () => 0 };
  const sh = T.shell(id, lay, { mL: 1.4, mR: 1.4, H }), base = toCanvas(sh); return keep(key, { id, lock: Lk, k: FINE, ox: sh.ox, gy: sh.h - sh.oy, base, lx: lockX(Lk.kind), W: base.width, H: base.height, cache: new Map(), lay }); };
const lockCompose = (S, st) => { const key = [st.a, st.known, st.trying ? 1 : 0, st.flash, st.open].join('|'); let v = S.cache.get(key);
  if (!v) { const r = HAND_ART().lock(S.id, S.lock.kind, S.lx, S.lock.tumblers, st); v = { c: toCanvas(r.s), x: S.ox + r.x, y: S.gy - r.y - r.s.h }; if (S.cache.size > 40) S.cache.delete(S.cache.keys().next().value); S.cache.set(key, v); }
  const c = document.createElement('canvas'); c.width = S.W; c.height = S.H; const x = c.getContext('2d'); x.drawImage(S.base, 0, 0); x.drawImage(v.c, v.x, v.y); return c; };
const card = id => (A.NODE_BIG && A.NODE_BIG['thieve:' + id] ? A.NODE_BIG['thieve:' + id]() : null);

/* ---------- where the hero is: the rig's spec and the path through the building ---------- */
Q.thiefRigSpec = act => { const n = act && D.NODE['thieve:' + act.id]; if (!n) return null;
  if (n.job === 'heist') return (D.HEIST_LOCK[n.id] || {}).dial >= 1.2 ? 'crack_hi' : 'crack';
  if (n.job === 'burgle') { const B = Q.burgleInfo && Q.burgleInfo(n.id); const r = B && B.room; return r ? ({ lo: 'rifle_lo', hi: 'rifle_hi' }[r.reach] || 'rifle') : 'rifle'; }
  return null; };
/* the spot in front of a room's work, in metres (x of the hero's left edge, floor y) */
const HAND = 19 / MPX; /* the rig's hand is 19 hero px from the body's left edge */
const spotOf = (lay, room) => { const R = lay.rooms.find(x => x.r === room); return R ? { x: R.workX - HAND, y: R.y, f: R.f } : { x: 0, y: 0, f: 0 }; };
const entryOf = (lay, way, first) => { const f0 = lay.floorY(0);
  if (way === 'window') return { x: -WALL - .1, y: f0 + SILL, f: 0, drop: true };
  if (way === 'roof') { const R = lay.rooms.find(x => x.r === first); return { x: (R ? R.x + R.w / 2 : 1) - .5, y: (R ? R.y : f0) + STOREY - .3, f: R ? R.f : 0, drop: true }; }
  return { x: -WALL - 1.4, y: f0, f: 0 }; };
/* the path from a to b: along the floor, up or down the stair (its foot and head) */
const pathOf = (lay, a, b) => { const pts = [[a.x, a.y]]; if (a.drop) pts.push([a.x + (a.y > lay.floorY(1 || 0) + STOREY - 1 ? 0 : .5), a.f ? lay.floorY(a.f) : lay.floorY(0)]);
  const fa = a.f, fb = b.f; if (fa !== fb && lay.two) { const x1 = lay.W - .12 - HAND * .6, x0 = lay.W - .12 - lay.stairW - .1; const lo = [x0, lay.floorY(0)], hi = [x1, lay.floorY(1)]; if (fa < fb) { pts.push(lo, hi); } else { pts.push(hi, lo); } }
  pts.push([b.x, b.y]); return pts; };
const along = (pts, t) => { let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
  if (!L) return { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1], dir: 1 }; let s = t * L; for (let i = 0; i < seg.length; i++) { if (s <= seg[i] || i === seg.length - 1) { const k = seg[i] ? Math.min(1, s / seg[i]) : 1, a = pts[i], b = pts[i + 1]; return { x: a[0] + (b[0] - a[0]) * k, y: a[1] + (b[1] - a[1]) * k, dir: Math.sign(b[0] - a[0]) || 1 }; } s -= seg[i]; }
  return { x: pts[pts.length - 1][0], y: pts[pts.length - 1][1], dir: 1 }; };

/* ---------- the live scene ---------- */
if (typeof document === 'undefined' || !document.createElement) return;
const calm = () => document.documentElement.classList.contains('calm') || !!(Q.S && Q.S.settings && Q.S.settings.reduceFx) || matchMedia('(prefers-reduced-motion: reduce)').matches;
let viewEl = null, scenes = null, flashes = {}, opened = {};
Q.on && Q.on('tumbler', (id, k) => { flashes[id] = { i: k - 1, t: performance.now() }; Q.sfx && Q.sfx('tumbler'); });
Q.on && Q.on('thiefopen', id => { opened[id] = performance.now(); });
const findScene = () => { const v = document.getElementById('view'); if (v !== viewEl) { viewEl = v; scenes = v ? v.getElementsByClassName('activity-scene') : null; } if (scenes) for (const s of scenes) if (s.classList.contains('thieve')) return s; return null; };
const mountSet = (sc, n) => { let el = sc.querySelector('canvas.thief-set'); if (!el) { el = document.createElement('canvas'); el.className = 'thief-set'; el.setAttribute('aria-hidden', 'true'); sc.insertBefore(el, sc.firstChild); }
  sc.classList.add('thief-on', 'thief-' + n.job); sc._thief = { id: n.id, el, key: null, cam: null }; return sc._thief; };
const paint = (T, c, k) => { if (T.key === k) return; T.key = k; const el = T.el; if (el.width !== c.width || el.height !== c.height) { el.width = c.width; el.height = c.height; } const x = el.getContext('2d'); x.clearRect(0, 0, el.width, el.height); x.drawImage(c, 0, 0);
  el.style.width = c.width + 'px'; el.style.height = c.height + 'px'; };
/* the camera: the set's x (district px) at the scene's centre, eased towards the hero, clamped to the set */
const camTo = (T, sc, S, heroX, now, still) => { const PX = 3, view = sc.clientWidth / PX, w = S.W / S.k; let want = (S.ox / S.k) + heroX; const half = view / 2;
  if (w <= view) want = w / 2; else want = Math.max(half, Math.min(w - half, want));
  T.cam = T.cam == null || still ? want : T.cam + (want - T.cam) * Math.min(1, ((now - (T.camT || now)) / 1000) * 3); T.camT = now; T.el.style.left = `calc(50% - ${Math.round(T.cam * PX)}px)`; return T.cam; };
/* a pocket: the hero's feet, from a few paces behind up to the mark and back (0 there, 1 beside them). Two tiptoed runs
   with a freeze between, then still for the dip, then backwards out. Nothing here changes the attempt or its time. */
const ease = x => x * x * (3 - 2 * x), part = (t, a, b) => ease(Math.max(0, Math.min(1, (t - a) / (b - a))));
Q.creepAt = t => t < .5 ? .55 * part(t, .02, .2) + .45 * part(t, .27, .44) : 1 - part(t, .74, .97);
const creepUp = (sc, n, now) => { const rig = Q.workRig && Q.workRig.live && Q.workRig.live.sc === sc ? Q.workRig.live : null, w = rig && rig.worker, far = rig && rig.spec.creep; if (!w || !far) return;
  const act = Q.act && Q.act.kind === 'thieve' && Q.act.id === n.id ? Q.act : null, still = calm(), t = act && !still && Q.workCycle ? Q.workCycle(act, rig.spec).t : 0, p = still ? 1 : Q.creepAt(t), moving = !still && !!act && Math.abs(Q.creepAt(Math.min(1, t + .01)) - p) > .002;
  const x = Math.round((p - 1) * far * 3) + 'px 0'; if (w.style.translate !== x) w.style.translate = x; w.dataset.walking = moving ? '1' : '';
  if (!Q.heroStrideUrl) return;
  if (moving) { const fr = Math.floor(p * 8) % 4, u = Q.heroStrideUrl(Q.S.look, fr); if (rig.body.getAttribute('src') !== u) rig.body.setAttribute('src', u); rig.crept = true; }
  else if (rig.crept) { rig.crept = false; rig.posture = null; rig.frame = -1; } };
const loop = now => {
  const sc = findScene(); if (!sc || document.hidden || !sc.clientHeight) return; const n = D.NODE['thieve:' + sc.dataset.task]; if (!n) return; if (n.job !== 'burgle' && n.job !== 'heist') return creepUp(sc, n, now);
  if (sc.querySelector('.blackout') && !sc.closest('.working')) return; /* a locked target stays a silhouette on its card */
  const H = Math.max(SCENE_H, Math.ceil(sc.clientHeight / 3)), S = n.job === 'burgle' ? setFor(n.id, H) : lockSetFor(n.id, H); if (!S) return; /* no drawing: the street stays */
  let T = sc._thief; if (!T || T.id !== n.id || !T.el.isConnected) T = mountSet(sc, n);
  const act = Q.act && Q.act.kind === 'thieve' && Q.act.id === n.id ? Q.act : null, still = calm(), PX = 3;
  const w = sc.querySelector('.scene-worker'), rig = Q.workRig && Q.workRig.live && Q.workRig.live.sc === sc ? Q.workRig.live : null;
  if (n.job === 'burgle') { const B = Q.burgleInfo(n.id), lay = S.lay; paint(T, compose(S, B.done.map(k => lay.rooms.findIndex(R => R.r === B.rooms[k])).sort()), 'b|' + B.done.join(','));
    const to = spotOf(lay, B.room); let pos = { x: to.x, y: to.y, dir: 1 }, walking = false;
    if (act && w && !still) { const spec = rig && rig.spec, c = spec && Q.workCycle ? Q.workCycle(act, spec) : null, tw = (spec && spec.walk) || .3, t = c ? c.elapsed / Math.max(1, act.dur - (act.rest || 0)) : 1;
      /* starting again (caught, or every room done) they walk from where they stand, never there in one frame (owner, 1 Jan 2027) */
      if (t < tw) { const from = T.was && T.wasAct === act ? T.was : B.step === 0 ? entryOf(lay, Q.thiefWay('burgle').id, B.room) : spotOf(lay, B.rooms[B.step - 1]); pos = along(pathOf(lay, from, to), Math.min(1, t / tw * 1.08)); walking = from !== to && Math.hypot(from.x - to.x, from.y - to.y) > .05 && t / tw < .93; }
      else { T.was = to; T.wasAct = act; } }
    const cam = camTo(T, sc, S, pos.x * MPX, now, still);
    /* a short scene crops from the top; when the hero is upstairs it pans up instead, cropping the ground */
    const want = Math.max(0, GROUND + to.y * MPX + 31 + 4 - sc.clientHeight / PX); T.camY = T.camY == null || still ? want : T.camY + (want - T.camY) * Math.min(1, ((now - (T.camYT || now)) / 1000) * 3); T.camYT = now;
    const dy = Math.round(T.camY * PX); T.el.style.bottom = -dy + 'px';
    if (w) { const left = (S.ox / S.k + pos.x * MPX - cam) * PX; w.style.left = `calc(50% + ${Math.round(left)}px)`; w.style.bottom = Math.round((GROUND + pos.y * MPX) * PX) - dy + 'px'; w.dataset.walking = walking ? '1' : '';
      w.style.scale = walking && pos.dir < 0 ? '-1 1' : ''; const body = w.querySelector('.rig-body > img') || w.querySelector('img');
      if (rig) { rig.back.style.visibility = rig.front.style.visibility = walking ? 'hidden' : ''; if (rig.fx) { rig.fx.style.left = `calc(50% + ${Math.round(left + HAND * MPX * PX)}px)`; rig.fx.style.bottom = Math.round((GROUND + pos.y * MPX + 12) * PX) - dy + 'px'; } }
      if (body && Q.heroWalkUrl) { if (walking) { const fr = Math.floor(now / 140) % 4, u = Q.heroWalkUrl(Q.S.look, fr); if (body.getAttribute('src') !== u) body.setAttribute('src', u); T.walked = true; }
        else if (T.walked) { T.walked = false; if (rig) { rig.posture = null; rig.frame = -1; } else body.setAttribute('src', Q.heroFrameUrl(Q.S.look, null, 'stand')); } } }
    return; }
  /* a heist: the lock's dial turns with the try, the pins show what is known */
  const L = Q.lockInfo(n.id), info = S.info || (S.info = lockInfoOf(n.id)); let a = 0, trying = false;
  if (act && !still && rig && Q.workCycle) { const c = Q.workCycle(act, rig.spec); a = c.resting ? 0 : Math.floor(c.t * 8 + (c.cycle || 0) * 3) % 8; trying = true; }
  const f = flashes[n.id], fl = f && now - f.t < 700 && !still ? f.i : -1, op = opened[n.id], swing = op && now - op < 2400 && !still;
  paint(T, lockCompose(S, { a, known: L.known, trying, flash: fl, open: !!swing }), ['h', a, L.known, trying, fl, !!swing].join('|'));
  const dx = info.dial[0], hx = dx - HAND, cam = camTo(T, sc, S, (S.lx + LOCKW[S.lock.kind] / 2) * MPX, now, true);
  if (w) { const left = (S.ox / S.k + hx * MPX - cam) * PX; w.style.left = `calc(50% + ${Math.round(left)}px)`; w.style.bottom = GROUND * PX + 'px'; w.style.scale = ''; if (rig && rig.fx) { rig.fx.style.left = `calc(50% + ${Math.round(left + HAND * MPX * PX)}px)`; } }
};
Q.frame && Q.frame.add(loop);
/* the progress bar counts rooms (a burglary) or tumblers (a heist), filling through the go */
if (Q.strikesDone) { const sd0 = Q.strikesDone; Q.strikesDone = (act = Q.act, now = Date.now()) => { const n = act && act.kind === 'thieve' && D.NODE['thieve:' + act.id];
  if (n && n.job === 'burgle') { const B = Q.burgleInfo(n.id), f = Math.max(0, Math.min(1, (now - act.t0) / act.dur)); return { k: B.step + f, n: B.n }; }
  if (n && n.job === 'heist') { const L = Q.lockInfo(n.id); if (!L || L.open) return null; const f = Math.max(0, Math.min(1, (now - act.t0) / act.dur)); return { k: L.known + f * Math.min(1, L.T - L.known), n: L.T }; }
  return sd0(act, now); }; }
/* for tests: the drawn geometry in metres and district px */
Q.thiefScene = { MPX, STOREY, SLAB, WALL, DOORH, SILL, LOCKW, LOCKH, LOOKS, layoutOf, setFor, lockSetFor, lockInfoOf, card, FW, TALL,
  meta: id => { const lay = layoutOf(id); if (lay) return { ridge: lay.ridge, eaves: lay.floorY(lay.two ? 1 : 0) + STOREY + .08, lift: lay.lift || 0, storeys: lay.two ? 2 : 1, door: DOORH, sill: SILL, width: lay.W, rooms: lay.rooms.map(R => ({ name: R.r.name, f: R.f, x: R.x, w: R.w, work: R.r.work, workX: R.workX, reach: R.reach })) };
    const Lk = D.HEIST_LOCK[id]; return Lk ? { kind: Lk.kind, w: LOCKW[Lk.kind], h: LOCKH[Lk.kind], dial: lockInfoOf(id).dial[1] } : null; } };
})();
