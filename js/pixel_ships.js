/* Idlewick: the ships on the slipway (owner, 20 Dec 2026: "make the sailing/ship building aspect more like the forge ...
   The ship build is large"). Each hull is drawn large on a slipway's cradle in the town painter's outlined material
   style (js/town_scene.js), one layer a buildable part, so the ship screen (js/shipyard.js) can show a part as a shadow
   until it is fitted and fill it in as it goes on:
     hull      the planked hull (and, when the ship has no separate deck part, its deck and masts)
     deck      the deck, its rails and the masts (a second kind of plank)
     oars      the skiff's two oars
     rigging   the skiff's short mast, its stays and the furled sail
     sails     the sails on their yards and the rigging lines
     fittings  the metal: hull bands, the anchor, a stern lantern and, on the big ships, the gun ports
   plus the cradle and the ground, always shown. Every layer shares one canvas size (A.shipSize), drawn at the detail of
   the scale it is shown at (A.townAt). Original pixel art drawn in code; nothing here is saved. */
(() => {
const A = window.DQ && window.DQ.pixelArt; if (!A || !A.townPx || !A.townAt) return;
const { Spr, fixed } = A.townPx;
/* length and mast height by tier: the skiff a rowing boat, the galleon two tall masts */
const DIM = { 1: { L: 58, mh: 24 }, 2: { L: 84, mh: 46 }, 3: { L: 100, mh: 54 }, 4: { L: 116, mh: 62 }, 5: { L: 132, mh: 70 } };
const geo = tier => { const d = DIM[tier] || DIM[1], L = d.L, dk = 4 + (tier >> 1), hh = 10 + 2 * tier, by = d.mh + 6;
  return { L, dk, hh, by, bx: 8, W: L + 16, H: by + dk + hh + 12, masts: tier === 1 ? [] : tier >= 4 ? [.34, .66] : [.5] }; };
A.shipSize = tier => { const g = geo(tier); return { w: g.W, h: g.H }; };

function paint(s, tier, col, layer, withDeck) {
  const g = geo(tier), { L, dk, hh, by, bx } = g, keel = by + dk + hh;
  const wood = s.mat(col), deckM = s.mat('#b08a5a'), seam = s.mat(fixed('#3a2616')), mast = s.mat('#5a3e26'), sail = s.mat('#ece4cc', { cool: '#3a4a7a' });
  const rope = s.mat(fixed('#8a6a3e')), iron = s.mat('#5e646c'), brass = s.mat('#c89a3c'), ground = s.mat('#4a4236'), trestle = s.mat('#7a5634'), red = s.mat('#b0402e');
  const stern = bx, bow = bx + L, mid = x => Math.round(bx + L * x);
  const deck = () => { s.poly([[stern, by], [bow - 8, by], [bow, by + dk / 2], [bow - 8, by + dk], [stern, by + dk]], deckM);
    for (let q = stern + 4; q < bow - 8; q += 5) s.line(q, by, q, by + dk, deckM, 1);
    s.line(stern + 1, by - 2, bow - 9, by - 2, wood, 3); for (let q = stern + 2; q < bow - 9; q += 7) s.line(q, by - 2, q, by, wood, 2); };
  const masts = () => g.masts.forEach((m, i) => { const x = mid(m), top = 2 + (i ? 4 : 0); s.rect(x, top, 2, by - top, mast, { flat: 2 }); s.line(x, top, x, by, mast, 3); });
  if (layer === 'cradle') {
    s.rect(0, g.H - 3, g.W, 3, ground, { flat: 2 }); s.line(0, g.H - 3, g.W - 1, g.H - 3, ground, 3);
    for (const x of [mid(.22), mid(.5), mid(.76)]) { s.poly([[x - 5, g.H - 3], [x - 1, keel - 1], [x + 1, keel - 1], [x + 5, g.H - 3]], trestle); s.line(x - 3, keel + 4, x + 3, keel + 4, trestle, 1); }
    s.edges(trestle); }
  if (layer === 'hull') {
    s.poly([[stern, by + dk], [bow - 8, by + dk], [bow, by + dk / 2], [bow - 3, keel], [stern + 5, keel]], wood); s.edges(wood);
    /* the strakes: one seam every three rows, staggered butts */
    for (let y = by + dk + 3, r = 0; y < keel - 1; y += 3, r++) { s.line(stern + 2, y, bow - 4 - Math.round((y - by - dk) * .25), y, seam, 1); for (let x = stern + 6 + (r % 2) * 6; x < bow - 10; x += 12) s.dot(x, y - 1, seam, 1); }
    s.line(stern + 4, keel, bow - 4, keel, seam, 1);
    if (!withDeck) { deck(); masts(); }
    s.grain(wood, tier * 7, .06); }
  if (layer === 'deck') { deck(); masts(); s.grain(deckM, tier * 11, .05); }
  if (layer === 'oars') { /* two oars resting in their locks, blades down past the hull */
    for (const [x0, x1] of [[mid(.3), mid(.18)], [mid(.62), mid(.5)]]) { s.line(x0, by - 3, x1, keel + 3, mast, 3); s.line(x0 + 1, by - 3, x1 + 1, keel + 3, mast, 2); s.poly([[x1 - 2, keel], [x1 + 3, keel], [x1 + 2, keel + 6], [x1 - 1, keel + 6]], mast); s.dot(x0, by, iron, 3); } }
  if (layer === 'rigging') { /* the skiff's short mast, two leather stays and the sail furled on its yard */
    const x = mid(.46), top = 4; s.rect(x, top, 2, by - top, mast, { flat: 2 }); s.line(x, top, stern + 3, by - 2, rope, 2); s.line(x + 1, top, bow - 6, by - 1, rope, 2);
    s.rect(x - 12, top + 5, 26, 2, mast, { flat: 2 }); s.ell(x + 1, top + 8, 11, 2.5, sail); for (let q = x - 8; q <= x + 10; q += 6) s.line(q, top + 6, q, top + 10, rope, 1); }
  if (layer === 'sails') g.masts.forEach((m, i) => { const x = mid(m), top = 2 + (i ? 4 : 0), sw = tier === 2 ? 30 : 22 + 2 * tier, sh = Math.round((by - top) * .74);
    s.rect(x - sw / 2 - 1, top + 3, sw + 4, 2, mast, { flat: 2 });
    s.poly([[x - sw / 2, top + 5], [x + sw / 2, top + 5], [x + sw / 2 + 3, top + sh], [x - sw / 2 + 3, top + sh]], sail); s.edges(sail);
    for (let q = top + 10; q < top + sh - 2; q += 6) s.line(x - sw / 2 + 1, q, x + sw / 2 + 1, q, sail, 1);
    if (tier === 2) s.rect(x - sw / 2 + 2, top + 13, sw, 3, red, { flat: 2 }); if (tier === 5 && i) s.rect(x + 2, top - 2, 9, 3, red, { flat: 3 });
    s.line(x + 1, top, i === g.masts.length - 1 ? bow - 2 : mid(g.masts[i + 1]), i === g.masts.length - 1 ? by + 1 : top + 4, rope, 2); if (!i) s.line(x, top, stern + 2, by - 2, rope, 2); });
  if (layer === 'fittings') {
    for (const x of [mid(.2), mid(.45), mid(.7)]) s.line(x, by + dk, x - 1, keel - 1, iron, 3);
    s.line(bow - 4, by + dk + 1, bow - 2, by + dk + 8, iron, 2); s.ell(bow - 2, by + dk + 10, 2.2, 2.2, iron); s.line(bow - 4, by + dk + 12, bow, by + dk + 12, iron, 2);
    s.rect(stern + 1, by - 8, 2, 6, iron, { flat: 2 }); s.ell(stern + 2, by - 9, 2, 2, brass);
    if (tier >= 4) for (let x = stern + 12; x < bow - 14; x += 10) s.rect(x, by + dk + 3, 3, 2, s.mat(fixed('#1e1c22')), { flat: 2 });
    g.masts.forEach(m => s.rect(mid(m) - 1, 2, 4, 2, brass, { flat: 3 })); }
  s.outline(); return s;
}
const cache = new Map();
/* one layer's canvas at k times the detail (logical size A.shipSize(tier)); withDeck: the ship has a separate deck part */
A.shipLayer = (tier, col, layer, withDeck, k = 1) => { const key = [tier, col, layer, withDeck ? 1 : 0, k].join(':');
  if (!cache.has(key)) { const g = geo(tier); cache.set(key, A.townAt(k, () => paint(new Spr(g.W, g.H), tier, col, layer, withDeck).canvas())); }
  return cache.get(key); };
})();
