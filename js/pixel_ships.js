/* Idlewick: the ships on the slipway (owner, 20 Dec 2026: "make the sailing/ship building aspect more like the forge ...
   The ship build is large"). Each hull is drawn by hand, large, on a slipway's cradle (js/hand_ships.js,
   A.HANDMADE.SHIPS), one layer a buildable part, so the ship screen (js/shipyard.js) can show a part as a shadow
   until it is fitted and fill it in as it goes on:
     hull      the planked hull (and, when the ship has no separate deck part, its deck and masts)
     deck      the deck, its rails and the masts (a second kind of plank)
     oars      the skiff's two oars
     rigging   the skiff's short mast, its stays and the furled sail
     sails     the sails on their yards and the rigging lines
     fittings  the metal: hull bands, the anchor, a stern lantern and, on the big ships, the gun ports
   plus the cradle and the ground, always shown. Every layer shares one canvas size (A.shipSize), one art pixel to one
   canvas pixel; the page shows it at a whole number of times that. Nothing here is saved. */
(() => {
const A = window.DQ && window.DQ.pixelArt; if (!A) return;
const fleet = () => A.HANDMADE && A.HANDMADE.SHIPS, cache = new Map();
A.shipSize = () => { const F = fleet(); return F ? { w: F.w, h: F.h } : { w: 380, h: 220 }; };
/* one layer's canvas (the size of A.shipSize); withDeck: the ship has a separate deck part. A part with no drawing is an
   empty canvas, never an error */
A.shipLayer = (tier, col, layer, withDeck) => { const key = [tier, layer, withDeck ? 1 : 0].join(':');
  if (!cache.has(key)) { const F = fleet(), g = F && F.layer(tier, layer, withDeck), z = A.shipSize(), cv = document.createElement('canvas'); cv.width = z.w; cv.height = z.h;
    if (g) { const x = cv.getContext('2d'), im = x.createImageData(z.w, z.h), d = im.data; for (let i = 0; i < g.d.length; i++) { const c = g.d[i]; if (!c) continue; const n = parseInt(c.slice(1), 16), o = i * 4; d[o] = n >> 16; d[o + 1] = n >> 8 & 255; d[o + 2] = n & 255; d[o + 3] = 255; } x.putImageData(im, 0, 0); }
    if (!F) return cv; cache.set(key, cv); }
  return cache.get(key); };
})();
