/* Idlewick pixel art: the hand-drawn kit (owner, 23 Dec 2026, hero style A, then "Do it for every single asset in the
   game - creatures, heroes, icons, farm assets. Absolutely everything"). A drawing is flat clusters of hand-chosen colour
   placed on its own grid (64 x 64, the hero 72 x 96, an icon 32 x 32): three to five tones a material, planes that follow
   the form, a coloured outline, an uneven silhouette, one thing about it that is its own. No computed light, checkers,
   gloss, glints or sparkles. docs/hand-art.md is the guide; the villagers (js/pixel_faces.js) and the hero are the model.

   One drawing serves every size: it is painted once on its grid and enlarged by any scale k with one corner rule (a
   corner of a pixel takes the colour of its two equal neighbours), so a slant stays a slant and one art pixel is one
   design px at 1x, 5x or a boss's exact fraction. The result is an ordinary sprite ({ w, h, big, px, render }) marked
   .hand, which the finishing pass (js/pixel_finish.js) leaves alone.

   A.HANDMADE:
     G(w = 64, h = 64)              the canvas: px, at, poly(points, colour, only), ell, line, dots, outline(rim(..))
     rim([[palette, dark], ..], other)   the outline colour by the material it touches
     spr(draw, w, h, lw, lh)        a sprite maker: draw() returns a G of w x h, shown at the logical size lw x lh
     own(id, front, side, o)        a creature's two views (A.VIEWS, 32 x 32 logical; A.BIG_VIEWS, 64 x 64, where it has them)
     item(id, draw), node(key, draw)     an item's 64 x 64 (A.ITEM_BIG), a gathering subject's (A.NODE_BIG)
     icon(id, draw)                 an interface icon's 32 x 32 (A.ICONS2)
     emblem(id, draw)               a skill's emblem, 64 x 64 (A.EMBLEM2)
     pic(key, draw)                 anything else, 64 x 64: 'decor:teapot', 'furn:bed', 'plant:potato:3', 'egg:wild', 'empty:quests'
     loc(x, y, deg)                 a frame of its own: loc(..)([[u, v], ..]) places points along and across an axis
     P                              the shared palettes, light to dark: h l m d, and x the outline
     drawn                          every id drawn by hand, by family (tests/hand-art.cjs) */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.Spr) return;
/* the loops below run for every pixel of every picture, so they write straight into the drawing (23 Dec 2026: the farm's
   first opening froze for a second in them); a drawing that swaps px or at for its own keeps going through those */
