/* Idlewick: things to poke (polish stage 2, owner 28 Nov 2026: "Things to poke"; docs/polish-pass.md). A few objects in
   the game's pictures answer a click or a key (Enter, Space) and do nothing else. js/poke_rules.js holds the timings
   table (seconds), the layout and the decisions as pure functions; this file only draws and plays what they decide.
   - The hearth (js/hearth.js): stoke the fire (it flares and crackles, sparks rise inside the room, and it burns a
     little higher for half a minute), wind the mantel clock (three turns of the key, the hands run on to the hour by
     your clock, tick, tock, a small chime; it keeps the time from then on), turn the candle on the mantel up or down
     (its flame and the room's light shift a touch), pat the companion asleep on the rug (its own voice by kind and its own frames from
     js/personality.js: an ear flick, a hop, a bob or a wiggle, then it curls up again; its body keeps the way to its
     pen) or stroke the house cat (it lifts its head and purrs, then tucks its nose in).
   - The Village's town scene (js/town_scene.js, js/town_walkers.js, js/town_life.js): ring the
     town's own bell on its post at the corner of the square (one stroke of D.TOWN_BELLS' sound for that town); wave to a
     passer-by (they stop, turn, wave and say hello for the hour; quest givers keep opening People); shoo the chickens,
     call to the sheep, splash at the ducks, say hello to the cat.
   - The farm (js/farm_scene.js): two crows on the fence posts by the scarecrow flap off, caw, and come back.
   - The ranch (js/ranch.js): the selected beast's portrait answers a pat with its voice, a hop and a heart, and the
     beast hops in its pen.
   Every poke is a real button (focusable, with a name, the hand pointer, the scene hotspots' glow on hover and focus);
   rate-limited (DQ.POKE.rate); never in a simulation, a forecast or a hidden window; it changes nothing in the save and
   draws its randomness from its own little generator, never Math.random. Under Reduce effects and reduced motion a poke
   still answers with its sound and a still change of state (a brighter fire, the clock's hands moved, the candle's new
   level, the cat curled, the bell hanging out, the crows gone a while, a heart), and nothing moves. Moving parts run on
   the one clock (DQ.frame). tests/polish-poke.cjs. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, P = Q.POKE;
if (!P || !Q.frame || !UI) return;
const T = P.T;
const calm = () => document.documentElement.classList.contains('calm') || !!(S() && S().settings && S().settings.reduceFx) || matchMedia('(prefers-reduced-motion: reduce)').matches;
const sec = () => performance.now() / 1000;
const esc = Q.esc;
/* its own generator: nothing here draws from Math.random (the game's rolls) */
let seed = ((Date.now() ^ 0x2f6b9e37) >>> 0) || 7;
const rnd = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; };

/* ---------- answering: the gate, the rate limit, the sound ---------- */
const stats = { answered: {}, refused: 0, quiet: 0, still: 0, sounds: {} };
const log = [];
let hist = null;
const play = name => { if (!name || !Q.sfx) return; stats.sounds[name] = (stats.sounds[name] || 0) + 1; Q.sfx(name); };
const answer = (id, run) => {
  const g = P.gate({ sim: !!(Q.sim && Q.sim.on), forecasting: !!Q.forecasting, hidden: document.hidden, calm: calm() });
  if (g === 'drop') return false;
  const r = P.rate(hist, id, sec()); hist = r.hist;
  if (!r.ok) { stats.refused++; return false; }
  stats.answered[id] = (stats.answered[id] || 0) + 1; if (!r.sound) stats.quiet++; if (g === 'still') stats.still++;
  log.push({ id, at: sec(), sound: r.sound, still: g === 'still' }); if (log.length > 60) log.shift();
  run({ still: g === 'still', sound: r.sound }); return true;
};

/* ---------- the one clock: moving parts subscribe while they move ---------- */
const live = new Set(); let running = false;
const kick = fn => { live.add(fn); if (running) return; running = true;
  Q.frame.add(() => { const t0 = performance.now(), t = t0 / 1000; for (const f of [...live]) { let keep = false; try { keep = f(t); } catch (e) { if (Q.debug) console.error(e); } if (!keep) live.delete(f); }
    cost.ms += performance.now() - t0; cost.frames++; if (!live.size) { running = false; return false; } }); };
const cost = { ms: 0, frames: 0 }; /* this file's own time on the clock (docs: frame cost) */
const anim = (el, frames, o) => { if (!el || !el.isConnected || calm() || document.hidden) return null; try { return el.animate(frames, Object.assign({ composite: 'add' }, o)); } catch (e) { return null; } };
const imgCache = new Map();
const loadImg = src => imgCache.get(src) || (imgCache.set(src, new Promise(r => { if (!src) return r(null); const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; })), imgCache.get(src));
const handlers = {};
UI.DO.poke = (id, b, el) => { const h = handlers[id]; if (h) h(el, b); };

