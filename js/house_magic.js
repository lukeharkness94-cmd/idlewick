/* Idlewick: magic around the house (owner, 24 Dec 2026: "Magic around the house"; docs/programme-2026-12-22.md part 5).
   From Enchanting 22 to 46 the bench enchants five things for the hero's own home, one about every six levels
   (js/attune_data.js D.HOUSE_MAGIC). Each is made once, kept for good and seen working in the hearth: the broom sweeps by
   the coat pegs, candles float by the lantern, the teapot fills the cup, the quill writes in the book on the desk and the
   globe on the windowsill has the town's own weather in it. For looks only: no bonus, nothing to press, nothing saved
   beyond the thing itself.
   Drawn on the hearth's light layer (js/hearth.js lights(), Q.hearthPokeFx.over) from js/hand_magic_2.js; the spots are in
   the room's one layout table (js/remember_rules.js SLOTS). Seconds are the hearth's own clock; no Math.random; under calm
   and reduced motion each is still. */
(() => {
const Q = window.DQ, D = Q.data, A = Q.pixelArt, H = A && A.HANDMADE, R = Q.REMEMBER, S = () => Q.S; if (!D.HOUSE_MAGIC || !R) return;
const T = { sweep: 9, rest: 5, pour: 5, cup: 15, round: 21, line: 2.6, lines: 3, think: 3 };
const has = id => !!((S().seen && S().seen.items && S().seen.items[id]) || Q.have(id) > 0);
Q.houseMagic = () => (S() ? D.HOUSE_MAGIC.filter(has).map(id => ({ id, name: D.ITEMS[id].name })) : []);

/* ---------- what each is doing t seconds in (pure; tests/attune.cjs) ---------- */
const ease = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u)), part = (t, a, b) => ease((t - a) / (b - a));
const act = {
  /* six strokes to and fro, then it stands and has a rest */
  broom: (t, on) => { const c = t % (T.sweep + T.rest); if (!on || c > T.sweep) return { x: 9, y: on ? Math.sin(t * 1.7) * .5 : 0, lean: 0, dust: -1 }; const a = c / T.sweep * Math.PI * 6, v = Math.cos(a) * Math.min(1, c * 2, (T.sweep - c) * 2), s = (c / T.sweep * 6 + .5) % 1;
    return { x: 9 + Math.sin(a) * 9 * Math.min(1, (T.sweep - c) * 2), y: 0, lean: Math.round(v * 2), dust: s < .36 && c > .6 ? Math.floor(s / .12) : -1, side: Math.sin(a) > 0 ? 1 : -1 }; },
  candle: (t, on, i) => ({ y: on ? Math.sin(t * .8 + i * 1.9) * 1.6 : 0, f: on ? (Math.floor(t * 5) + i) % 3 : 0 }),
  /* over to the cup, tip, pour, back; the tea is there until somebody has drunk it */
  pot: (t, on) => { const c = t % T.round; if (!on) return { x: 1, tilt: 0, stream: false, full: true, steam: -1, y: 0 }; const go = part(c, 0, 1.1) - part(c, T.pour - 1.1, T.pour), tip = part(c, 1.1, 1.7) - part(c, T.pour - 1.8, T.pour - 1.2);
    return { x: 1 - go, y: go > .02 ? 0 : Math.sin(t * 1.3) * .8, tilt: Math.round(tip * 3), stream: tip > .95, full: c > 2.4 && c < T.cup, steam: c > 3 && c < T.cup - 4 ? Math.floor(t * 2) % 4 : -1 }; },
  /* three lines, left to right, then it stops to think what comes next */
  quill: (t, on) => { const c = t % (T.line * T.lines + T.think), n = Math.floor(c / T.line); if (!on || n >= T.lines) return { u: on ? .5 : .3, n: 1, up: on ? 1 : 0, slant: 0 }; const u = (c % T.line) / T.line; return { u: Math.min(1, u * 1.15), n, up: u > .87 ? 1 : 0, slant: Math.floor(t * 7) % 2 }; },
  globe: (t, on) => (on ? Math.floor(t * 3) % 6 : 0)
};
Q.HOUSE_MAGIC = { T, act };
if (!H || typeof document === 'undefined' || !document.createElement) return;

