/* Idlewick pixel art: the finishing pass for the 64 x 64 items (owner, 11 Dec 2026, option 3: "borrow" the bold heroic
   look for items, icons and gear, keep the chibi characters). Every item drawing (A.ITEM_BIG) and every ore rock goes
   through it on its way to the canvas, so each one keeps its own design and gains the look: the outline pushed to a warm
   near-black, the light and shadow bands pulled further apart with a little more colour, the brightest metal, gem and
   glass turned to a white glint, and one sparkle on shiny things. Pure and deterministic (no randomness, nothing saved);
   localStorage['idlewick.finish'] = '0' shows the plain drawings for comparison. Loaded after every item painter. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A || !A.ITEM_BIG) return;
let off = false; try { off = localStorage.getItem('idlewick.finish') === '0'; } catch (e) { /* storage blocked */ }
if (off) return;
const OUT = [20, 11, 8], WHITE = [255, 252, 240], SPARK = [255, 242, 176];
const parse = c => {
  if (!c) return null;
  if (c[0] === '#') { const h = c.length === 4 ? c.slice(1).split('').map(x => x + x).join('') : c.slice(1, 7); const a = c.length === 9 ? parseInt(c.slice(7, 9), 16) : 255; return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), a]; }
  const m = c.match(/rgba?\(([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,/]+([\d.]+%?))?/); if (!m) return null;
  let a = m[4] === undefined ? 255 : m[4].endsWith('%') ? parseFloat(m[4]) * 2.55 : parseFloat(m[4]) * (parseFloat(m[4]) <= 1 ? 255 : 1);
  return [+m[1], +m[2], +m[3], a];
};
const hex = v => '#' + v.slice(0, 3).map(n => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0')).join('') + (v[3] < 255 ? Math.round(v[3]).toString(16).padStart(2, '0') : '');
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3]];
const lum = v => (.299 * v[0] + .587 * v[1] + .114 * v[2]) / 255;
/* shine: 2 metal, gem and glass (glints and a sparkle); 1 a little glint, no sparkle; 0 matte */
const SHINE = { metal: 2, gem: 2, potion: 2, food: 0, cloth: 0, leather: 0, wood: 0, paper: 0 };
/* parsed colours and written colours are cached: a big drawing repeats a few dozen colours over thousands of pixels */
const PARSED = new Map(), HEXED = new Map();
const parseC = c => { if (!c) return null; let p = PARSED.get(c); if (p === undefined) { p = parse(c); if (PARSED.size > 4096) PARSED.clear(); PARSED.set(c, p); } return p; };
const hexC = v => { const r = Math.max(0, Math.min(255, Math.round(v[0]))), g = Math.max(0, Math.min(255, Math.round(v[1]))), b = Math.max(0, Math.min(255, Math.round(v[2]))),
  a = v[3] < 255 ? Math.round(v[3]) : 256, k = ((r * 256 + g) * 256 + b) * 512 + a; let h = HEXED.get(k);
  if (h === undefined) { h = hex(v); if (HEXED.size > 8192) HEXED.clear(); HEXED.set(k, h); } return h; };