/* ================= the hearth ================= */
const H = { stokeAt: -1e9, sparkSeed: 1, clock: null, lamp: { level: 1, from: 1, to: 1, at: -1e9 }, pet: null };
const R = () => Q.HEARTH_ROOM || { fire: { x: 72, y: 128, w: 56, h: 44 } };
const lampNow = () => P.lampAt(sec() - H.lamp.at, H.lamp.from, H.lamp.to, calm());
const hourNow = () => { try { return Q.townHour ? Q.townHour() : 13; } catch (e) { return 13; } };
const clockNow = () => { const c = H.clock; if (!c) return null; const s = sec() - c.at; return s < T.clock.sweep[1] && !calm() ? P.clockShown(s, c.from, c.to, false) : hourNow() % 12; };
const petInfo = () => { const id = Q.hearthPet && Q.hearthPet.id(), p = id && D.PET[id];
  return p ? { id, name: p.name, voice: P.beastVoice({ kind: p.kind, name: p.name, capture: p.myth && D.MYTH && D.MYTH[p.myth] ? D.MYTH[p.myth].kind : '' }) } : { id: null, name: 'the cat', voice: P.beastVoice({ kind: 'house cat' }) }; };
Q.hearthPokeSpots = () => { const X = P.HEARTH, active = S() && S().pets && S().pets.active && D.PET[S().pets.active];
  return [{ key: 'poke:fire', poke: 'fire', ...X.fire }, { key: 'poke:clock', poke: 'clock', ...X.clock }, { key: 'poke:lamp', poke: 'lamp', ...X.lamp, label: P.lampLabel(H.lamp.to) },
    active ? { key: 'poke:pet', poke: 'pet', ...X.pat, label: 'Pat ' + active.name } : { key: 'poke:pet', poke: 'pet', ...X.cat }]; };
/* the room's light reads these (js/hearth.js lights()): the fire's stoke, the candle, and what the pokes draw */
const dimOf = (dark, c) => c.map((v, i) => Math.round(v * (255 + ([150, 112, 84][i] - 255) * dark * .55) / 255));
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
Q.hearthPokeFx = {
  fire: () => P.fireLevel(sec() - H.stokeAt, calm()),
  lamp: lampNow,
  /* under the light: the mantel clock's face and hands, once it has been wound (until then it stands at half past three,
     as painted) */
  under: (x, t, dark) => { const h = clockNow(); if (h == null) return;
    const face = `rgb(${dimOf(dark, hexRgb('#e8e0cc')).join(',')})`, ink = '#120a08', hands = P.clockHands(h);
    x.fillStyle = face; x.fillRect(98, 90, 6, 6);
    /* on the fine light layer (js/hearth.js: the room's own detail, owner 5 Dec 2026) the hands are fine strokes from the
       pivot, one fine pixel wide; on a plain one the drawn pixels as before */
    const K = Math.round(x.getTransform ? x.getTransform().a : 1) || 1;
    if (K > 1) { const q = 1 / K, hand = (a, len, col) => { x.fillStyle = col; for (let i = 0; i <= len * K; i++) x.fillRect(Math.round((101 + Math.sin(a) * i / K) * K) / K - q / 2, Math.round((93 - Math.cos(a) * i / K) * K) / K - q / 2, q, q); };
      const hr = ((h % 12) + 12) % 12; hand(hr / 12 * 6.2832, 1.8, `rgb(${dimOf(dark, hexRgb('#6a3a20')).join(',')})`); hand((hr % 1) * 6.2832, 2.7, ink); x.fillStyle = ink; x.fillRect(101 - q, 93 - q, 2 * q, 2 * q); return; }
    x.fillStyle = ink; x.fillRect(100, 92, 1, 1);
    for (const [a, b] of hands.minute) x.fillRect(98 + a, 90 + b, 1, 1);
    x.fillStyle = `rgb(${dimOf(dark, hexRgb('#6a3a20')).join(',')})`; for (const [a, b] of hands.hour) x.fillRect(98 + a, 90 + b, 1, 1); },
  /* over the light: sparks off the stoked logs, and the room's light shifting with the candle */
  over: (x, t, dark, moving) => { const F = R().fire, s = sec() - H.stokeAt, sz = (Math.round(x.getTransform ? x.getTransform().a : 1) || 1) > 1 ? .67 : 1; /* sparks a little finer than a room pixel on the fine layer */
    if (moving && s < T.fire.sparks) for (const sp of P.sparks(s, H.sparkSeed)) { x.fillStyle = `rgba(255,${190 - Math.round((1 - sp.a) * 80)},80,${sp.a})`; x.fillRect(F.x + F.w / 2 + sp.x, F.y + F.h - 14 + sp.y, sz, sz); }
    /* the room's light shifts a touch with the candle: warmer turned up, a little dimmer turned down */
    const L = lampNow(); if (Math.abs(L - 1) < .01) return;
    if (L > 1) { x.fillStyle = `rgba(255,190,110,${(.06 * Math.min(1, (L - 1) / .7)).toFixed(3)})`; x.fillRect(0, -40, R().w || 320, 280); }
    else { x.fillStyle = `rgba(14,10,30,${(.14 * Math.min(1, (1 - L) / .55)).toFixed(3)})`; x.fillRect(0, -40, R().w || 320, 280); } }
};
const relabel = (el, label) => { if (!el) return; el.setAttribute('aria-label', label); el.dataset.tip = 'text:' + label; };
handlers.fire = () => answer('fire', o => { H.stokeAt = sec(); H.sparkSeed = 1 + Math.floor(rnd() * 1e9); if (o.sound) play('poke_stoke'); });
handlers.clock = () => answer('clock', o => { const from = clockNow(); H.clock = { at: sec(), from: from == null ? P.CLOCK_STOPPED : from, to: hourNow() % 12 }; if (o.sound) play('poke_clock'); });
handlers.lamp = el => answer('lamp', o => { const cur = lampNow(), to = P.lampNext(H.lamp.to); H.lamp = { level: to, from: cur, to, at: sec() };
  relabel(el, P.lampLabel(to)); if (o.sound) play(to > cur ? 'poke_lamp_up' : 'poke_lamp_down'); });
