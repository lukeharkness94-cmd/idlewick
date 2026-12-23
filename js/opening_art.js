/* Idlewick: the opening's own pictures on their canvases (played by js/intro.js). They are drawn by hand in
   js/hand_opening.js (A.HANDMADE.OPENING; owner, 23 Dec 2026: "Everything currently hand-drawn") and only laid out here:
   - the noon bell in its belfry, close up and side-on (64 x 64, four art pixels to one of these), swinging through five
     drawn angles, and the same belfry with only the rope left; the pigeon that lives on it;
   - the belfry seen from above at town scale (32 x 32), built from the town's own bell-frame site piece, with the bell
     nudged a pixel either way as it swings, or the rope alone;
   - the walk home: sky, far hills, the next field and the lane itself, four strips that go round for ever at the hero's
     own pixel, in the season; the signpost for Withy Green; the green at the end of it with the broken well, and Peg;
   - the attic lodging; Peg's envelope and the two halves of its seal.
   Outdoor scenery passes through the one evening grade (A.SCENERY.evening); the hero, the bell and the envelope do not.
   A picture that is missing comes back null, and js/intro.js goes on without it. */
(() => {
const Q = window.DQ, A = Q.pixelArt; if (!A) return;
const cache = new Map(), memo = (k, make) => { if (!cache.has(k)) cache.set(k, make()); return cache.get(k); };
const FK = k => (A.fineK ? A.fineK(k) : Math.max(1, Math.round(k || 1)));
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const O = () => (A.HANDMADE && A.HANDMADE.OPENING) || {};
/* a drawing (rows y0 to y1 of it) on a canvas of w x h */
const onto = (g, w = g.w, h = g.h) => { const cols = A.HANDMADE.enlarge(g.d, g.w, g.h, w, h), c = canvas(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), px = new Uint32Array(im.data.buffer), rgb = new Map();
  for (let i = 0; i < cols.length; i++) { const v = cols[i]; if (!v) continue; let n = rgb.get(v); if (n === undefined) { const q = parseInt(v.slice(1), 16); n = (255 << 24 | (q & 255) << 16 | (q >> 8 & 255) << 8 | q >> 16) >>> 0; rgb.set(v, n); } px[i] = n; }
  x.putImageData(im, 0, 0); return c; };
const lit = c => (A.SCENERY && A.SCENERY.evening ? A.SCENERY.evening(c) : c);
const at = (key, k, lw, lh, draw) => { const K = FK(k); return memo(key + '@' + K, () => { const g = draw(); if (!g) return null; const c = onto(g, lw * K, lh * K); c.fineK = K; c.lw = lw; c.lh = lh; c.handmade = true; return c; }); };

/* the bell close up: the state, which of the five angles, the sky behind it, and the scale it is shown at */
A.OPENING_BELL_ANGLES = [-26, -13, 0, 13, 26];
A.openingBelfry = (state = 'bell', i = 2, sky = 'noon', k = 1) => { const n = Math.max(0, Math.min(4, Math.round(i))); return at(`belfry:${state}:${n}:${sky}`, k, 64, 64, () => O().belfry && O().belfry(state, n, sky)); };
A.openingPigeon = (frame = 'sit', k = 1) => at('pigeon:' + frame, k, 11, 9, () => O().pigeon && O().pigeon(frame));

/* the belfry from above: the town's own piece, the bell on it nudged a pixel, or the rope hanging where it was */
A.openingBelfryTop = (state = 'bell', nudge = 0, k = 1) => { const K = FK(k); return memo(`belfrytop:${state}:${nudge}@${K}`, () => (A.townAt || ((_, f) => f()))(K, () => {
  const c = canvas(32 * K, 32 * K), x = c.getContext('2d'), piece = A.stagePiece ? A.stagePiece('bell', 4) : null; x.imageSmoothingEnabled = false; if (!piece) return c;
  const src = piece.canvas(), q = src.width / 32, bell = canvas(14 * q, 13 * q); bell.getContext('2d').drawImage(src, 9 * q, 9 * q, 14 * q, 13 * q, 0, 0, 14 * q, 13 * q);
  x.drawImage(src, 0, 0, 32 * K, 32 * K); x.clearRect(9 * K, 9 * K, 14 * K, 13 * K);
  if (state === 'bell') x.drawImage(bell, (9 + nudge) * K, 9 * K, 14 * K, 13 * K);
  else { const f = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(Math.round(a * K), Math.round(b * K), Math.max(1, Math.round(w * K)), Math.max(1, Math.round(h * K))); };
    for (let y = 9; y < 20; y += 1 / K) { const dx = nudge * (y - 9) / 11; f('#3a2a1c', 15 + dx, y, 3, 1 / K); f('#cbb488', 15 + 1 / K + dx, y, 2, 1 / K); f('#8f7650', 17 - 1 / K + dx, y, 1, 1 / K); } f('#3a2a1c', 14 + nudge, 20, 5, 1); f('#cbb488', 14 + 1 / K + nudge, 20, 3, .6); }
  return c; })); };

/* the walk home: w x h of these are three art pixels each, the hero's feet on row `ground`. Each layer is a seamless
   strip of its own length (lw), cut to the rows it uses (top) */
A.OPENING_ROAD = { w: 320, h: 640 / 3, ground: 580 / 3, art: 3, height: 640, foot: 580 };
const roads = new Map(), roadOf = season => { let r = roads.get(season); if (!r) roads.set(season, r = { steps: O().roadSteps ? O().roadSteps(season) : null, out: {}, done: false }); return r; };
/* the next strip of it: js/intro.js calls this between frames while the first beats play. True while there is more */
A.openingRoadStep = (season = 'autumn') => { const r = roadOf(season); if (r.done) return false; const n = r.steps ? r.steps.next() : { done: true }; if (n.done) { r.done = true; return false; }
  const [name, g] = n.value; let top = 0; const n0 = g.d.findIndex(Boolean); if (n0 > 0) top = Math.floor(n0 / g.w); const c = lit(onto({ d: top ? g.d.slice(top * g.w) : g.d, w: g.w, h: g.h - top })); c.top = top; c.fineK = 3; c.lw = g.w / 3; c.lh = (g.h - top) / 3; c.handmade = true; r.out[name] = c; return true; };
A.openingRoad = (town = 'willowbrook', season = 'autumn') => { while (A.openingRoadStep(season)); const { out } = roadOf(season); return out.near ? out : null; };
A.openingSignpost = (k = 1) => at('sign', k, 36, 46, () => O().sign && O().sign());
/* where the board's name goes, in the signpost's own pixels: x, y, w, h */
A.OPENING_SIGN_BOARD = [1, 8, 29, 11];
/* the green at the end of it, 1600 x 920 over the road's own sky, far and mid, and Peg, 72 x 96, at one art pixel each */
A.openingWell = (season = 'autumn') => memo('well:' + season, () => { const g = O().well && O().well(season); return g ? lit(onto(g)) : null; });
A.openingPeg = (pose = 'mug') => memo('peg:' + pose, () => { const g = O().peg && O().peg(pose); return g ? onto(g) : null; });

/* the lodging, one art pixel to each of its own, and where things are in it (js/intro.js roomShot) */
A.openingRoom = () => memo('room', () => { const g = O().room && O().room(); return g ? { canvas: onto(g), at: O().ROOM } : null; });

/* Peg's letter: 18 x 12 on the boards, 48 x 32 in the hand (48 x 46 with its flap up); the seal's halves 7 x 12 */
A.openingEnvelope = (size = 'small', open = false, k = 1) => at(`envelope:${size}:${open}`, k, size === 'small' ? 18 : 48, size === 'small' ? 12 : open ? 46 : 32, () => O().envelope && O().envelope(size, open));
A.openingSealHalf = (side = 'l', k = 1) => at('seal:' + side, k, 7, 12, () => O().seal && O().seal(side));
})();