const onlyOf = on => (!on || Array.isArray(on) ? on : Object.values(on));
class G {
  constructor(w = 64, h = 64) { this.w = w; this.h = h; this.midX = 0; /* where x 0 is drawn: a scene's middle (js/scenery.js) */ this.d = new Array(w * h).fill(null); this.keep = []; }
  px(x, y, c) { x = Math.round(x) + this.midX; y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  at(x, y) { x += this.midX; return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  plain() { return this.px === G.prototype.px && this.at === G.prototype.at; }
  /* only: paint only over these colours (an array, or a palette) */
  ok(x, y, on) { if (!on) return true; const c = this.at(x, y); return c != null && (Array.isArray(on) ? on.includes(c) : has(on, c)); }
  /* the pixels from x0 to x1 on row y, whole numbers both */
  run(x0, x1, y, c, on) { if (!this.plain()) { for (let x = x0; x <= x1; x++) if (this.ok(x, y, on)) this.px(x, y, c); return; }
    if (y < 0 || y >= this.h) return; const d = this.d, r = y * this.w, a = r + Math.max(0, x0 + this.midX), b = r + Math.min(this.w - 1, x1 + this.midX); if (!on) { for (let i = a; i <= b; i++) d[i] = c; return; } for (let i = a; i <= b; i++) { const v = d[i]; if (v != null && on.includes(v)) d[i] = c; } }
  poly(p, c, on) { const n = p.length; let y0 = 1e9, y1 = -1e9; for (let i = 0; i < n; i++) { const y = p[i][1]; if (y < y0) y0 = y; if (y > y1) y1 = y; } on = onlyOf(on); const xs = [];
    const own = !this.plain(); for (let y = own ? Math.floor(y0) : Math.max(0, Math.floor(y0)), e = own ? Math.ceil(y1) : Math.min(this.h - 1, Math.ceil(y1)); y <= e; y++) { const cy = y + .5; xs.length = 0; for (let i = 0, j = n - 1; i < n; j = i++) { const A = p[j], B = p[i], ay = A[1], by = B[1]; if ((ay <= cy) !== (by <= cy)) xs.push(A[0] + (cy - ay) / (by - ay) * (B[0] - A[0])); }
      if (xs.length === 2) { if (xs[0] > xs[1]) { const t = xs[0]; xs[0] = xs[1]; xs[1] = t; } } else xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) this.run(Math.ceil(xs[i] - .5), Math.ceil(xs[i + 1] - .5) - 1, y, c, on); } return this; }
  ell(cx, cy, rx, ry, c, on) { on = onlyOf(on); for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x + .5 - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2 <= 1 && this.ok(x, y, on)) this.px(x, y, c); return this; }
  line(pts, c, on) { on = onlyOf(on); for (let i = 0; i + 1 < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], n = Math.max(1, Math.round(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let k = 0; k <= n; k++) { const x = Math.round(ax + (bx - ax) * k / n), y = Math.round(ay + (by - ay) * k / n); if (this.ok(x, y, on)) this.px(x, y, c); } } return this; }
  dots(list, c, on) { on = onlyOf(on); for (const [x, y] of list) if (this.ok(Math.round(x), Math.round(y), on)) this.px(x, y, c); return this; }
  /* another drawing (or part of one) laid over this one */
  lay(g, ox = 0, oy = 0) { for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) { const c = g.d[y * g.w + x]; if (c) this.px(x + ox, y + oy, c); } return this; }
  /* every colour through a map or a function (a dyed copy of a palette's own tones) */
  swap(f) { const m = typeof f === 'function' ? f : c => (f[c] !== undefined ? f[c] : c); for (let i = 0; i < this.d.length; i++) if (this.d[i]) this.d[i] = m(this.d[i]); return this; }
  clear(x0, y0, x1, y1) { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = null; return this; }
  shift(dx, dy) { const d = this.d; this.d = new Array(d.length).fill(null); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const c = d[y * this.w + x]; if (c) this.px(x + dx, y + dy, c); } return this; }
  /* every empty pixel touching a filled one takes the dark of what it touches: below, right, above, left */
  outline(dark) { if (!this.plain()) { const add = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.at(x, y)) for (const [i, j] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) { const c = this.at(x + i, y + j); if (c) { add.push([x, y, typeof dark === 'function' ? dark(c) : dark]); break; } } for (const [x, y, c] of add) if (c) this.px(x, y, c); return this; }
    const add = [], d = this.d, w = this.w, h = this.h, f = typeof dark === 'function', known = new Map(); /* a colour's dark is worked out once */
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { if (d[i]) continue; const c = (y + 1 < h && d[i + w]) || (x + 1 < w && d[i + 1]) || (y > 0 && d[i - w]) || (x > 0 && d[i - 1]); if (!c) continue;
      let k = dark; if (f) { k = known.get(c); if (k === undefined) { k = dark(c); known.set(c, k); } } if (k) add.push(i, k); }
    for (let i = 0; i < add.length; i += 2) d[add[i]] = add[i + 1]; return this; }
}
const has = (p, c) => { for (const k in p) if (p[k] === c) return true; return false; };
const rim = (list, other = '#2b1a14') => c => { for (const [p, x] of list) if (has(p, c)) return x || p.x; return other; };

/* ---------- one drawing at any scale ---------- */
/* W x H fine pixels out of a w x h drawing: each fine pixel looks up its art pixel and where it sits in it; in a corner
   (within half a pixel of it, counted along the diagonal) between two neighbours of one colour that differs from the
   other two, it takes theirs */