/* the pat: the beast's own frames, from js/personality.js (an ear flick, a tail wiggle, asleep), or the cat's */
const petFrames = async () => { const HP = Q.hearthPet; if (!HP.id()) return { cat: true };
  const im = HP.image(), F = im && Q.personality && Q.personality.framesOf ? Q.personality.framesOf(im) : null; if (!F) return {};
  const [ears, tail, sleep] = await Promise.all([loadImg(F.ears), loadImg(F.tail), loadImg(F.sleep)]); return { ears, tail, sleep }; };
handlers.pet = () => answer('pet', async o => { const HP = Q.hearthPet; if (!HP || !HP.layer()) return; const info = petInfo(), v = info.voice;
  if (o.sound) play(v.sound);
  const F = await petFrames(), at = sec(), still = o.still, k = HP.scale(), layer = HP.layer();
  H.pet = { at, still, move: v.move, F };
  const frameAt = s => { const C = T.pet, cat = !!F.cat;
    if (still) return s < C.curl[1] ? (cat ? 'curl' : F.sleep) : null;
    if (s < C.flick) return cat ? 'up' : F.ears;
    if (s < C.move[1]) { if (cat) return 'up'; if (v.move === 'wiggle') return Math.floor((s - C.move[0]) / .09) % 2 ? F.tail : null; return null; }
    if (s >= C.curl[0] && s < C.curl[0] + C.curl[1]) return cat ? 'curl' : F.sleep;
    return null; };
  if (!still && layer) { const span = (T.pet.move[1] - T.pet.move[0]) * 1000, delay = T.pet.move[0] * 1000;
    if (v.move === 'hop') anim(layer, [{ translate: '0 0', easing: 'cubic-bezier(.2,.7,.4,1)' }, { translate: `0 ${-3 * k}px`, offset: .4, easing: 'cubic-bezier(.6,0,.8,.4)' }, { translate: '0 0', offset: .75 }, { translate: `0 ${-k}px`, offset: .87 }, { translate: '0 0' }], { duration: span, delay, easing: 'linear', id: 'lw-poke-pet' });
    else if (v.move === 'bob') anim(layer, [{ translate: '0 0' }, { translate: `0 ${-2 * k}px`, offset: .5 }, { translate: '0 0' }], { duration: span, delay, easing: 'ease-in-out', id: 'lw-poke-pet' }); }
  let shown;
  kick(t => { const s = t - at; if (H.pet && H.pet.at !== at) return false; const f = frameAt(s), key = f && typeof f === 'object' ? f.src : f;
    if (key !== shown) { shown = key; HP.paint(f || null); }
    const end = still ? T.pet.curl[1] : T.pet.curl[0] + T.pet.curl[1]; if (s >= end) { HP.paint(null); H.pet = null; return false; } return true; }); });
/* the light is redrawn every frame by the hearth's own clock; the fire's stoke and the clock read the table */

/* ================= town scenes ================= */
const towns = new Map(); /* img -> layer */
const INK = '#120a08';
const px = (x, c, X, Y, w = 1, h = 1) => { const k = x.getTransform ? x.getTransform().a || 1 : 1; x.fillStyle = c; x.fillRect(Math.round(X * k) / k, Math.round(Y * k) / k, w, h); };
const bellKind = town => { const B = D.TOWN_BELLS && D.TOWN_BELLS.towns; return (B && B[town] && B[town].kind) || 'church'; };
/* the bell post at the corner of the square, in the outlined house style: two posts, a beam with a little roof, and the
   town's own bell (or gong, wooden block, chimes) hanging from it; tilt swings what hangs */