A.finishCols = (cols, w, h, shine) => {
  const len = cols.length, v = new Array(len), S = new Uint8Array(len);
  let n = 0, sum = 0;
  for (let i = 0; i < len; i++) { const p = parseC(cols[i]); v[i] = p; if (p && p[3] > 40) { S[i] = 1; n++; sum += lum(p); } }
  if (!n) return cols;
  const solidAt = (X, Y) => X >= 0 && Y >= 0 && X < w && Y < h && S[Y * w + X] === 1;
  const out = new Array(len), mean = sum / n, inner = [];
  for (let i = 0; i < len; i++) {
    const p = v[i]; if (!S[i]) { out[i] = p; continue; }
    const x = i % w, y = (i / w) | 0;
    if (!solidAt(x + 1, y) || !solidAt(x - 1, y) || !solidAt(x, y + 1) || !solidAt(x, y - 1)) { out[i] = mix(p, OUT, lum(p) < .35 ? .45 : .6); continue; }
    /* pull the bands apart around the drawing's own middle tone, and lift the colour a little */
    const L = lum(p), k = 1.5, g = (L - mean) * (k - 1) * 255, sat = 1.28, gr = L * 255;
    let o = [gr + (p[0] - gr) * sat + g, gr + (p[1] - gr) * sat + g, gr + (p[2] - gr) * sat + g, p[3]];
    /* form light from the top left: a shaded band inside the bottom-right edge, a lit rim inside the top-left one */
    const sh = !solidAt(x + 1, y + 1) ? .55 : !solidAt(x + 2, y + 2) ? .62 : !solidAt(x + 3, y + 3) ? .74 : !solidAt(x + 4, y + 4) ? .86 : 1;
    if (sh < 1) o = mix(o, [12, 8, 16, 255], 1 - sh);
    else if (!solidAt(x - 1, y - 1)) o = mix(o, WHITE, .3);
    out[i] = o; inner.push(i);
  }
  if (shine > 0 && inner.length) {
    const ls = inner.map(i => lum(out[i])).sort((a, b) => b - a), cut = Math.max(.66, ls[Math.floor(ls.length * (shine > 1 ? .06 : .025))]);
    let best = -1, bestL = 0;
    for (const i of inner) { const L = lum(out[i]); if (L >= cut) { out[i] = mix(out[i], WHITE, shine > 1 ? .75 : .45); const x = i % w, y = (i / w) | 0, s = L - (x + y) * .002; if (s > bestL) { bestL = s; best = i; } } }
    /* one sparkle on the brightest top-left glint of a shiny thing, kept clear of the canvas edge */
    if (shine > 1 && best >= 0) {
      const x = Math.max(5, Math.min(w - 6, best % w)), y = Math.max(5, Math.min(h - 6, (best / w) | 0));
      const put = (X, Y, c) => { const i = Y * w + X; out[i] = [...c, 255]; };
      put(x, y, WHITE);
      for (let r = 1; r <= 4; r++) { const c = r === 1 ? WHITE : SPARK; put(x + r, y, c); put(x - r, y, c); put(x, y + r, c); put(x, y - r, c); }
      for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) put(x + dx, y + dy, SPARK);
    }
  }
  const res = new Array(len); for (let i = 0; i < len; i++) { const p = out[i]; res[i] = p ? hexC(p) : cols[i]; } return res;
};
const finished = (s, shine) => {
  if (!s) return s; const b = s.big || s;
  return { w: b.w, h: b.h, render: o => A.finishCols(b.render(o), b.w, b.h, shine) };
};
const shineOf = id => { const m = Q.itemMaterial ? Q.itemMaterial(id) : null; return m in SHINE ? SHINE[m] : 0; };
A.itemBigUrl = id => { const f = A.ITEM_BIG[id]; return f ? A.url('itembig:' + id, () => finished(f(), shineOf(id))) : null; };
/* ore rocks glint too; trees, marks and stations stay as drawn */
if (A.nodeBigUrl) {
  const node0 = A.nodeBigUrl;
  A.nodeBigUrl = (kind, id) => {
    const k = (kind === 'tree' ? 'wood' : kind === 'rock' ? 'mine' : kind) + ':' + id, f = A.NODE_BIG[k];
    return f && k.startsWith('mine:') ? A.url('nodebig:' + k, () => finished(f(), 1)) : node0(kind, id);
  };
}
/* the finish beyond items (owner, 12 Dec 2026, from a survey of every art family against the items: "Icons, emblems,
   trophies", "World subjects", "Creatures, bosses, animals, beasts", "Hero and townsfolk"; scenes keep their own
   painting): every drawing whose cache key names one of these families goes through the same pass on its way to the
   canvas, whether drawn at 1x or at the detail of its display scale (A.url and A.fineUrl). Keys already finished
   (itembig, the ore rocks, the combat moves) are left alone. shine: 2 metal and glass, 1 a little glint, 0 matte. */
const FAMILY = [
  [/^(icon2?|qicon):/, 1], [/^(emblem2?):/, 1], [/^(trophy2?):/, 1],
  [/^item:/, key => shineOf(key.split(':')[1])], [/^(rock2?):/, 2],
  [/^(tree2?|treetall|plant2?|plantbig|fishnode|mark2|drillcard|course|coursecard):/, 0], [/^nodebig:(?!mine:)/, 0],
  [/^(furn2?|decor|hearthitem|chestitem|egg|empty|dg|depthcond):/, 0],
  /* creatures, bosses, mini-bosses, hunting animals and mythical beasts, every view and size */
  [/^(creature|creaturebig):/, 0],
  /* the hero, every pose, detail and crop (the house's m-times drawings too) */
  [/^(m\d+:)?hero[a-z0-9]*:/, 0],
];
const familyShine = key => { if (typeof key !== 'string') return -1; for (const [re, sh] of FAMILY) if (re.test(key)) return typeof sh === 'function' ? sh(key) : sh; return -1; };
const finishSpr = (s, shine) => { if (!s) return s; const b = s.big || s, render = o => A.finishCols(b.render(o), b.w, b.h, shine);
  return s.big ? { w: s.w, h: s.h, big: { w: b.w, h: b.h, render } } : { w: b.w, h: b.h, render }; };
const url0 = A.url, fine0 = A.fineUrl;
A.finishFamily = familyShine; A.finishSpr = finishSpr;
/* a painted canvas (the quest givers' portraits) finished in place */
A.finishCanvas = (c, shine = 0) => { const x = c.getContext('2d'), im = x.getImageData(0, 0, c.width, c.height), d = im.data, n = c.width * c.height, cols = new Array(n);
  for (let i = 0; i < n; i++) cols[i] = d[i * 4 + 3] > 40 ? '#' + [0, 1, 2].map(k => d[i * 4 + k].toString(16).padStart(2, '0')).join('') : null;
  const out = A.finishCols(cols, c.width, c.height, shine);
  for (let i = 0; i < n; i++) { const v = out[i]; if (!v || v === cols[i] || v[0] !== '#') continue; d[i * 4] = parseInt(v.slice(1, 3), 16); d[i * 4 + 1] = parseInt(v.slice(3, 5), 16); d[i * 4 + 2] = parseInt(v.slice(5, 7), 16); }
  x.putImageData(im, 0, 0); return c; };
A.url = (key, make, o) => { const sh = familyShine(key); return sh < 0 || typeof make !== 'function' ? url0(key, make, o) : url0(key, () => finishSpr(make(), sh), o); };
if (fine0) A.fineUrl = (key, k, make, o) => { const sh = familyShine(key); return sh < 0 || typeof make !== 'function' ? fine0(key, k, make, o) : fine0(key, k, () => finishSpr(make(), sh), o); };
})();