const enlarge = (d, w, h, W, H) => {
  if (W === w && H === h) return d; const out = new Array(W * H).fill(null), kx = W / w, ky = H / h, at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : d[y * w + x]);
  if (kx < 1 || ky < 1) { /* smaller than drawn: the commonest colour of each block, its outline kept */
    for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) { const n = new Map(); let best = null, most = 0, all = 0, solid = 0;
      for (let y = Math.floor(Y / ky); y < Math.min(h, Math.ceil((Y + 1) / ky)); y++) for (let x = Math.floor(X / kx); x < Math.min(w, Math.ceil((X + 1) / kx)); x++) { all++; const c = at(x, y); if (!c) continue; solid++; const v = (n.get(c) || 0) + 1; n.set(c, v); if (v > most) { most = v; best = c; } }
      if (solid * 2 >= all) out[Y * W + X] = best; } return out; }
  const cols = new Array(W), us = new Array(W); for (let X = 0; X < W; X++) { const s = (X + .5) / kx; cols[X] = Math.min(w - 1, Math.floor(s)); us[X] = s - cols[X]; }
  for (let Y = 0; Y < H; Y++) { const t = (Y + .5) / ky, y = Math.min(h - 1, Math.floor(t)), v = t - y; let lx = -1, c, U, D, L, R, tl, tr, bl, br;
    for (let X = 0; X < W; X++) { const x = cols[X], u = us[X];
      if (x !== lx) { lx = x; c = at(x, y); U = at(x, y - 1); D = at(x, y + 1); L = at(x - 1, y); R = at(x + 1, y); tl = U === L && U !== R && L !== D && U !== c; tr = U === R && U !== L && R !== D && U !== c; bl = D === L && D !== R && L !== U && D !== c; br = D === R && D !== L && R !== U && D !== c; }
      out[Y * W + X] = tl && u + v < .5 ? U : tr && 1 - u + v < .5 ? U : bl && u + 1 - v < .5 ? D : br && 2 - u - v < .5 ? D : c; } }
  return out; };
const ramps = new Map(), rampOf = c => { let r = ramps.get(c); if (!r) { r = { out: c, lo: c, base: c, hi: c, gl: c }; ramps.set(c, r); } return r; };
/* a finished G as a sprite at its logical size, at the detail in force (A.atScale, A.fineUrl) */
const sprOf = (g, lw = g.w, lh = g.h) => { const k = A.detailNow ? A.detailNow() : 1, edge = A.fineEdge || ((x, q) => x * q), W = Math.max(1, edge(lw, k)), H = Math.max(1, edge(lh, k)), cols = enlarge(g.d, g.w, g.h, W, H);
  const px = new Array(W * H).fill(null); for (let i = 0; i < px.length; i++) if (cols[i]) px[i] = { r: rampOf(cols[i]), fix: cols[i] };
  const at = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? px[y * W + x] : null), render = () => px.map(p => (p ? p.fix : null));
  const b = { w: W, h: H, px, at, render, hand: true }; return W === lw && H === lh ? b : { w: lw, h: lh, big: b, px, at: (x, y) => at(edge(x, k), edge(y, k)), render, hand: true, fine: k, K: k }; };
const spr = (draw, w = 64, h = 64, lw = w, lh = h) => { let g = null; const f = () => { if (!g) g = draw(); return sprOf(g, lw, lh); }; f.hand = f.handmade = true; f.fin = true; f.polish = true; f.G = () => g || (g = draw()); return f; };

/* ---------- the shared palettes ---------- */
/* h the lit edge (used sparingly), l lit plane, m body, d shade, x outline. Colours are mixed by hand: lights lean warm,
   darks lean to red-brown or ink blue, nothing pure, nothing fully saturated. A drawing may add one accent of its own */