/* where the post stands: the town's own plan (js/town_plans.js, A.townBell) or the corner of the square */
const bellSpot = town => { const A = Q.pixelArt, b = A && A.townBell && A.townBell(town); return b || P.BELL_SPOT; };
const drawPost = (x, kind, tilt, spot = P.BELL_SPOT) => { const { x: X0, y: Y0 } = spot, wood = '#6a4630', woodDk = '#3e2818', woodLt = '#8a6040', art = (P.BELLS[kind] || P.BELLS.church).art;
  /* ground shadow, posts, beam and its little roof */
  x.fillStyle = 'rgba(6,8,14,.4)'; x.fillRect(X0 + 1, Y0 + 22, 15, 2);
  for (const pxx of [X0 + 2, X0 + 12]) { px(x, INK, pxx - 1, Y0 + 5, 4, 19); px(x, wood, pxx, Y0 + 6, 2, 17); px(x, woodLt, pxx, Y0 + 6, 1, 17); }
  px(x, INK, X0, Y0 + 3, 16, 4); px(x, woodDk, X0 + 1, Y0 + 4, 14, 2); px(x, woodLt, X0 + 1, Y0 + 4, 14, 1);
  px(x, INK, X0 + 3, Y0, 10, 3); px(x, '#7a2a26', X0 + 4, Y0 + 1, 8, 1); px(x, '#a84a3a', X0 + 5, Y0, 6, 1);
  /* at the town's fine detail: a lit edge and grain on the posts, a lit lip on the beam and the little roof */
  if ((x.getTransform ? x.getTransform().a : 1) > 1) { const h = .5; for (const pxx of [X0 + 2, X0 + 12]) { px(x, '#a87a50', pxx, Y0 + 6, h, 17); px(x, woodDk, pxx + 2 - h, Y0 + 6, h, 17); for (let j = 0; j < 16; j += 3) px(x, woodDk, pxx + h + (j % 2) * h, Y0 + 7 + j, h, 1); }
    px(x, '#a87a50', X0 + 1, Y0 + 4, 14, h); px(x, '#2a1a10', X0 + 1, Y0 + 6 - h, 14, h); px(x, '#c86a5a', X0 + 5, Y0, 6, h); px(x, '#5a1a16', X0 + 4, Y0 + 2 - h, 8, h); }
  const cx = X0 + 8, top = Y0 + 7, sh = j => (j >= 3 ? tilt : 0);
  if (art === 'gong') { px(x, '#2a1c10', cx - 3, top, 1, 3); px(x, '#2a1c10', cx + 2, top, 1, 3);
    const R0 = [[-2, 4], [-3, 6], [-3, 6], [-3, 6], [-2, 4]]; R0.forEach(([a, w], j) => { px(x, INK, cx + a - 1 + tilt, top + 3 + j, w + 2, 1); px(x, j < 2 ? '#e8b048' : '#b07a28', cx + a + tilt, top + 3 + j, w, 1); });
    px(x, '#fff0b0', cx - 1 + tilt, top + 4, 1, 1); px(x, '#5a3a12', cx + tilt, top + 5, 1, 1); return; }
  if (art === 'block') { px(x, '#2a1c10', cx, top, 1, 3); for (let j = 0; j < 7; j++) { px(x, INK, cx - 3 + sh(j), top + 3 + j, 7, 1); if (j && j < 6) px(x, j < 2 ? '#a07a4a' : '#7a5a36', cx - 2 + sh(j), top + 3 + j, 5, 1); }
    px(x, '#3e2818', cx - 1 + tilt, top + 6, 3, 1); return; }
  if (art === 'chimes') { [[-3, 6], [0, 8], [3, 5]].forEach(([dx, len], i) => { const tt = i === 1 ? tilt : -tilt; px(x, '#2a2a34', cx + dx, top, 1, 2);
    for (let j = 0; j < len; j++) { const s = j >= len / 2 ? tt : 0; px(x, INK, cx + dx - 1 + s, top + 2 + j, 3, 1); px(x, j < 2 ? '#e8f0f8' : '#a8b8c8', cx + dx + s, top + 2 + j, 1, 1); } }); return; }
  /* a bell: crown, shoulders, a flared lip and the clapper under it */
  const small = art === 'smallbell', body = art === 'cracked' ? ['#3e4a40', '#6a7a6a', '#8a9a88'] : ['#7a4a14', '#c8963a', '#f0c870'];
  px(x, '#2a1c10', cx, top, 1, 2);
  const rows = small ? [[-1, 3], [-2, 5], [-2, 5], [-3, 7]] : [[-1, 3], [-2, 5], [-2, 5], [-3, 7], [-3, 7], [-4, 9]];
  rows.forEach(([a, w], j) => { const s = sh(j); px(x, INK, cx + a - 1 + s, top + 2 + j, w + 2, 1); px(x, j ? body[1] : body[2], cx + a + s, top + 2 + j, w, 1); px(x, body[2], cx + a + s, top + 2 + j, 1, 1); px(x, body[0], cx + a + w - 1 + s, top + 2 + j, 1, 1); });
  if ((x.getTransform ? x.getTransform().a : 1) > 1) { px(x, '#fff4c0', cx - 1.5 + sh(2), top + 3, .5, 2); px(x, '#fff4c0', cx - 2 + sh(4), top + 5, .5, 1); px(x, body[0], cx + .5 + sh(rows.length - 1), top + 1.5 + rows.length, 2, .5); }
  const lip = top + 2 + rows.length; px(x, INK, cx - 4 - (small ? -1 : 0) + tilt, lip, small ? 9 : 11, 1);
  px(x, '#3a2a14', cx + tilt * 2, lip + 1, 1, 1);
  if (art === 'cracked') { px(x, '#1a201a', cx + 1 + tilt, top + 4, 1, 1); px(x, '#1a201a', cx + tilt, top + 5, 1, 1); px(x, '#1a201a', cx + 1 + tilt, top + 6, 1, 1); } };
