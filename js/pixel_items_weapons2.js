/* Idlewick pixel art: the newer weapon kinds at 16 x 16 (owner, 5 Dec 2026; js/weapon_kinds.js), in the same chunky
   outlined style and materials as js/pixel_items_weapons.js (`A.weaponKit16`): throwing knives, a set of two or three
   slim blades on the diagonal with a ring to throw from; crossbows, a stock on the diagonal with the prod across its nose
   in the metal of the recipe's bar, the string spanned and a bolt laid on; wands, a short rod with a wrapped grip, a
   ferrule and each wood's own tip. Each metal or wood keeps its colour and adds its own small detail, so no two items
   share a drawing (tests/art-pixel.cjs). Wraps the item dispatcher like the file before it and adds to `A.weaponArt`.
   Loaded right after pixel_items_weapons.js. */
(() => {
const DQ = window.DQ, D = DQ.data, A = DQ.pixelArt; if (!A || !A.itemSprite || !A.weaponKit16 || !D.WEAPON_KINDS) return;
const { Spr, ramp } = A;
const { T, glint, shade, gem1, star, ball, orb, M, GOLD, BRASS, DARK, BRONZE_D, LEATHER, LEATHER_D, WRAP, CLOTH_V, CORD, WOODS, VOID_G, STAR_G, ORB, STRING, rp, metal } = A.weaponKit16;
const ADM_D = metal('#2f7a4a'), VOID_D = metal('#2a1a3a'), VOID_P = rp('#5a3f8a'), WHITE_C = rp('#f4f0ff'), BLUE = rp('#4a6ad0'), RUNE_G = rp('#24384a'), RUNE_W = rp('#3a8a9a');

/* ---------- throwing knives: tips at (9,1), (12,3), (15,5), each blade len rows down-left, then the grip and the ring ---------- */
function knife(s, tx, ty, o) { const len = o.len || 5, r = o.r;
  for (let j = 0; j < len; j++) { const x = tx - j, y = ty + j; T(s, x, y, r, j === 0 ? 4 : 4); if (j > 0) T(s, x + 1, y, r, j === len - 1 ? 1 : 2);
    if (o.shape === 'leaf' && j === 2) T(s, x - 1, y, r, 3);
    if (o.shape === 'kite' && j === len - 2) T(s, x + 2, y, r, 1); }
  if (o.mark) s.fix(tx - 2, ty + 2, o.mark);
  const hx = tx - len, hy = ty + len;
  if (o.bolster) T(s, hx + 1, hy, o.bolster, 2);
  for (let k = 0; k < 3; k++) T(s, hx - k, hy + k, o.wr && k % 2 ? o.wr : o.grip, k ? 2 : 3);
  const px = hx - 3, py = hy + 3, rr = o.ring;
  T(s, px, py, rr, 4); T(s, px - 1, py, rr, 3); T(s, px - 1, py + 1, rr, 1); if (o.ball) T(s, px, py + 1, rr, 2);
  if (o.gem) s.fix(px, py + 1, o.gem); }
const KNIFE = {
  bronze: { n: 2, len: 4, shape: 'leaf', grip: LEATHER, ring: BRONZE_D },
  iron: { n: 2, shape: 'kite', grip: LEATHER_D, wr: LEATHER, ring: DARK, ball: true },
  steel: { n: 3, grip: LEATHER, wr: LEATHER_D, ring: BRASS },
  mithril: { n: 3, shape: 'leaf', grip: BLUE, ring: GOLD, gem: '#5a9aff', bolster: GOLD },
  adamant: { n: 3, shape: 'kite', grip: WRAP, wr: ADM_D, ring: ADM_D, ball: true },
  rune: { n: 3, grip: RUNE_G, wr: RUNE_W, ring: DARK, gem: '#9ff6ff', mark: '#d8ffff' },
  astral: { n: 3, shape: 'leaf', grip: CLOTH_V, wr: GOLD, ring: GOLD, gem: '#ff8ad0', mark: '#ffffff', bolster: GOLD },
  voidsteel: { n: 3, shape: 'kite', grip: VOID_P, wr: VOID_D, ring: VOID_D, gem: VOID_G, mark: VOID_G },
  starmetal: { n: 3, grip: WHITE_C, wr: GOLD, ring: GOLD, gem: STAR_G, mark: STAR_G, bolster: GOLD }
};
const knivesOf = (s, t) => { const o = { r: M[t], ...KNIFE[t] }; for (const [x, y] of o.n === 2 ? [[12, 3], [15, 5]] : [[9, 1], [12, 3], [15, 5]]) knife(s, x, y, o); };

/* ---------- crossbows: stock from the butt (2,14) up to (11,5), the prod across x - y = 4, the nut at (7,9) ---------- */
function crossbowOf(s, w) { const o = CROSS[w], wood = o.wood || rp(WOODS[w]), prod = o.prod, lock = o.lock || DARK;
  const P = []; for (let i = -4; i <= 4; i++) { const back = Math.abs(i) === 4 ? 1 : 0; P.push([10 + i - back, 6 + i + back, i]); }
  /* the string from the prod's tips back to the nut */
  for (const [x, y] of [P[0], P[8]]) s.line(x, y, 7, 9, null, o.string || STRING);
  /* the bolt in its groove, then the stock over it */
  for (let j = 5; j <= 9; j++) s.fix(1 + j, 14 - j, j === 9 ? glint('#b89a6a', .2) : '#b89a6a');
  s.fix(5, 9, o.fletch || '#e8e0d0');
  for (let j = 0; j <= 9; j++) { const x = 2 + j, y = 14 - j; T(s, x, y, wood, 3); if (j < 9) T(s, x + 1, y, wood, 1); if (j < 2) T(s, x - 1, y, wood, 4); }
  T(s, 7, 12, lock, 2); T(s, 7, 13, lock, 1); T(s, 6, 10, lock, 3); T(s, 7, 10, lock, 2);
  for (const [x, y, i] of P) T(s, x, y, prod, i < -1 ? 4 : i < 2 ? 3 : 2);
  T(s, 11, 7, prod, 1);
  if (o.horn) { s.fix(P[0][0], P[0][1], '#ece0c4'); s.fix(P[8][0], P[8][1], '#ece0c4'); }
  if (o.bound) { T(s, 8, 4, CORD, 3); T(s, 12, 8, CORD, 2); }
  if (o.stirrup) { T(s, 12, 3, lock, 3); T(s, 13, 3, lock, 2); T(s, 13, 4, lock, 1); }
  if (o.gem) gem1(s, 10, 6, o.gem);
  if (o.runes) for (const [x, y] of [[3, 12], [5, 10]]) s.fix(x, y, o.runes);
  if (o.inlay) s.fix(3, 13, o.inlay);
  if (o.leaf) { const l = rp('#6aa84a'); T(s, 1, 10, l, 4); T(s, 2, 10, l, 2); T(s, 1, 11, l, 2); }
  if (o.stars) star(s, 4, 6, o.stars);
  if (o.glow) { s.fix(P[1][0], P[1][1] - 1, o.glow); s.fix(P[7][0] + 1, P[7][1], o.glow); } }
const CROSS = {
  normal: { prod: M.bronze, lock: BRONZE_D },
  oak: { prod: M.iron, lock: DARK, inlay: '#d8c8a0' },
  willow: { prod: M.steel, lock: BRASS, bound: true },
  maple: { prod: M.mithril, lock: GOLD, stirrup: true, fletch: '#d84a2a' },
  yew: { prod: M.adamant, lock: ADM_D, horn: true },
  magic: { prod: M.rune, lock: DARK, runes: '#f0e0ff', gem: '#f0e0ff', stirrup: true },
  elder: { prod: M.astral, lock: GOLD, gem: '#9fffe8', leaf: true, fletch: '#9fffe8' },
  voidsteel: { wood: rp('#3a2a4a'), prod: M.voidsteel, lock: VOID_D, gem: VOID_G, glow: VOID_G, stirrup: true },
  starmetal: { wood: WHITE_C, prod: M.starmetal, lock: GOLD, gem: STAR_G, stars: STAR_G, stirrup: true, string: '#fff6d8' }
};

/* ---------- wands: the butt at (3,14), the shaft up to (11,6), each wood's tip above it ---------- */
function wandOf(s, w) { const o = WAND[w], wood = o.wood || rp(WOODS[w]), fit = o.fit, grip = o.grip || LEATHER;
  for (let j = 0; j <= 7; j++) { const x = 4 + j, y = 13 - j;
    if (j < 3) { T(s, x, y, j % 2 && o.wr ? o.wr : grip, 3); T(s, x + 1, y, grip, 1); }
    else if (j === 3) { T(s, x, y, fit, 4); T(s, x + 1, y, fit, 2); }
    else { T(s, x, y, o.twist && j % 2 ? o.twist : wood, 3); if (j < 6) T(s, x + 1, y, wood, 1); } }
  T(s, 3, 14, fit, 3);
  o.tip(s, wood); }
const WAND = {
  normal: { fit: BRONZE_D, tip: (s, w) => { s.ell(12, 5, 1.2, 1.2, w); orb(s, 13, 4, ORB.normal, 1.2); } },
  oak: { fit: DARK, tip: s => { const c = rp('#7a5a34'), n = rp('#c8a060'); T(s, 11, 4, c, 4); T(s, 12, 4, c, 3); T(s, 13, 4, c, 2); T(s, 12, 3, c, 3); T(s, 11, 5, n, 3); T(s, 12, 5, n, 2); T(s, 12, 6, n, 1); s.fix(12, 2, ORB.oak); } },
  willow: { fit: BRASS, tip: s => { const l = rp('#7ac85a'); orb(s, 12.5, 4.5, ORB.willow, 1.3); T(s, 14, 7, l, 3); T(s, 14, 8, l, 2); T(s, 15, 8, l, 1); } },
  maple: { fit: GOLD, tip: s => { const f = rp('#d8482a'); T(s, 12, 4, f, 4); T(s, 12, 3, f, 3); T(s, 13, 3, f, 2); T(s, 13, 2, f, 3); T(s, 13, 1, f, 4); s.fix(12, 5, ORB.maple); s.fix(14, 2, '#ffb04a'); } },
  yew: { fit: ADM_D, twist: rp('#3f6a3a'), tip: (s, w) => { T(s, 11, 4, w, 3); T(s, 11, 3, w, 4); T(s, 14, 5, w, 1); T(s, 14, 6, w, 2); orb(s, 12.5, 4.5, ORB.yew, 1.5); } },
  magic: { fit: DARK, grip: CLOTH_V, tip: s => { const c = ramp(ORB.magic, { gl: .9 }); T(s, 13, 2, c, 4); T(s, 12, 3, c, 4); T(s, 13, 3, c, 3); T(s, 14, 3, c, 2); T(s, 12, 4, c, 3); T(s, 13, 4, c, 1); s.fix(15, 1, '#fff6c8'); } },
  elder: { fit: GOLD, grip: GOLD, tip: (s, w) => { T(s, 12, 4, w, 3); T(s, 12, 3, w, 4); T(s, 13, 2, w, 4); T(s, 14, 2, w, 3); T(s, 15, 3, w, 2); s.fix(14, 4, ORB.elder); s.fix(14, 5, glint(ORB.elder)); } },
  voidsteel: { wood: rp('#2a1a3a'), fit: VOID_D, grip: VOID_P, wr: VOID_D, tip: s => { const c = ramp(VOID_G, { gl: .85 }); T(s, 12, 4, c, 4); T(s, 13, 3, c, 3); T(s, 13, 2, c, 4); T(s, 14, 3, c, 1); s.fix(9, 8, VOID_G); } },
  starmetal: { wood: WHITE_C, fit: GOLD, grip: GOLD, wr: WHITE_C, tip: s => { star(s, 13, 3, STAR_G); s.fix(9, 8, STAR_G); } }
};

/* ---------- the dispatch ---------- */
const keyOf = id => id.replace(/_(knives|crossbow|wand)$/, '').replace(/^(crossbow|wand)_/, '');
const DRAW = {};
for (const id of D.WEAPON_KINDS.knives) DRAW[id] = s => knivesOf(s, keyOf(id));
for (const id of D.WEAPON_KINDS.crossbow) DRAW[id] = s => crossbowOf(s, keyOf(id));
for (const id of D.WEAPON_KINDS.wand) DRAW[id] = s => wandOf(s, keyOf(id));
const base = A.itemSprite;
A.itemSprite = id => { const f = DRAW[id]; if (!f || !D.ITEMS[id]) return base(id); const s = Spr(16, 16); f(s); return s; };
A.itemUrl = id => A.url('item:' + id, () => A.itemSprite(id));
Object.assign(A.weaponArt || (A.weaponArt = {}), DRAW);
})();