const pal = (h, l, m, d, x) => ({ h, l, m, d, x });
const P = {
  /* the metals, in the order they are met */
  copper: pal('#eab58c', '#cf8558', '#a85f3f', '#74402f', '#3f2220'), bronze: pal('#e6c08a', '#c4935a', '#99693f', '#69452e', '#3a251e'), iron: pal('#cfd0cb', '#a3a6a6', '#7c8085', '#565a63', '#2f323b'), steel: pal('#eef1ec', '#c6cfd0', '#98a4aa', '#69757f', '#39424c'),
  silver: pal('#f6f3ea', '#d8d8d2', '#abafb3', '#7b808a', '#43475a'), mithril: pal('#c3cdf0', '#8f9fdb', '#6474b8', '#454f8a', '#272b52'), adamant: pal('#b9dcae', '#7fb283', '#568760', '#3a6049', '#1f352f'), runite: pal('#b4e2e2', '#6fb8c0', '#458a9a', '#305f73', '#1b3444'),
  astral: pal('#ead7f3', '#c3a0dc', '#9571b5', '#674c87', '#372950'), voidsteel: pal('#a79bc4', '#6d5f8f', '#4a3f69', '#312a4b', '#191628'), starmetal: pal('#fff6d6', '#efd9a0', '#c5a878', '#8d7665', '#453a48'), gold: pal('#f7dd92', '#e3b04a', '#b87f33', '#7e5128', '#442a1c'), old: pal('#ab9f7c', '#857a5f', '#635a49', '#443d37', '#27231f'),
  /* the woods */
  wood: pal('#c9a274', '#a5794d', '#7d5638', '#573a2a', '#301f1a'), oak: pal('#d6b27c', '#b58a52', '#8c643a', '#61432a', '#34231a'), willow: pal('#ccd6a0', '#a3b270', '#7b8a50', '#56633c', '#2d3625'), maple: pal('#e6a878', '#c4754a', '#974f36', '#683429', '#381d1b'),
  yew: pal('#a8c79a', '#7a9f70', '#587a55', '#3d583f', '#213026'), magic: pal('#c6bdf0', '#9688cf', '#6c60a3', '#4a4175', '#282343'), elder: pal('#e6efcc', '#c3d3a0', '#98aa7b', '#6b7b5b', '#384134'), dark: pal('#94796a', '#6d5449', '#4e3b36', '#362828', '#1e1719'),
  /* made things */
  leather: pal('#c79a6b', '#a5774a', '#7d5433', '#573823', '#332015'), hide: pal('#cdb393', '#a98c6c', '#82694f', '#5b4839', '#332821'), linen: pal('#f6eeda', '#e2d5b8', '#bfae8e', '#8f7f67', '#52463b'), wool: pal('#f3ecdf', '#ddd2c2', '#b9ab9e', '#8a7d78', '#4c4447'), rope: pal('#ecd8a4', '#cbb27a', '#a18655', '#735c3d', '#403225'), paper: pal('#fbf3dc', '#ead9b2', '#c9b184', '#97805d', '#54443a'),
  red: pal('#e59478', '#cf6a50', '#a8443a', '#762c30', '#451820'), orange: pal('#f3bd7c', '#de8b46', '#b2602f', '#7c4027', '#44231c'), yellow: pal('#f8e39a', '#e6be55', '#bd8d38', '#85602c', '#4a341f'), green: pal('#b5bf62', '#8ca24c', '#66823f', '#466236', '#263a26'), teal: pal('#a0d0bd', '#62a393', '#417a72', '#2e5757', '#1a3135'),
  blue: pal('#a3bfd6', '#668fb5', '#456a91', '#314b6c', '#1c2a42'), purple: pal('#c9aac9', '#9a739f', '#714f7b', '#4e3659', '#2a1d35'), pink: pal('#f3c4bb', '#dd938f', '#b3656c', '#7e444f', '#46262f'), white: pal('#fdf8ea', '#efe3cb', '#d5c1a0', '#a98f74', '#5f4a3d'), black: pal('#7a7480', '#56515e', '#3c3845', '#28252f', '#15131a'),
  /* flesh and fur */
  skin: pal('#f9dcb8', '#edbe93', '#d1946b', '#a0674c', '#552f28'), fur: pal('#d6d1c4', '#aeaaa2', '#85838a', '#5b5b69', '#2e2d3a'), brown: pal('#cda57a', '#a57b54', '#7c573b', '#553a2b', '#2f201b'), fox: pal('#f0b479', '#d98647', '#ac5d31', '#763d27', '#40211b'), sand: pal('#f0dcb0', '#d8ba86', '#b0905f', '#7d6444', '#45362a'), goblin: pal('#c3cf7c', '#9db35a', '#768f43', '#526b37', '#2c3a22'), bone: pal('#fbf3dd', '#e6d9ba', '#c0af8f', '#8d7d67', '#4c4139'), meat: pal('#e9a690', '#cd6d5d', '#a04645', '#702f36', '#3f1b22'),
  /* earth, water, fire and what shines */
  stone: pal('#c9c3b6', '#a39d93', '#7c7771', '#575452', '#302e31'), slate: pal('#aab3bb', '#7f8a95', '#5e6873', '#434a55', '#252933'), soil: pal('#a98360', '#7f5c42', '#5d4231', '#412e26', '#241917'), water: pal('#d5ebe8', '#8fc0cc', '#5b91aa', '#3f6a85', '#24405a'), ice: pal('#f4fbf8', '#cfe5e8', '#9fc0cf', '#6f8fa8', '#3c5068'), fire: pal('#fdf0b0', '#f6c150', '#e07d31', '#a94427', '#5a211c'), lava: pal('#ffd873', '#f08d3b', '#c14c2a', '#7b2a25', '#38171b'), glass: pal('#f2faf4', '#c4dcd8', '#92b2b3', '#648488', '#364c52'),
  sapphire: pal('#b9d2f0', '#6c9ad6', '#416bad', '#2b477c', '#182745'), emerald: pal('#bfe6b6', '#69b67c', '#3d8658', '#295e45', '#153529'), ruby: pal('#f5b0a2', '#d9595a', '#a43143', '#6f2036', '#3b1120'), diamond: pal('#ffffff', '#dcebef', '#aec7d3', '#7f98ac', '#48586f'), void: pal('#b39ad8', '#7a5fae', '#523d80', '#352857', '#1a142d')
};
/* points given along (u) and across (v) an axis that starts at x, y and points deg degrees clockwise from right */
const loc = (x, y, deg) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return p => p.map(([u, v]) => [x + u * c - v * s, y + u * s + v * c]); };