const feathersOf = (f, s) => [0, 1, 2].map(i => ({ x: f.x + (i - 1) * (2 + s * 8) + Math.sin(s * 9 + i + f.seed) * 1.2, y: f.y - 2 + s * 7 + i, a: Math.max(0, 1 - s / T.animal.feathers) }));
const drawTown = TL => { const x = TL.x, W = TL.cv.width, H2 = TL.cv.height, t = sec(); x.clearRect(0, 0, W, H2);
  drawPost(x, TL.kind, P.bellTilt(t - TL.bellAt, TL.bellStill), bellSpot(TL.town));
  for (const f of TL.feathers) { const s = t - f.at; if (s < T.animal.feathers) for (const p of feathersOf(f, s)) { x.fillStyle = `rgba(244,240,232,${p.a.toFixed(2)})`; const k = TL.cv.fineK || 1; x.fillRect(Math.round(p.x * k) / k, Math.round(p.y * k) / k, k > 1 ? 1.5 : 2, k > 1 ? .5 : 1); if (k > 1) { x.fillStyle = `rgba(160,150,140,${p.a.toFixed(2)})`; x.fillRect(Math.round(p.x * k) / k + .5, Math.round(p.y * k) / k + .5, .5, .5); } } } };
/* the picture's geometry, read once a frame before anything is written (no read-after-write thrash) */
const geom = TL => { const img = TL.img, box = img.parentElement; return { s: img.offsetWidth / TL.W, ox: img.offsetLeft, oy: img.offsetTop, w: img.offsetWidth, h: img.offsetHeight, bw: box.clientWidth, bh: box.clientHeight }; };
const fitCanvas = (TL, G) => { const k = [G.ox, G.oy, G.w, G.h].join(','); if (TL.fit === k) return; TL.fit = k; const cs = getComputedStyle(TL.img);
  Object.assign(TL.cv.style, { left: G.ox + 'px', top: G.oy + 'px', width: G.w + 'px', height: G.h + 'px', objectFit: cs.objectFit, objectPosition: cs.objectPosition }); };
const mkBtn = (cls, poke, label, tip) => { const b = document.createElement('button'); b.className = 'hearth-spot lw-poke ' + cls; b.dataset.poke = poke; b.dataset.do = 'poke'; b.dataset.a = poke;
  b.setAttribute('aria-label', label); b.dataset.tip = 'text:' + (tip || label); return b; };
/* scene pixels to the button's box: at least a 48 px target round the thing, centred on it; hidden when the thing is
   outside the part of the picture this framing shows */
/* a moving thing's target follows it in steps of q px (it is 48 px wide, so a few px behind is still on it): far fewer
   style writes a second than every frame */
const putBtn = (b, G, X, Y, w, h, keep, q = 1) => { const bw = Math.max(48, w * G.s), bh = Math.max(48, h * G.s), l = Math.round((G.ox + (X + w / 2) * G.s - bw / 2) / q) * q, tp = Math.round((G.oy + (Y + h / 2) * G.s - bh / 2) / q) * q;
  const vis = keep || (l + bw / 2 > 0 && l + bw / 2 < G.bw && tp + bh / 2 > 0 && tp + bh / 2 < G.bh), k = l + ',' + tp + ',' + Math.round(bw) + ',' + Math.round(bh) + (vis ? '' : 'h');
  if (b._k !== k) { b._k = k; Object.assign(b.style, { left: l + 'px', top: tp + 'px', width: Math.round(bw) + 'px', height: Math.round(bh) + 'px', display: vis ? '' : 'none' }); }
  return vis; };
