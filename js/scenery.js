/* Idlewick scenery by hand (owner, 23 Dec 2026: "Everything currently hand-drawn"; docs/hand-art.md, Scenery). The place
   behind the work is one long painting, 2160 x 300, one art pixel to one design px like the hero: the middle 720 is the
   district the hero stands in, the 720 on either side show where the frame is wider. A painting has two halves:
     - the land (A.SCENERY.lands[town]): that town's sky, hills, the town itself in the distance, its ground and trees;
     - the place (A.SCENERY.places[place]): what stands about where this work is done, the same trade in every town, put
       up in that town's walls, roofs, wood and trees.
   Coordinates are the middle panel's: x -720 to 1440, y 0 to 300, the hero's feet on row 288 at about x 290, the work at
   x 360. Things js/work_scenes.js hangs a lamp on, runs a squirrel along or looks through (its LAMP, SKY, windows, life
   tables, in thirds of a pixel) stay where they are. Nothing here uses Math.random: a scene is drawn, not rolled. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H) return;
const { G, P, rim, pal } = H, W = 720, HT = 300, mix = A.mix;
class Scene extends G {
  constructor(town, o = {}, w = W * 3, h = HT, ox = W) { super(w, h); this.ox = ox; this.town = town; this.o = o; }
  px(x, y, c) { x = Math.round(x) + this.ox; y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  at(x, y) { x += this.ox; return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  /* a drawing set down with its bottom row on `foot`, its left edge on x; flip turns it round; far mixes it toward a colour */
  put(d, x, foot, o = {}) { const g = typeof d === 'function' ? d() : d, y0 = Math.round(foot) - g.h + 1; x = Math.round(x);
    for (let y = 0; y < g.h; y++) for (let i = 0; i < g.w; i++) { const c = g.d[y * g.w + i]; if (c) this.px(x + (o.flip ? g.w - 1 - i : i), y0 + y, o.far ? mix(c, o.far[0], o.far[1]) : c); } return this; }
  /* something drawn on a sheet of its own, outlined, and set down */
  thing(x, foot, w, h, draw, dark, o) { const g = new G(w, h); draw(g); if (dark) g.outline(dark); return this.put(g, x, foot, o); }
  /* a band between a wandering top edge (points) and a flat row */
  band(top, y1, c, on) { return this.poly([...top, [top[top.length - 1][0], y1], [top[0][0], y1]], c, on); }
  fill(y0, y1, c) { for (let y = y0; y < y1; y++) for (let x = 0; x < this.w; x++) this.d[y * this.w + x] = c; return this; }
}
/* a palette seen through n parts of air */
const air = (p, c, n) => { const o = {}; for (const k in p) o[k] = mix(p[k], c, n); return o; };
/* flat list to points: q(x, y, x, y, ..) */
const q = (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
/* a fixed, uneven spread: the n-th of a set of places that never repeats by eye */
const odd = (n, k = 1) => { const v = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };

const lands = {}, places = {}, trees = {}, rooms = {}, fights = {}, glass = {};
/* which painting a district is: the place, by the kind of work and the skill's key (js/skill_backdrops.js placeOf) */
const placeOf = (kind, key) => (A.districtPlace ? A.districtPlace(kind, key) : kind);
const done = new Map(), KEEP = 3;
const paint = (town, kind, key, o = {}) => { const place = o.place || (kind === 'farm' || kind === 'sail' ? kind : placeOf(kind, key)), land = lands[town], f = places[place]; if (!land || !f) return null;
  const id = [town, place, key, o.island || '', o.tier || '', o.yard ? 'yard' : ''].join('|'); if (done.has(id)) { const g = done.get(id); done.delete(id); done.set(id, g); return g; }
  const s = new Scene(town, o); s.key = key; s.kind = kind; f(s, land, trees[town] || {}); done.set(id, s); while (done.size > KEEP) done.delete(done.keys().next().value); return s; };
/* part of a painting on a canvas */
const rgb = new Map(), of = c => { let v = rgb.get(c); if (!v) { const n = parseInt(c.slice(1), 16); v = [n >> 16, n >> 8 & 255, n & 255]; rgb.set(c, v); } return v; };
const cut = (g, x0, w = W) => { const c = document.createElement('canvas'); c.width = w; c.height = g.h; const x = c.getContext('2d'), im = x.createImageData(w, g.h), d = im.data;
  for (let y = 0; y < g.h; y++) for (let i = 0; i < w; i++) { const v = g.d[y * g.w + x0 + i]; if (!v) continue; const p = (y * w + i) * 4, k = of(v); d[p] = k[0]; d[p + 1] = k[1]; d[p + 2] = k[2]; d[p + 3] = 255; }
  x.putImageData(im, 0, 0); return c; };

/* the evening on it: a little lower than daylight and toward the night ink, so the hero stays the brightest thing */
const EVE = { gam: 1.16, v: .9, tint: [34, 30, 52], tm: .1 }, lut = Array.from({ length: 256 }, (_, c) => 255 * Math.pow(c / 255, EVE.gam) * EVE.v * (1 - EVE.tm));
const evening = c => { const x = c.getContext('2d'), im = x.getImageData(0, 0, c.width, c.height), d = im.data; for (let i = 0; i < d.length; i += 4) for (let k = 0; k < 3; k++) d[i + k] = lut[d[i + k]] + EVE.tint[k] * EVE.tm; x.putImageData(im, 0, 0); return c; };

/* a fight's background: 960 x 540, shown at 2x, the fighters' feet on rows 480 to 500 (js/combat_scenes.js) */
const fight = key => { const f = fights[key]; if (!f) return null; const s = new Scene(key.split(':')[0], {}, 960, 540, 0); f(s, lands[s.town], trees[s.town] || {}); return s; };
A.SCENERY = { Scene, lands, places, trees, rooms, fights, glass, fight, air, q, odd, paint, cut, evening, W, HT };

/* the districts' own routes (js/towns.js, js/skill_backdrops.js, js/pixel_runtime.js) take the painting where there is one */
const d0 = A.districtFor, s0 = A.districtSide;
if (d0) A.districtFor = (town, kind, key, o = {}) => { if (!A.fineCanvas || !(A.scaleNow && A.scaleNow() === 3)) return d0(town, kind, key, o); const g = paint(town, kind, key, o); if (!g) return d0(town, kind, key, o); const c = cut(g, W); c.fineK = 3; c.handmade = true; return c; };
if (s0) A.districtSide = (town, kind, key, side, o = {}) => { const g = paint(town, kind, key, o); return g ? evening(cut(g, side < 0 ? 0 : W * 2)) : s0(town, kind, key, side, o); };
/* the painting's top row on a strip one pixel high, to carry on up a frame that is taller than the painting: anything
   narrower than a chimney is left out, so only sky, rock and ceilings go on */
A.sceneTop = (town, kind, key, o = {}) => { const g = paint(town, kind, key, o); if (!g) return null; const runs = [], c = document.createElement('canvas'); c.width = g.w; c.height = 1;
  for (let i = 0; i < g.w; i++) { const v = g.d[i], r = runs[runs.length - 1]; if (r && r[0] === v) r[2]++; else runs.push([v, i, 1]); } const wide = runs.filter(r => r[0] && r[2] >= 40); if (!wide.length) return null;
  const x = c.getContext('2d'); let k = 0; for (let i = 0; i < g.w; i++) { while (k < wide.length - 1 && i >= wide[k + 1][1]) k++; x.fillStyle = wide[k][0]; x.fillRect(i, 0, 1, 1); } return evening(c).toDataURL(); };
const dusk0 = A.dusk; if (dusk0) A.dusk = c => { const h = c && (c.handmade || (c.big && c.big.handmade)); return h ? evening(c.big || c) : dusk0(c); };
})();