/* ---------- registers ---------- */
const drawn = { creature: new Set(), item: new Set(), node: new Set(), icon: new Set(), emblem: new Set() }, made = { item: {}, node: {}, icon: {}, emblem: {}, pic: {} };
/* the big ones that are not bosses: they stand on the fight stage and in the guide at their full 64 x 64 */
const LARGE = new Set(['troll', 'golem', 'yeti', 'magma_golem', 'cloud_giant', 'elephant_seal', 'polar_bear', 'kraken_calf', 'eclipse_roc']);
const own = (id, front, side, o = {}) => { const V = A.VIEWS, B = A.BIG_VIEWS = A.BIG_VIEWS || { front: {}, side: {} }; if (!V) return;
  for (const [v, d] of [['front', front], ['side', side]]) if (d) { const f = spr(d, 64, 64, 32, 32), g = spr(f.G, 64, 64, 64, 64); if (o.flies) f.flies = g.flies = true; V[v][id] = f; if (o.big || LARGE.has(id) || B[v][id]) B[v][id] = g; }
  if (A.BIG && A.BIG[id] && front) A.BIG[id] = spr(front, 64, 64, 64, 64); drawn.creature.add(id); };
const item = (id, draw) => { const f = made.item[id] = spr(draw); if (A.ITEM_BIG) A.ITEM_BIG[id] = f; drawn.item.add(id); };
const node = (key, draw) => { const f = made.node[key] = spr(draw); if (A.NODE_BIG) A.NODE_BIG[key] = f; drawn.node.add(key); };
const icon = (id, draw) => { const f = made.icon[id] = spr(draw, 32, 32, 16, 16); if (A.ICONS2) A.ICONS2[id] = f; drawn.icon.add(id); };
/* anything else (decor, fittings, plots, eggs...), 64 x 64, under a key such as 'decor:teapot'; js/hand_route.js puts each kind in its place */
const pic = (key, draw) => { made.pic[key] = draw; };
/* a skill's emblem: 64 x 64, shown at a logical 32 */
const emblem = (id, draw) => { const f = made.emblem[id] = spr(draw, 64, 64, 32, 32); if (A.EMBLEM2) A.EMBLEM2[id] = f; drawn.emblem.add(id); };
A.HANDMADE = { G, has, rim, spr, sprOf, enlarge, own, item, node, icon, emblem, pic, loc, pal, P, drawn, made };
})();