/* a group (the passers-by, the animals) is one stop on the keyboard: the arrow keys move between its members */
const rove = list => { let first = true; for (const b of list) { const on = b.style.display !== 'none', want = on && first ? 0 : -1; if (b.getAttribute('tabindex') !== String(want)) b.tabIndex = want; if (on) first = false; } };
document.addEventListener('keydown', e => { const b = e.target && e.target.closest && e.target.closest('.lw-poke[data-group]'); if (!b || !['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
  const list = [...b.parentElement.querySelectorAll(`.lw-poke[data-group="${b.dataset.group}"]`)].filter(x => x.style.display !== 'none'); const i = list.indexOf(b); if (i < 0) return;
  const n = list[(i + (e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length]; e.preventDefault(); for (const x of list) x.tabIndex = x === n ? 0 : -1; n.focus({ preventScroll: true }); });
const attachTown = img => { if (towns.has(img) || !img.dataset.town || !img.isConnected || !img.parentElement || img.classList.contains('scene-old')) return; /* a picture swapped for its finer drawing is left alone */ const A = Q.pixelArt, [W, H2] = A && A.natOf ? A.natOf(img) : [img.naturalWidth, img.naturalHeight]; if (!W || !H2) return; /* the logical size: a fine town keeps its 640 x 360 coordinates */
  /* drawn at the town's own detail: k times the scene's size with the context scaled (fine pixels, js/pixelart.js) */
  const K = Math.max(1, Math.round((img.naturalWidth || W) / W)), cv = document.createElement('canvas'); cv.width = W * K; cv.height = H2 * K; cv.fineK = K; cv.className = 'lw-poke-layer'; cv.setAttribute('aria-hidden', 'true'); img.after(cv);
  { const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.setTransform(K, 0, 0, K, 0, 0); }
  const town = img.dataset.town, kind = bellKind(town), label = (P.BELLS[kind] || P.BELLS.church).label;
  const TL = { img, cv, x: cv.getContext('2d'), W, H: H2, town, kind, bellAt: -1e9, bellStill: false, feathers: [], walkers: new Map(), animals: new Map(), key: '' };
  TL.bell = mkBtn('lw-poke-bell', 'bell', label); TL.bell.dataset.b = town; cv.after(TL.bell);
  /* the picture's geometry is read again only when it is resized (no layout read in the frame loop) */
  if (window.ResizeObserver) { TL.ro = new ResizeObserver(() => { TL.G = null; kick(followTowns); }); TL.ro.observe(img); TL.ro.observe(img.parentElement); }
  towns.set(img, TL); TL.G = geom(TL); fitCanvas(TL, TL.G); drawTown(TL); kick(followTowns); };
const dropTown = TL => { TL.ro && TL.ro.disconnect(); TL.cv.remove(); TL.bell.remove(); for (const b of TL.walkers.values()) b.remove(); for (const b of TL.animals.values()) b.remove(); for (const s of TL.says || []) s.el.remove(); towns.delete(TL.img); };
const walkerLayer = TL => (Q.townWalkersLayers ? Q.townWalkersLayers() : []).find(L => L.img === TL.img);
const lifeLayer = TL => (Q.townLifeLayers ? Q.townLifeLayers() : []).find(L => L.img === TL.img);
/* each frame: keep the canvas over the picture, the buttons on the people and animals they name, and redraw only when
   something here changed */
function followTowns() {
  for (const TL of [...towns.values()]) {
    if (!TL.img.isConnected) { dropTown(TL); continue; }
    const G = (window.ResizeObserver && TL.G) || (TL.G = geom(TL)); fitCanvas(TL, G); const B = bellSpot(TL.town); putBtn(TL.bell, G, B.x, B.y, B.w, B.h, true);
    /* passers-by (never the quest givers, who open People) */
    const WL = !calm() && walkerLayer(TL), seen = new Set();
    if (WL) WL.walkers.forEach((w, i) => { if (w.hidden || w.leave) return; let b = TL.walkers.get(w);
      if (!b) { b = mkBtn('lw-poke-walker', 'wave', 'Wave to a passer-by', 'Wave hello'); b.dataset.group = 'walkers'; b.dataset.b = String(i); b._w = w; TL.walkers.set(w, b); TL.cv.after(b); }
      seen.add(w); putBtn(b, G, w.x - 3, w.y - 14, 11, 15, false, 6); });
    for (const [w, b] of TL.walkers) if (!seen.has(w)) { b.remove(); TL.walkers.delete(w); }
    rove([...TL.walkers.values()]);
    /* the animals in the yards, pens and ponds (not the gulls in the air) */
    const LL = !calm() && lifeLayer(TL), seenA = new Set();
    if (LL) LL.animals.forEach(a => { if (!P.animalAnswer(a.kind)) return; let b = TL.animals.get(a);
      if (!b) { b = mkBtn('lw-poke-animal', 'animal', P.ANIMAL_LABEL[a.kind]); b.dataset.group = 'animals'; b._a = a; b._L = LL; TL.animals.set(a, b); TL.cv.after(b); }
      seenA.add(a); putBtn(b, G, a.x - 2, a.y - 6, 9, 7, false, 6); });
    for (const [a, b] of TL.animals) if (!seenA.has(a)) { b.remove(); TL.animals.delete(a); }
    rove([...TL.animals.values()]);
    /* greetings stay over their speaker, and go */
    const t = sec(); TL.says = (TL.says || []).filter(s => { if (t - s.at > T.wave.say[1] || !s.el.isConnected) { s.el.remove(); return false; } s.el.style.left = Math.round(G.ox + (s.w.x + 2.5) * G.s) + 'px'; s.el.style.top = Math.round(G.oy + (s.w.y - 15) * G.s - 4) + 'px'; return true; });
    TL.feathers = TL.feathers.filter(f => t - f.at < T.animal.feathers);
    const key = P.bellTilt(t - TL.bellAt, TL.bellStill) + '|' + TL.feathers.map(f => Math.floor((t - f.at) * 30)).join(',');
    if (key !== TL.key) { TL.key = key; drawTown(TL); }
  }
  /* under Reduce effects nothing walks, so one pass places everything and the clock is let go (a resize, a new scene or
     a poke follows again) */
  return towns.size > 0 && !calm();
}
const townOf = el => { const img = el && el.parentElement && el.parentElement.querySelector(':scope > img.scene[data-town]'); return img && towns.get(img); };
handlers.bell = el => { const TL = townOf(el); if (!TL) return; answer('bell', o => { TL.bellAt = sec(); TL.bellStill = o.still; TL.key = ''; drawTown(TL); if (o.sound) play('poke_bell_' + TL.kind); kick(followTowns); }); };
handlers.wave = el => { const TL = townOf(el), w = el && el._w; if (!TL || !w) return; answer('wave', o => {
  if (w._pokeSeed == null) w._pokeSeed = Math.floor(rnd() * 1e6);
  let wx = 'clear'; try { wx = Q.townWeather ? Q.townWeather(TL.town) : 'clear'; } catch (e) {}
  const line = P.greeting(hourNow(), w._pokeSeed, wx), at = sec();
  w.rest = T.wave.hold; w.face = 0; w.pose = o.still ? null : 'wave';
  const say = document.createElement('span'); say.className = 'lw-poke-say'; say.setAttribute('role', 'status'); say.textContent = line; TL.cv.after(say);
  (TL.says = TL.says || []).push({ el: say, w, at }); log[log.length - 1].say = line;
  if (o.sound) play(P.voiceOf(w._pokeSeed));
  if (!o.still) kick(t => { const s = t - at; if (s >= T.wave.beat * T.wave.waves) { w.pose = null; return false; } w.pose = Math.floor(s / T.wave.beat) % 2 ? 'wave2' : 'wave'; return true; });
  kick(followTowns); }); };
handlers.animal = el => { const TL = townOf(el), a = el && el._a; if (!TL || !a) return; answer('animal', o => {
  if (a._pokeSeed == null) a._pokeSeed = Math.floor(rnd() * 1e6);
  const r = P.animalAnswer(a.kind, a._pokeSeed++); if (!r) return;
  if (r.how === 'look') { a.held = T.animal.look; a.rush = 0; }
  else { a.held = 0; a.rush = T.animal.scatter; a.dir = rnd() < .5 ? -1 : 1; if (r.feathers) TL.feathers.push({ x: a.x + 1, y: a.y - 3, at: sec(), seed: rnd() * 6 }); }
  if (o.sound) play(r.sound); log[log.length - 1].how = r.how; kick(followTowns); }); };

/* ================= the farm's crows ================= */
const farms = new Map(); /* scene element -> layer */
/* a carrion crow facing left, polished (owner, 5 Dec 2026): outlined in its darkest blue-black, lit from the top left
   with a cool blue sheen on the crown and back, a dark beak with a pale ridge, a catch-light in the eye; three frames */
const CROW_INK = { o: '#0c0b12', d: '#1a1926', m: '#2a2a3c', l: '#46506c', h: '#7884a6', b: '#22202a', r: '#5c5a68', w: '#e8e0cc', k: '#3a3030' };
const CROW = {
  body: ['..ooo......', '.ohlmo.....', 'brmwmdoooo.', '.oodlhlmddo', '..odmmmddo.', '...oddddoo.'],
  up: ['....ooo..', '...olhmo.', '...omddo.', '....odo..'],
  down: ['...odddo..', '....odo...'] };
const crowRows = (x, rows, X, Y) => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) { const c = CROW_INK[r[i]]; if (c) px(x, c, X + i, Y + j, 1, 1); } });
const drawCrow = (x, c) => { if (!c) return; const X = c.x - 5, Y = c.y;
  if (c.flap === 1) crowRows(x, CROW.up, X, Y - 10);
  crowRows(x, CROW.body, X, Y - 7);
  if (c.flap === 2) crowRows(x, CROW.down, X, Y - 2);
  else if (c.flap !== 1) { px(x, CROW_INK.k, X + 4, Y - 1, 1, 1); px(x, CROW_INK.k, X + 6, Y - 1, 1, 1); } };
const drawFarm = FL => { const x = FL.x; x.clearRect(0, 0, 240, 100); const s = sec() - FL.at; P.CROWS.forEach((c, i) => drawCrow(x, P.crowAt(i, s, FL.still))); };
const attachFarm = sc => { if (farms.has(sc)) return; const cv = document.createElement('canvas'); cv.width = 240; cv.height = 100; cv.className = 'lw-poke-layer lw-poke-farm'; cv.setAttribute('aria-hidden', 'true');
  sc.prepend(cv); const btn = mkBtn('lw-poke-crows', 'crows', 'Shoo the crows'); sc.append(btn);
  const FL = { sc, cv, x: cv.getContext('2d'), btn, at: -1e9, still: false, key: '', dirty: true }; if (window.ResizeObserver) { FL.ro = new ResizeObserver(() => { FL.dirty = true; kick(followFarms); }); FL.ro.observe(sc); }
  farms.set(sc, FL); drawFarm(FL); kick(followFarms); };
function followFarms() {
  for (const FL of [...farms.values()]) { if (!FL.sc.isConnected) { FL.ro && FL.ro.disconnect(); farms.delete(FL.sc); continue; }
    if (FL.dirty || !window.ResizeObserver) { FL.dirty = false; const w = FL.sc.clientWidth, h = FL.sc.clientHeight, PX = 3, C = P.CROW_SPOT;
      if (FL.w !== w || FL.h !== h) { FL.w = w; FL.h = h; Object.assign(FL.cv.style, { width: 240 * PX + 'px', height: 100 * PX + 'px', left: Math.round(w / 2 - 120 * PX) + 'px', top: h - 100 * PX + 'px' });
      const bw = C.w * PX, bh = Math.max(48, C.h * PX); Object.assign(FL.btn.style, { left: Math.round(w / 2 + (C.x - 120) * PX) + 'px', top: Math.round(h - (100 - C.y - C.h / 2) * PX - bh / 2) + 'px', width: bw + 'px', height: bh + 'px' }); } }
    const s = sec() - FL.at, key = P.CROWS.map((c, i) => JSON.stringify(P.crowAt(i, s, FL.still))).join('|');
    if (key !== FL.key) { FL.key = key; drawFarm(FL); } }
  /* it rests while the crows sit still; a poke or a resize wakes it */
  const C = T.crows, busy = C.away + C.gone + C.back + .2;
  return [...farms.values()].some(FL => FL.dirty || sec() - FL.at < Math.max(busy, C.still + .2));
}
handlers.crows = el => { const FL = farms.get(el && el.parentElement); if (!FL) return;
  const s = sec() - FL.at, home = P.CROWS.every((c, i) => { const p = P.crowAt(i, s, FL.still); return p && p.x === c.x && p.y === c.y; });
  if (!home) return; /* they are still away: nothing to shoo */
  answer('crows', o => { FL.at = sec(); FL.still = o.still; FL.key = ''; if (o.sound) play('poke_crows'); kick(followFarms); }); };

/* ================= a beast at the ranch ================= */
let heartUrl = '';
const heart = () => { if (heartUrl) return heartUrl; const c = document.createElement('canvas'); c.width = 7; c.height = 6; const x = c.getContext('2d');
  ['.11.11.', '1221221', '1222221', '.12221.', '..121..', '...1...'].forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '.') return; x.fillStyle = ch === '1' ? '#6a1a24' : (i < 3 && j < 2 ? '#ff9aa8' : '#e0405a'); x.fillRect(i, j, 1, 1); }));
  return (heartUrl = c.toDataURL()); };
