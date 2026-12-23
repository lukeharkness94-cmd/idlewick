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
let dial = { key: '', c: null };
Q.hearthPokeFx = {
  fire: () => P.fireLevel(sec() - H.stokeAt, calm()),
  lamp: lampNow,
  /* under the light: the mantel clock's dial, once it has been wound (until then it stands at half past three, as
     painted): the room's own drawing of it (js/hand_rooms_1.js), dimmed as the room is */
  under: (x, t, dark) => { const h = clockNow(); if (h == null) return; const K = Math.round(x.getTransform ? x.getTransform().a : 1) || 1, key = [Math.round(h * 60), Math.round(dark * 20), K].join();
    if (key !== dial.key) { const X = Q.pixelArt && Q.pixelArt.ROOMS && Q.pixelArt.ROOMS.hearth; if (!X || !X.clockFace) return; const g = X.clockFace(Math.round(h * 60) / 60, c => '#' + dimOf(dark, hexRgb(c)).map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')); dial = { key, c: Q.pixelArt.ROOMS.canvas(g, 8 * K, 8 * K) }; }
    x.imageSmoothingEnabled = false; x.drawImage(dial.c, 97, 89, 8, 8); },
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
const px = (x, c, X, Y, w = 1, h = 1) => { const k = x.getTransform ? x.getTransform().a || 1 : 1; x.fillStyle = c; x.fillRect(Math.round(X * k) / k, Math.round(Y * k) / k, w, h); };
const bellKind = town => { const B = D.TOWN_BELLS && D.TOWN_BELLS.towns; return (B && B[town] && B[town].kind) || 'church'; };
/* where the post stands: the town's own plan (js/town_plans.js, A.townBell) or the corner of the square */
const bellSpot = town => { const A = Q.pixelArt, b = A && A.townBell && A.townBell(town); return b || P.BELL_SPOT; };
/* ---- the eight posts. Each town keeps its bell its own way: post is what stands still, hang is what swings, drawn at a
   tilt of -1, 0 or 1; a box of 16 x 24 scene pixels, halves allowed, on the town painter's own sheet (A.townPx.Ink), so
   it keeps the town's detail and takes its outline from its own darkest tone. shade: where its shadow lies. ---- */
/* a grid of letters over one palette, a letter a fine pixel. Swung by t it turns on its top middle: each row slides out
   a little further than the one above (amp at the foot) and the side it swings to comes up */
const letters = (g, x, y, rows, c, t = 0, amp = 0) => { const n = rows.length, w = rows[0].length, mid = (w - 1) / 2; rows.forEach((r, j) => { const s = Math.round(t * amp * (j + .5) / n); for (let i = 0; i < w; i++) { const k = c[r[i]]; if (k) g.box(x + (i + s) / 2, y + (j - Math.round(t * amp * .6 * (i + s - mid) / mid)) / 2, .5, .5, k); } }); };
/* something thin hanging from (x, y): n fine pixels long */
const string = (g, x, y, n, c, t, amp, w = 1) => { for (let j = 0; j < n; j++) g.box(x + Math.round(t * amp * j / n) / 2, y + j / 2, w / 2, .5, c); };
const POSTS = ({ P, pal }) => { const W = P.oak, I = P.iron, BR = pal('#f2d08c', '#cf9a4c', '#a06b37', '#6c432e', '#33201c'), MARB = pal('#cdc6d8', '#a49cb8', '#857d9d', '#676082', '#2a2440'), ROCK = pal('#d2d1d2', '#abaebb', '#82889c', '#5f657d', '#2d3246'), BAS = pal('#aba2b0', '#867d91', '#655d72', '#494255', '#292432'), OLD = pal('#bccbaa', '#8fa58a', '#687f70', '#465a54', '#1f2a30'), BARK = pal('#a39a88', '#7d7568', '#5b554d', '#3f3c39', '#232224'), MOSS = pal('#b8bc6e', '#8a9650', '#667642', '#495a36', '#27321f');
  return {
    /* Withy Green: the crews had the church bell. This is the school's, on the old post with a splint on it; the hook
       beside it is the one that held the real one, and somebody keeps a jar of flowers under it */
    willowbrook: { shade: [[1, 22.5, 15, 1], [4, 23.5, 11, .5]],
      open: [[1.5, 9, 1, 4], [.5, 9, 1, 2]], post: g => { const S = P.straw;
        g.poly([[5, 23.5], [5.2, 7], [7.6, 7], [7.8, 23.5]], W.m); g.line([[5.2, 7.5], [5.2, 23]], W.l, null, 1); g.line([[7.2, 8], [7.2, 23]], W.d); g.line([[6.5, 8.5], [6.2, 11]], W.d); g.line([[6.5, 20.5], [6.3, 23]], W.d);
        /* the splint, new wood, and two lashings */ g.poly([[6, 11.5], [8, 11], [8.2, 19], [6.2, 19.5]], P.linen.d); g.poly([[6, 11.5], [8, 11], [8, 18.5], [6.2, 19]], P.linen.m); g.line([[6.2, 12], [6.4, 18.5]], P.linen.l); for (const y of [12.5, 17]) { g.box(4.5, y, 4, 1, P.rope.m); g.box(4.5, y, 2, .5, P.rope.h); g.box(7.5, y + .5, 1, .5, P.rope.d); } g.box(4.5, 18, .5, 1, P.rope.l);
        g.box(.5, 6, 15, 1.5, W.m); g.box(.5, 6, 15, .5, W.l); g.box(.5, 6, 1, 1.5, W.h);
        /* a hat of thatch, thin at one end */ g.poly([[2.5, 1.5], [6, .5], [13, 1], [15.5, 5], [13.5, 5.5], [12, 5], [9, 6], [7.5, 5.5], [4, 6], [2.5, 5.5], [.5, 6]], S.m); g.poly([[2.5, 1.5], [6, .5], [7.5, .5], [5, 5.5], [4, 6], [2.5, 5.5], [.5, 6]], S.l, S); g.poly([[13, 1], [15.5, 5], [13.5, 5.5], [12, 5]], S.d, S); g.line([[2.5, 1.5], [6, .5], [13, 1]], S.h); for (const p of [[[4, 2.5], [2.5, 4.5]], [[7, 2], [6.5, 4]], [[9.5, 3], [9.5, 5]], [[11.5, 2], [12.5, 4]], [[8, 3.5], [8, 5]]]) g.line(p, S.d, S); g.soft([[9, 1], [12, 1], [12.5, 2.5], [10, 2.5]], P.green.m, S); g.dots([[9.5, 1], [10.5, 1], [11, 1.5]], P.green.l);
        /* the empty hook */ letters(g, .5, 7.5, ['...mmmm', '....lm.', '....lm.', '....lm.', '....lm.', '....lm.', '....lm.', '....lm.', 'h...lm.', 'lm..lm.', 'lm..lm.', 'lmmmmm.', '.lmmd..'], I);
        /* the jar */ g.box(1, 21, 2.5, 2.5, P.water.m); g.box(1, 21, .5, 2, P.water.h); g.box(1, 23, 2.5, .5, P.water.d); g.line([[2, 21], [1.5, 19]], P.green.m); g.line([[2.5, 21], [3, 18.5]], P.green.d); g.box(1, 18, 1, 1, P.yellow.l); g.box(2.5, 17.5, 1, 1, P.pink.l); g.box(3.5, 19.5, .5, .5, P.white.h); },
      hang: (g, t) => { g.box(11.5, 7.5, 1, 1, I.m); string(g, 12, 14, 9, P.rope.l, t, 5); g.box(11.5 + Math.round(t * 5) / 2, 18, 1.5, 1, P.red.m);
        letters(g, 9, 8.5, ['.....lmm.....', '....hlmmd....', '....hlmmd....', '...hllmmmd...', '...hllmmmd...', '...hlmmmmd...', '...hlmmmmdd..', '..ddddddddd..', '..hlmmmmmdd..', '.hllmmmmmmdd.', 'hllmmmmmmmmdd', 'dmmmmmmdddddd'], P.gold, t, 2); } },
    /* Mossbarrow: the yard bell in its iron cradle. The goats have been at the rope, so the bottom half is a blue one */
    mossbarrow: { shade: [[4, 22.5, 11, 1], [6, 23.5, 8, .5]],
      post: g => { const R = P.red;
        g.poly([[6.4, 23.5], [6.6, 12], [9.6, 12], [10, 23.5]], W.m); g.line([[6.7, 12.5], [6.7, 23]], W.l, null, 1); g.line([[9.4, 13], [9.5, 23]], W.d, null, 1); g.line([[8, 13], [8.1, 15]], W.d); g.line([[8.1, 20.5], [8, 22.5]], W.d);
        /* a horseshoe, hung the lucky way up */ letters(g, 7, 15.5, ['h...l', 'h...l', 'l...m', 'lx.xm', '.lxm.', '..m..'], I);
        /* stones round its foot, and what blew off the wagon */ g.poly([[4.5, 23.5], [4.7, 22], [6.5, 21.5], [7.5, 22.5], [7.5, 23.5]], P.stone.m); g.line([[5, 22], [6.4, 21.6]], P.stone.h); g.poly([[8.5, 23.5], [8.7, 22], [10.5, 21.6], [11.6, 22.5], [11.5, 23.5]], P.stone.d); g.line([[9, 22], [10.4, 21.7]], P.stone.l); for (const p of [[[2, 23], [4, 22]], [[2.5, 22], [4.5, 23]], [[12, 23], [13.5, 22.4]]]) g.line(p, P.straw.l);
        /* the cradle */ g.poly([[2.5, 4], [4, 4], [4.4, 9], [6.6, 11.4], [9.6, 11.4], [11.8, 9], [12.2, 4], [13.7, 4], [13.2, 9.8], [10.2, 13], [6, 13], [3, 9.8]], R.m); g.line([[2.7, 4.4], [3.2, 9.6], [6.2, 12.6]], R.l); g.line([[13.3, 4.5], [12.8, 9.8], [10, 12.6]], R.d); g.dots([[7, 12], [9, 12]], R.x); g.poly([[3.2, 6.6], [4.1, 6.4], [4.3, 8.4], [3.5, 8.2]], P.orange.d, R); },
      hang: (g, t) => { const y = 3.5 + t; string(g, 14.5, 4 + (t > 0 ? 1 : 0), 19, P.rope.l, t, 1); string(g, 14.5 + t / 2, 13.5, 9, P.blue.l, t, 1); g.box(14 + t / 2, 13, 1.5, 1, P.rope.m); g.dots([[14 + t, 18], [15 + t, 18.5]], P.blue.m);
        letters(g, 4.5, 5, ['.....lmm.....', '...hllmmdd...', '..hllmmmmdd..', '..hllmmmmdd..', '..hlmmmmmdd..', '..hlmmmmmdd..', '.hllmmmmmmdd.', '.ddddddddddd.', 'hllmmmmmmmmdd', 'dddddddddddxd'], P.yellow, t, 2); g.box(7.5 + t * 2, 10, 1, 1, I.d);
        g.box(2, 3, 12, 1.5, I.m); g.box(2, 3, 11, .5, I.l); g.box(6.5, 2, 3, 1.5, W.m); g.box(6.5, 2, 3, .5, W.h); g.line([[13.5, 3.5], [14.5, y]], I.m, null, 1); } },
    /* Saltmere: the foghorn on a ship's timber with its tank of air, and the harbour bell off the same post. A gull has
       moved into the horn and won't be told */
    saltmere: { shade: [[2, 22.5, 14, 1], [4, 23.5, 11, .5]],
      post: g => { const C = P.copper, T = P.white;
        g.poly([[2.5, 23.5], [2.8, 6], [5.6, 6], [5.8, 23.5]], T.l); g.line([[5.2, 7], [5.4, 23]], T.d, null, 1); g.line([[3.2, 7], [3, 23]], T.h); g.box(2.5, 9, 3.5, 2.5, P.blue.m); g.box(2.5, 9, 1, 2.5, P.blue.l); g.box(5, 9, 1, 2.5, P.blue.d); g.box(2.5, 20.5, 3.5, 3.5, P.black.d); g.box(2.5, 20.5, 1, 3, P.black.m); g.line([[4, 14], [4.2, 17]], T.d); g.dots([[3.5, 18.5], [4.5, 19]], T.d);
        /* the tank, a pipe up to the horn, a dial */ g.poly([[8, 18.5], [9, 17.8], [14, 17.8], [15, 18.6], [15, 22.4], [14, 23.3], [9, 23.3], [8, 22.4]], P.red.m); g.poly([[8, 18.5], [9, 17.8], [13.5, 17.8], [13.5, 19], [8.4, 19.4]], P.red.l, P.red); g.box(8.4, 22, 6.6, 1.3, P.red.d, P.red); g.box(12.5, 18, .5, 5.5, P.red.x); g.box(9.5, 19.5, 2, 2, P.white.h); g.line([[10.5, 20.5], [11, 20]], P.red.x); g.line([[8, 20.5], [6.8, 20.5], [6.8, 8], [5.5, 7]], C.m, null, .75);
        /* the bracket */ g.line([[5.8, 10.6], [12.5, 10.6]], I.m, null, 1); g.line([[6, 10.5], [12.5, 10.5]], I.l); g.line([[6, 13.6], [8.6, 11]], I.d); g.line([[12.5, 10.5], [14, 10], [13.8, 9], [13, 9.2]], I.m);
        /* the horn */ g.poly([[1, 3.6], [5, 3.4], [9, 2.4], [12.6, .6], [12.6, 8.6], [9, 6.8], [5, 5.8], [1, 5.6]], C.m); g.poly([[1, 3.6], [5, 3.4], [9, 2.4], [12.6, .6], [12.6, 3], [8, 4], [1, 4.4]], C.l, C); g.poly([[5, 5.8], [9, 6.8], [12.6, 8.6], [12.6, 7], [8, 5.6], [5, 5]], C.d, C); g.line([[6, 3], [9, 2.4], [12, 1]], C.h, C); g.soft([[3, 4.4], [6, 4.4], [6.5, 6], [4, 6]], P.teal.m, C); g.box(3, 3.4, 1, 2.5, C.x); g.box(3, 5.6, 2.5, 1.5, I.m);
        g.ell(12.8, 4.6, 1.9, 4, C.h); g.ell(13, 4.7, 1.4, 3.4, P.hole.m);
        /* who lives there */ g.poly([[11.6, 7], [12.4, 4.4], [13.6, 3.2], [14.8, 3.6], [14.8, 6], [14, 7.6]], P.white.h); g.box(13, 5.5, 1.5, 1.5, P.slate.l); g.box(14, 4, .5, .5, P.black.x); g.box(15, 4.5, .5, .5, P.orange.l); g.line([[11.5, 7.5], [14.5, 8]], P.straw.m); g.dots([[11.5, 8.5], [14.8, 7.5], [13, 8.5]], P.straw.l); },
      hang: (g, t) => { g.box(10.5, 11, 1, 1, I.d); string(g, 11, 16, 4, P.rope.h, t, 4, 2);
        letters(g, 8, 11.5, ['.....ll.....', '...hllmdd...', '..hllmmmdd..', '..hlmmmmdd..', '..hlmmmmdd..', '..hlmmmmdd..', '.hllmmmmmdd.', 'hllmmmmmmmdd', 'dddddddddddd'], P.gold, t, 2); } },
    /* Cold Edge: the mine gong in a frame of pit props. Everybody hits it in the same place */
    ironpeak: { shade: [],
      post: g => { const D = P.dark, N = P.snow; for (const [a, b, l] of [[4, 2, 1], [12, 14, 0]]) { g.line([[a, 4], [b, 22.5]], D.m, null, 2); g.line([[a - .5, 4], [b - .5, 22.5]], l ? D.h : D.l); g.line([[a + .5, 4], [b + .5, 22]], D.d); }
        g.box(.5, 3, 15, 2, D.m); g.box(.5, 3, 15, .5, D.l); g.box(.5, 4.5, 15, .5, D.d); g.box(.5, 3, 1, 2, P.oak.l); g.line([[3, 18.5], [13, 18]], D.d, null, 1); g.line([[3, 18], [13, 17.5]], D.l);
        /* rope round the joints, snow on top, more of it to the left */ for (const x of [3, 11]) { g.box(x, 3, 2, 2.5, P.rope.m); g.line([[x, 5], [x + 1.5, 3]], P.rope.h); g.line([[x + .5, 5], [x + 1.5, 4]], P.rope.d); }
        g.soft([[.5, 3], [1, 1.6], [4, .8], [7, 1.4], [9.5, 2], [13, 1.6], [15.5, 2.6], [15, 3], [9, 2.8], [4, 3.2]], N.l); g.line([[1.5, 1.5], [4, 1], [6.5, 1.4]], N.h); g.line([[2, 3], [6, 2.6]], N.m); for (const [x, n] of [[1, 5], [2, 3], [6.5, 3], [14.5, 4]]) g.line([[x, 5], [x, 5 + n / 2]], N.h);
        /* the beater: a pick handle and somebody's mitten */ g.line([[14.8, 8.5], [14.4, 16]], P.oak.l, null, 1); g.box(14, 8, 1.5, .5, I.m); g.soft([[13, 16], [14, 14.6], [15.5, 15], [15.5, 17.6], [14, 18.4], [13, 17.6]], P.red.m); g.soft([[13.2, 16], [14, 15], [14.8, 15.6], [13.8, 17]], P.red.l, P.red); g.box(13.5, 14.5, 2, .5, P.wool.l);
        /* drifts at its feet */ g.soft([[0, 23.5], [.5, 21.8], [2.5, 21], [4.5, 22], [5, 23.5]], N.l); g.line([[1, 21.8], [2.5, 21.2]], N.h); g.soft([[11.5, 23.5], [12.5, 22], [14.5, 21.4], [15.8, 22.6], [15.8, 23.5]], N.l); g.line([[13, 22], [14.5, 21.6]], N.h); },
      hang: (g, t) => { const q = p => p.map(([x, y]) => [x + t * (y - 5) * .11, y]), B = P.gold; for (const x of [6, 9.5]) g.line(q([[x, 5], [x, 8]]), I.l);
        g.soft(q([[8, 7], [10.6, 7.8], [12.3, 10], [12.4, 12.4], [11, 15], [8.4, 16.2], [5.6, 15.4], [3.9, 13.2], [3.8, 10.4], [5.4, 7.8]]), B.m); g.soft(q([[7.6, 7.2], [9.6, 7.6], [7, 9.4], [5.6, 12], [5.4, 14.6], [4.1, 13], [4, 10.4], [5.4, 8]]), B.l, B); g.soft(q([[12.2, 10.6], [12.2, 12.6], [10.8, 14.8], [8.4, 16], [6.4, 15.6], [9, 14.4], [11, 12.4]]), B.d, B); g.line(q([[4.6, 9.8], [5.6, 8.4], [7, 7.6]]), B.h, B);
        /* the dent */ g.soft(q([[8, 10.8], [9.8, 10.6], [10.4, 12], [9, 13], [7.8, 12.4]]), B.h, B); g.line(q([[8, 12.6], [9.2, 13], [10.4, 12]]), B.d, B); g.dots(q([[7, 14], [6.6, 10.8]]), B.d, B); } },
    /* Mucklefen: a hollow log on the arm of a drowned tree, and a frog that has got used to it */
    gloomfen: { shade: [[2, 21.5, 7, 1]],
      post: g => { const D = BARK, M = MOSS; g.poly([[1, 22], [2.2, 18], [2, 13], [1.4, 9], [2.4, 5], [5, 2.6], [9, 2], [13, 2.8], [15.4, 1.6], [15, 3.2], [13.4, 4.4], [9, 4], [5.8, 4.8], [4.4, 7], [4, 10], [4.8, 14], [4.8, 18], [6.4, 22], [4.4, 21.4], [3, 22.4]], D.m); g.poly([[1, 22], [2.2, 18], [2, 13], [1.4, 9], [2.4, 5], [5, 2.6], [9, 2], [9, 2.6], [5.4, 3.4], [3, 6], [2.6, 9], [3, 13], [3, 18]], D.l, D); g.line([[4, 11], [4.4, 14], [4.2, 18], [5.4, 21.5]], D.d, D, 1); g.line([[3.2, 12], [3.4, 15]], D.d, D);
        /* a broken branch, a knot, moss where it's damp */ g.line([[2, 9.5], [.5, 7.5]], D.m, null, 1); g.box(3, 9.5, 1, 1, D.x); g.soft([[4, 3], [7, 1.4], [9.5, 1.6], [9, 2.8], [6, 3.4], [3.6, 5], [3, 4.6]], M.m); g.line([[4.4, 3], [7, 1.8], [8.6, 1.8]], M.l); g.line([[5, 4], [5, 5.5]], M.m); g.line([[7.5, 3], [7.5, 4.5]], M.d); g.soft([[1, 22], [1.8, 19.6], [3, 20.6], [4.5, 20], [6, 22], [3.4, 22.6]], M.m); g.line([[2, 20], [2.8, 21]], M.l);
        /* the knocker on its nail */ g.box(4.5, 15.5, 1, .5, I.l); g.line([[5.2, 16], [5.4, 17]], P.rope.l); g.poly([[5, 17], [6, 17], [6.6, 20.5], [5.2, 20.5]], P.oak.l); g.line([[6, 17.5], [6.2, 20]], P.oak.d); },
      hang: (g, t) => { for (const x of [7, 13]) string(g, x, 3.5, 13, P.rope.l, t, 2);
        letters(g, 5, 10, ['..hhhllllllllllllll...', '.hlllllllllllllllllmm.', 'hllhlmmmmmmmmmmmmmmmmd', 'hlhhlmxxxxxxxxxxxxmmmd', 'hhhdlmxxxxxxxxxxxxmmdd', 'hlhhlmmmmmmmmmmmmmmmdd', '.hhldmmmmmmmmmmmmmddd.', '..lddddddddddddddddd..'], P.wood, t, 1); for (const x of [7, 13]) { g.box(x + Math.round(t * 2) / 2 - .5, 10, 1, 4, P.rope.m); g.box(x + Math.round(t * 2) / 2 - .5, 10, .5, 3.5, P.rope.h); }
        letters(g, 8.5 + t, 7.5, ['.hh..', '.xlm.', 'llllm', 'mllmd', 'd.lmd'], P.green); } },
    /* Smeltham: they offered voidstone for this one and were told no. It is chained to its frame, three locks */
    emberfall: { shade: [[1, 22.5, 15, 1], [3, 23.5, 12, .5]],
      post: g => { const S = BAS; g.poly([[.5, 23.5], [1, 19.5], [15, 19.5], [15.5, 23.5]], S.m); g.box(1, 19.5, 14, 1, S.l); g.line([[1, 19.5], [14.5, 19.5]], S.h); g.line([[.8, 21.6], [15, 21.6]], S.x); g.line([[6, 20.5], [6, 21.5]], S.x); g.line([[11, 20.5], [11, 21.5]], S.x); g.line([[8.4, 22], [8.4, 23]], S.x); g.box(11.5, 22, 3.5, 1.5, S.d);
        for (const x of [1, 13]) { g.box(x, 3, 2, 16.5, I.d); g.box(x, 3, .5, 16.5, I.l); g.box(x + .5, 3, .5, 16.5, I.m); for (const y of [6, 10, 14, 17.5]) g.box(x + 1, y, .5, .5, I.h); g.box(x - .5, 18.5, 3, 1, I.m); g.box(x - .5, 18.5, 3, .5, I.l); }
        g.box(.5, 1.5, 15, 2.5, I.d); g.box(.5, 1.5, 15, .5, I.h); g.box(.5, 2, 15, 1, I.m); for (const x of [1.5, 4.5, 11, 14]) g.box(x, 2.5, .5, .5, I.x);
        /* the bucket: she has asked for forty more */ g.poly([[1, 20.5], [4.5, 20.5], [4, 23.5], [1.5, 23.5]], P.red.m); g.line([[1.5, 21], [2, 23]], P.red.l); g.box(1, 20, 3.5, .5, P.water.l); g.line([[4, 21], [3.6, 23]], P.red.d); },
      hang: (g, t) => { g.box(7, 4, 2, 1.5, I.l); g.box(7.5, 4.5, 1, .5, I.x); letters(g, 4, 5.5, ['.....hllmd.....', '....hllmmdd....', '...hllmmmmdd...', '...hllmmmmdd...', '...hllmmmmdd...', '...hllmmmmdd...', '...hllmmmmdd...', '...hllmmmmdd...', '...hllmmmmdd...', '..hllmmmmmmdd..', '..hllmmmmmmdd..', '..hllmmmmmmdd..', '..ddddddddddd..', '.hllmmmmmmmmdd.', '.hllmmmmmmmddd.', 'hllmmmmmmmmmddd', 'hlmmmmmmmmddddd', 'ddddddddddxxxxx'], BR, t, 2); g.box(7 + t * 1.5, 14.5, 1.5, 1.5, I.d); g.box(7 + t * 1.5, 14.5, .5, 1, I.l);
        /* the chain, from one side of the frame to the other across its waist, and the locks */ for (let i = 0; i < 12; i++) { const x = 2 + i, y = 8 + [0, .5, .5, .5, .5, .5, .5, .5, .5, .5, .5, 0][i], s = i > 2 && i < 10 ? t / 2 : 0; g.box(x + s, y, 1, 1, i % 2 ? I.l : I.d); if (i % 2) g.box(x + s, y, 1, .5, I.h); } for (const [x, y] of [[1.5, 8.5], [7.5 + t / 2, 9], [13.5, 8.5]]) { g.box(x, y, 1, .5, I.h); g.box(x - .5, y + .5, 2, 2, P.gold.m); g.box(x - .5, y + .5, 2, .5, P.gold.h); g.box(x - .5, y + 1, .5, 1.5, P.gold.l); g.box(x + .5, y + 1.5, .5, .5, P.gold.x); } } },
    /* Highstairs: five notes off an old cart wheel. One of the five is a ladle and it is the best of them */
    skyreach: { shade: [[4, 22.5, 11, 1], [6, 23.5, 7, .5]],
      post: g => { g.box(7.25, 1, 1.5, 19, W.m); g.box(7.25, 1, .5, 19, W.l); g.box(8.25, 3, .5, 17, W.d);
        /* the cairn */ const R = ROCK; g.poly([[2.6, 23.5], [2.8, 21.6], [5, 20.8], [7.4, 21.4], [7.6, 23.5]], R.m); g.line([[3, 21.6], [5, 21]], R.h); g.poly([[7.6, 23.5], [7.8, 21.4], [10.6, 20.8], [13, 21.8], [13.2, 23.5]], R.d); g.poly([[7.8, 21.4], [10.6, 20.8], [12, 21.6], [8.6, 22.4]], R.l, R); g.poly([[4.6, 21], [5, 19.4], [7.4, 18.6], [8.6, 19.6], [8.4, 21.2]], R.l); g.line([[5.2, 19.4], [7.2, 18.8]], R.h); g.poly([[8.4, 21], [8.4, 19.6], [10, 19], [11.2, 20], [11, 21]], R.m); g.line([[8.8, 19.6], [10, 19.2]], R.h); g.dots([[4, 22.5], [6, 20.5], [10, 22.5]], MOSS.m); g.dots([[4.5, 22.5], [10.5, 22.5]], MOSS.l);
        /* a ribbon, so you can see the wind as well */ g.line([[9, 1], [10.5, 1.5], [12, 1], [13.5, 1.5], [15, 1]], P.red.l, null, 1, .5); g.line([[9, 2], [10.5, 2.5], [12, 2]], P.red.m);
        /* the wheel */ g.ell(8, 5.4, 7, 1.9, W.d); g.ell(8, 5, 7, 1.7, W.m); g.ell(8, 5, 5.6, .9, null); g.line([[1.4, 4.6], [4, 3.6], [8, 3.4]], W.h); g.line([[2.5, 5], [13.5, 5]], W.l); g.line([[5, 4.2], [11, 5.8]], W.m); g.box(7, 4, 2, 2, W.l); g.box(7, 5.5, 2, .5, W.d); g.box(7.25, 1, 1.5, 3, W.m); g.box(7.25, 1, .5, 3, W.l); },
      hang: (g, t) => { const bar = (x, y, n, c, s) => { string(g, x + .5, y - 1.5, 3, P.rope.h, 0, 0); for (let j = 0; j < n; j++) { const o = Math.round(s * 2 * j / n) / 2; g.box(x + o, y + j / 2, .5, .5, j < 1 ? c.d : c.h); g.box(x + .5 + o, y + j / 2, .5, .5, j < 1 ? c.d : c.l); g.box(x + 1 + o, y + j / 2, .5, .5, c.d); } };
        bar(1.25, 7.5, 17, I, -t); bar(4.25, 8.5, 13, P.copper, t); bar(7.25, 8.5, 15, P.teal, -t); bar(10.25, 8.5, 10, P.gold, t);
        string(g, 13.5, 6, 3, P.rope.h, 0, 0); string(g, 13.5, 7.5, 9, I.l, -t, 2, 2); letters(g, 12.5 - t, 12, ['hllmd', 'hlmmd', 'dmmdd', '.ddd.'], I); } },
    /* the Hollow: a stone somebody holding it out. The crack has been stapled, which has not helped */
    hollow: { shade: [[1, 22.5, 14, 1], [3, 23.5, 9, .5]],
      post: g => { const M = MARB, V = pal('#7fa286', '#56806a', '#3f6355', '#2e4a45', '#18282a'); g.box(.5, 20.5, 9, 3, M.m); g.box(.5, 20.5, 9, 1, M.l); g.box(.5, 20.5, 8, .5, M.h); g.poly([[7, 23.5], [7.5, 21.5], [9.5, 21.5], [9.5, 23.5]], M.d, M);
        g.poly([[1, 20.5], [2.2, 13], [1, 9], [1, 6.4], [2.6, 5], [6, 5], [7.4, 7], [6.4, 13], [8.4, 20.5]], M.m); g.poly([[1, 20.5], [2.2, 13], [1, 9], [1, 6.4], [2.6, 5], [3.6, 5], [2.6, 8], [3.4, 13], [2.6, 20.5]], M.l, M); g.poly([[4.4, 13], [5, 13], [5.4, 20.5], [4, 20.5]], M.l, M); g.poly([[5.6, 9], [6.4, 13], [8.4, 20.5], [6.6, 20.5], [5.6, 14]], M.d, M); for (const p of [[[3.6, 13.5], [3.2, 20]], [[5.2, 13.5], [5.6, 20]]]) g.line(p, M.d, M); g.line([[2.4, 5.4], [1.2, 6.8], [1.2, 9]], M.h, M); g.line([[1.4, 19], [2.4, 14]], M.h, M);
        /* the other hand, held to its chest */ g.poly([[2, 9.4], [5, 8.4], [5.6, 9.6], [3, 11.2]], M.l, M); g.line([[2.4, 11.2], [5.4, 9.8]], M.x); g.line([[2, 9.4], [4.8, 8.4]], M.h); g.box(2.2, 12.5, 4.4, .75, P.gold.d); g.box(2.2, 12.5, 2, .5, P.gold.m);
        /* where the neck stops */ g.poly([[3, 5.4], [3, 3.6], [3.8, 4.2], [4.6, 3], [5.4, 3.8], [5.4, 5.4]], M.d); g.poly([[3, 5.4], [3, 3.6], [3.8, 4.2], [4, 5.4]], M.l, M); g.line([[3, 3.5], [3.8, 4], [4.6, 3], [5.2, 3.5]], M.h);
        /* the arm, its sleeve, the hand */ g.poly([[6, 6], [11, 5], [12.6, 5.4], [12.6, 6.6], [11, 7], [10, 7.4], [9.4, 11], [7.6, 9.6], [6.4, 9]], M.m); g.line([[6, 6], [11, 5.2], [12.4, 5.4]], M.h); g.line([[9.8, 7.4], [9.2, 10.4]], M.d); g.line([[8, 7.4], [8, 9]], M.d); g.box(11, 5, 2, 2, M.l); g.box(12, 6.5, 1, .5, M.d);
        /* ivy, which goes where it likes */ g.curve([[1, 20.5], [2, 17], [4, 14.6], [3.4, 11.4]], V.d); for (const [x, y] of [[.5, 19], [2, 17.5], [2.5, 15.5], [4, 14.5], [3, 12], [1, 21.5], [4.5, 13]]) { g.box(x, y, 1, 1, V.m); g.box(x, y, .5, .5, V.l); }
        /* the head: it came off the first winter */ letters(g, 11, 19, ['g..g..g..', 'gn.gn.gn.', 'gggnnnnk.', 'hllmmmmd.', 'hxxlmxxd.', 'hllhmmmd.', '.lllmmmd.', '.llxxmd..', '..lmmd...'], Object.assign({ g: P.gold.l, n: P.gold.m, k: P.gold.d }, M)); },
      hang: (g, t) => { g.box(12, 7, .5, 1.5, I.l); g.box(12, 8, .5, .5, I.d); letters(g, 9, 8.5, ['.....lmm.....', '....hlmmd....', '...hllmmmd...', '..hllmmmxdd..', '..hllmmxmdd..', '..hllmxmmdd..', '..hlmiiiidd..', '..ddddddxdd..', '.hllmmmxmmdd.', '.hllmiiiimdd.', 'hllmmmxmmmmdd', 'hlmmmmxxmmddd', 'dddddd..ddddd'], Object.assign({ i: P.copper.l }, OLD), t, 2); g.box(11.5 + t * 2, 15, 1, 1, I.d); } } }; };
/* a town's post at K times the detail, drawn once: what stands still, and what hangs at each tilt on a sheet two scene
   pixels wider either side, so a bell swung out keeps its edge */
const posts = new Map();
const postOf = (town, K) => { const key = town + '@' + K; if (posts.has(key)) return posts.get(key); const A = Q.pixelArt, X = A.townPx, all = POSTS(X), one = all[town] || all.willowbrook;
  const sheet = (w, draw, open) => { const g = new X.Ink(w, 24); draw(g); g.rim(); for (const [a, b, w1, h] of open || []) g.box(a, b, w1, h, null, X.P.iron.x); /* a hook's own gap stays open */ return g.canvas(); };
  const aside = (g, dx) => { const o = { box: (x, ...a) => g.box(x + dx, ...a) }; for (const k of ['line', 'soft', 'dots']) o[k] = (p, ...a) => g[k](p.map(([x, y]) => [x + dx, y]), ...a); return o; };
  const made = A.townAt(K, () => ({ shade: one.shade, post: sheet(16, one.post, one.open), hang: [-1, 0, 1].map(t => sheet(20, g => one.hang(aside(g, 2), t))) })); posts.set(key, made); return made; };
/* the town's post where its plan puts it; tilt swings what hangs */
const drawPost = (x, town, tilt, { x: X0, y: Y0 }, K) => { const A = Q.pixelArt; if (!A || !A.townPx || !A.townAt) return; const p = postOf(town, K);
  x.fillStyle = 'rgba(6,8,14,.38)'; for (const [a, b, w, h] of p.shade) x.fillRect(X0 + a, Y0 + b, w, h);
  x.drawImage(p.post, X0, Y0, 16, 24); x.drawImage(p.hang[tilt + 1], X0 - 2, Y0, 20, 24); };
const feathersOf = (f, s) => [0, 1, 2].map(i => ({ x: f.x + (i - 1) * (2 + s * 8) + Math.sin(s * 9 + i + f.seed) * 1.2, y: f.y - 2 + s * 7 + i, a: Math.max(0, 1 - s / T.animal.feathers) }));
const drawTown = TL => { const x = TL.x, W = TL.cv.width, H2 = TL.cv.height, t = sec(); x.clearRect(0, 0, W, H2);
  drawPost(x, TL.town, P.bellTilt(t - TL.bellAt, TL.bellStill), bellSpot(TL.town), TL.cv.fineK || 1);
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