/* ---------- drawing, in room px ---------- */
const shots = new Map();
const shot = (g, K) => { let m = shots.get(g); if (!m) shots.set(g, m = {}); if (m[K]) return m[K]; const w = Math.max(1, Math.round(g.w * K / 3)), h = Math.max(1, Math.round(g.h * K / 3)), d = K === 3 ? g.d : H.enlarge(g.d, g.w, g.h, w, h), c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'), im = x.createImageData(w, h); d.forEach((v, i) => { if (!v) return; const n = parseInt(v.slice(1, 7), 16); im.data[i * 4] = n >> 16; im.data[i * 4 + 1] = n >> 8 & 255; im.data[i * 4 + 2] = n & 255; im.data[i * 4 + 3] = 255; }); x.putImageData(im, 0, 0); return (m[K] = c); };
const draw = (x, t, dark, on, list) => { const K = Math.max(1, Math.round(x.getTransform ? x.getTransform().a : 1)), HO = H.HOUSE, sn = v => Math.round(v * K) / K, put = (g, X, Y) => { const c = shot(g, K); x.drawImage(c, sn(X), sn(Y), c.width / K, c.height / K); }, at = (id, i = 0) => R.SLOTS[id].slots[i], is = id => list.includes(id);
  x.save(); x.imageSmoothingEnabled = false;
  if (is('magic_globe')) { const [X, Y] = at('magic_globe'), w = Q.townWeather ? Q.townWeather(S().town) : 'clear'; put(HO.globe(['rain', 'snow'].includes(w) ? w : w === 'mist' || w === 'fog' ? 'mist' : 'clear', act.globe(t, on), dark > .5), X, Y); }
  if (is('magic_quill')) { const [X, Y] = at('magic_quill'), q = act.quill(t, on); put(HO.quill(q.slant), X + q.u * 9.6, Y - .4 + q.n * .5 - q.up * .4); }
  if (is('magic_candles')) [[5, 2], [24, 4], [4, 3], [26, 1]].forEach(([a, b], i) => { const [X, Y] = at('magic_candles', i >> 1), c = act.candle(t, on, i), cx = X + a + 5, cy = Y + b + 5 + c.y; for (let k = 4; k >= 1; k--) { x.fillStyle = `rgba(255,190,100,${((.05 + .07 * dark) / k).toFixed(3)})`; x.beginPath(); x.ellipse(cx, cy, 13 * k / 4, 10 * k / 4, 0, 0, 6.283); x.fill(); } put(HO.candle(i, c.f), X + a, Y + b + c.y); });
  if (is('magic_teapot')) { const [X, Y] = at('magic_teapot'), p = act.pot(t, on); put(HO.stool(p.full ? 1 : 0), X, Y + 13); if (p.stream) { x.fillStyle = '#a57b54'; x.fillRect(sn(X + 6.6), sn(Y + 13), 1, 3); x.fillStyle = '#cda57a'; x.fillRect(sn(X + 6.6), sn(Y + 13), sn(.34), 3); }
    if (p.steam >= 0) { x.fillStyle = 'rgba(253,248,234,.5)'; for (let i = 0; i < 3; i++) x.fillRect(sn(X + 6 + [0, .7, 0, -.7][(p.steam + i) % 4]), sn(Y + 11.4 - i * 1.4), sn(.7), sn(1)); } put(HO.pot(p.tilt), X + 3.6 + p.x * 10, Y - 1 + p.y); }
  if (is('magic_broom')) { const [X, Y] = at('magic_broom'), b = act.broom(t, on); if (b.dust >= 0) put(HO.dust(b.dust), X + b.x + (b.side > 0 ? 27 : 1), Y + 36.6); put(HO.broom(b.lean), X + b.x, Y + b.y); }
  x.restore(); };
/* the hero walks in front of the desk and the window. Their layer drops under this one only when a beast is nearer the
   viewer (js/hearth_walk.js), and then their figure is cut out of what is drawn here, as it is out of the fire */
let off = null;
const over = (x, t, dark, on) => { const list = Q.houseMagic().map(m => m.id); if (!list.length) return; const im = document.querySelector('.home-scene .hearth img.hearth-hero[data-behind="1"]'), P0 = Q.hearthPlaceNow && Q.hearthPlaceNow();
  if (!im || !im.complete || !im.naturalWidth || !P0) return draw(x, t, dark, on, list); const cv = x.canvas; if (!off) off = document.createElement('canvas'); if (off.width !== cv.width || off.height !== cv.height) { off.width = cv.width; off.height = cv.height; }
  const y = off.getContext('2d'); y.setTransform(1, 0, 0, 1, 0, 0); y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, off.width, off.height); y.setTransform(x.getTransform()); draw(y, t, dark, on, list);
  const k = P0.k, w = parseFloat(im.style.width) / k, h = parseFloat(im.style.height) / k, rx = (parseFloat(im.style.left) - P0.left) / k, ry = (parseFloat(im.style.top) - P0.top) / k - Q.HEARTH_ROOM.oy; y.globalCompositeOperation = 'destination-out'; y.imageSmoothingEnabled = false; y.save(); if (/-1/.test(im.style.transform)) { y.translate(rx + w, ry); y.scale(-1, 1); y.drawImage(im, 0, 0, w, h); } else y.drawImage(im, rx, ry, w, h); y.restore();
  x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(off, 0, 0); x.restore(); };
const fx = Q.hearthPokeFx; if (fx) { const o0 = fx.over; fx.over = (x, t, dark, on) => { try { over(x, t, dark, on); } catch (e) { /* cosmetic */ } if (o0) o0(x, t, dark, on); }; }
})();