const popHeart = (host, k, still) => { if (!host) return; const h = document.createElement('img'); h.className = 'pxa lw-poke-heart'; h.src = heart(); h.alt = ''; h.setAttribute('aria-hidden', 'true');
  Object.assign(h.style, { width: 7 * k + 'px', height: 6 * k + 'px' }); host.append(h); const at = sec(), life = still ? T.beast.still : T.beast.heart;
  anim(h, [{ translate: '-50% 0', opacity: 0 }, { translate: `-50% ${-4 * k}px`, opacity: 1, offset: .25 }, { translate: `-50% ${-10 * k}px`, opacity: 0 }], { duration: life * 1000, easing: 'cubic-bezier(.16,1,.3,1)', composite: 'replace' });
  kick(t => { if (t - at < life && h.isConnected) return true; h.remove(); return false; }); return h; };
handlers.beast = (el, id) => { const p = D.PET[id]; if (!p) return; answer('beast', o => {
  const v = P.beastVoice({ kind: p.kind, name: p.name, capture: p.myth && D.MYTH && D.MYTH[p.myth] ? D.MYTH[p.myth].kind : '' }); if (o.sound) play(v.sound);
  const pen = document.querySelector(`#view .pen[data-id="${CSS.escape(id)}"]`), penImg = pen && pen.querySelector('.pen-beast img'), artImg = el && el.querySelector('img');
  const k = pen ? (+getComputedStyle(pen).getPropertyValue('--k') || 2) : 2;
  if (!o.still && Q.personality && Q.personality.hop) { Q.personality.hop(artImg); Q.personality.hop(penImg); }
  popHeart(el, 3, o.still); if (pen) popHeart(pen.querySelector('.pen-beast') || pen, k, o.still); }); };

/* ---------- finding the pictures after each render (only the Village scene, the farm and the ranch) ---------- */
const scan = () => {
  for (const img of document.querySelectorAll('.village-scene>img.scene[data-town]')) { if (img.complete && img.naturalWidth) attachTown(img); else img.addEventListener('load', () => attachTown(img), { once: true }); }
  const sc = document.querySelector('#view .farm-work .activity-scene.farm'); if (sc) attachFarm(sc);
};
Q.pokesScan = scan; /* town_walkers.js calls it when it swaps a town picture for its finer drawing */
const render0 = UI.render;
UI.render = (...a) => { const r = render0(...a); try { scan(); } catch (e) { console.error('pokes', e); } return r; };

/* for tests: what the pokes have done and how things stand (nothing here is saved) */
Q.pokes = { stats, log, T, cost: () => ({ ms: +cost.ms.toFixed(2), frames: cost.frames }),
  state: () => ({ fire: +Q.hearthPokeFx.fire().toFixed(3), fireAge: +(sec() - H.stokeAt).toFixed(3), lamp: +lampNow().toFixed(3), clock: clockNow(), pet: H.pet ? { move: H.pet.move, still: H.pet.still } : null,
    towns: [...towns.values()].filter(t => t.img.isConnected).map(t => ({ town: t.town, kind: t.kind, tilt: P.bellTilt(sec() - t.bellAt, t.bellStill), walkers: t.walkers.size, animals: t.animals.size, says: (t.says || []).map(s => s.el.textContent) })),
    farms: [...farms.values()].filter(f => f.sc.isConnected).map(f => P.CROWS.map((c, i) => P.crowAt(i, sec() - f.at, f.still))) }),
  /* tests start each check from a clean rate limit */
  reset: () => { hist = null; } };
})();
