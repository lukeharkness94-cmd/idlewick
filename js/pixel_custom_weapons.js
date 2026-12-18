/* Idlewick: the art of a weapon made your own (js/custom_weapons.js; owner, 18 Dec 2026, Step 5). Layered from the
   weapon's own drawing, never a new or recoloured whole: the blade is the base weapon as drawn; the grip is the part
   you hold (a blade's or hammer's handle, a crossbow's stock, a staff's or wand's lower haft, the middle of a bow)
   redrawn in the chosen wood's material with a wrap band every few pixels, so the painter's own light and outline fall
   on it; the masterwork finish is a gold rim along the working end's lit edges and a gold pommel or cap. The same pass
   runs on the 16 x 16 sprite (at any fine detail) and the 64 x 64 drawing, which then takes the bold finish like any
   item. A.customLayerUrl(id, 'blade' | 'grip' | 'finish') draws one layer alone for the forge's preview. Pure: no
   randomness, nothing saved. */
(() => {
const Q = window.DQ, D = Q.data, A = Q.pixelArt; if (!A) return;
const WOOD = { oak: '#9a6a3a', willow: '#c4a066', maple: '#b0603a', yew: '#7a3a22', magic: '#3f8088', elder: '#5c4a80' };
const GOLD = '#e8b84a', RIM = '#f2c24e';
/* each weapon kind: how its grip lies in the picture. diag: from the bottom-left end along to the top-right, the first
   `f` of its length, `hw` pixels either side (of 64); vert: from the bottom up; mid: a band across the middle (a bow) */
const SHAPE = id => /knives/.test(id) ? { axis: 'diag', f: .3, hw: 5 } : /hammer/.test(id) ? { axis: 'vert', f: .48, hw: 4 } : /^(fine_)?bow_|^bow/.test(id) ? { axis: 'mid', f: .1, hw: 0 }
  : /crossbow/.test(id) ? { axis: 'diag', f: .34, hw: 6 } : /wand/.test(id) ? { axis: 'diag', f: .42, hw: 3 } : /staff/.test(id) ? { axis: 'diag', f: .3, hw: 3 } : /dagger/.test(id) ? { axis: 'diag', f: .34, hw: 4 } : { axis: 'diag', f: .26, hw: 4 };
/* the mask for one drawing, read from its rendered colours: for each pixel, -1 empty, 0 grip, 1 working end, 2 pommel or cap */
const maskOf = (cols, w, h, shape) => { const pts = []; for (let i = 0; i < cols.length; i++) if (cols[i]) pts.push(i);
  const m = new Int8Array(cols.length).fill(-1); if (!pts.length) return m;
  const X = i => i % w, Y = i => (i / w) | 0;
  if (shape.axis === 'mid') { let y0 = h, y1 = 0, x0 = w, x1 = 0; for (const i of pts) { y0 = Math.min(y0, Y(i)); y1 = Math.max(y1, Y(i)); x0 = Math.min(x0, X(i)); x1 = Math.max(x1, X(i)); }
    const cy = (y0 + y1) / 2, band = Math.max(1, (y1 - y0) * shape.f), cx = (x0 + x1) / 2;
    for (const i of pts) m[i] = Math.abs(Y(i) - cy) <= band && X(i) >= cx ? 0 : 1; return m; }
  let a = pts[0], b = pts[0];
  for (const i of pts) { if (shape.axis === 'vert') { if (Y(i) > Y(a)) a = i; if (Y(i) < Y(b)) b = i; } else { if (Y(i) - X(i) > Y(a) - X(a)) a = i; if (X(i) - Y(i) > X(b) - Y(b)) b = i; } }
  const ax = X(a), ay = Y(a), dx = X(b) - ax, dy = Y(b) - ay, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2), hw = shape.hw * (w / 64) + .5;
  for (const i of pts) { const vx = X(i) - ax, vy = Y(i) - ay, t = (vx * dx + vy * dy) / L2, d = Math.abs(vx * dy - vy * dx) / L;
    m[i] = t < .06 && d <= hw + 1 ? 2 : t <= shape.f && d <= hw ? 0 : 1; }
  return m; };
const rgb = c => { if (!c || c[0] !== '#') return null; const h = c.length <= 5 ? [...c.slice(1, 4)].map(x => x + x).join('') : c.slice(1, 7); return [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16)); };
const lum = c => { const v = rgb(c); return v ? .3 * v[0] + .59 * v[1] + .11 * v[2] : 0; };
/* a colour of the old material to the same light step of the new: the outline stays the outline */
const step = (c, r, lo, hi) => { const L = lum(c); if (L < 48) return r.out; const t = hi > lo ? (L - lo) / (hi - lo) : .5; return t < .25 ? r.lo : t < .6 ? r.base : t < .88 ? r.hi : r.gl; };
/* apply the build to one drawing's colours; mode: whole, blade (the grip cut out), grip (the grip alone), finish (the gold alone) */
const recolour = (cols, w, h, base, grip, mw, mode) => { const m = maskOf(cols, w, h, SHAPE(base)), out = cols.slice(), wood = grip ? A.ramp(WOOD[grip]) : null, gold = A.ramp(GOLD), band = Math.max(3, Math.round(w / 16));
  let lo = 255, hi = 0; for (let i = 0; i < cols.length; i++) if (m[i] === 0 || m[i] === 2) { const L = lum(cols[i]); if (L >= 48) { lo = Math.min(lo, L); hi = Math.max(hi, L); } }
  const open = (i, dx, dy) => { const x = i % w + dx, y = ((i / w) | 0) + dy; return x < 0 || y < 0 || x >= w || y >= h || !cols[y * w + x]; };
  const kind = new Int8Array(cols.length); /* 1 grip, 2 gold */
  for (let i = 0; i < cols.length; i++) { if (m[i] < 0) continue; const c = cols[i];
    if (m[i] === 0 && grip) { const x = i % w, y = (i / w) | 0; let n = step(c, wood, lo, hi); if (n !== wood.out && (x + y) % band === 0) n = n === wood.gl || n === wood.hi ? wood.base : wood.lo; out[i] = n; kind[i] = 1; }
    else if (m[i] === 0) kind[i] = 1;
    else if (mw && m[i] === 2) { out[i] = step(c, gold, lo, hi); kind[i] = 2; }
    else if (mw && m[i] === 1 && lum(c) >= 48 && (open(i, -1, 0) || open(i, 0, -1) || lum(cols[i - 1]) < 48 || lum(cols[i - w]) < 48) && !open(i, 1, 1)) { out[i] = RIM; kind[i] = 2; } }
  if (mode === 'blade') for (let i = 0; i < out.length; i++) { if (kind[i]) out[i] = null; }
  if (mode === 'grip') for (let i = 0; i < out.length; i++) { if (kind[i] !== 1) out[i] = null; }
  if (mode === 'finish') for (let i = 0; i < out.length; i++) { if (kind[i] !== 2) out[i] = null; }
  return out; };
const apply = (sp, base, grip, mw, mode = 'whole') => { if (!sp) return sp; const P = sp.big || sp; return { w: P.w, h: P.h, render: o => recolour(P.render(o), P.w, P.h, base, grip, mw, mode) }; };
A.customWeapon = apply;
/* the 16 x 16 sprite: the base's own drawing with the build applied (A.itemUrl and the fine drawings read it) */
const s0 = A.itemSprite;
A.itemSprite = id => { const it = D.ITEMS[id], b = it && it.build; if (!b) return s0(id); return apply(s0(b.base), b.base, b.grip, b.mw); };
/* the 64 x 64 drawing, registered when the build's record is made (js/custom_weapons.js Q.ensureBuild) */
A.buildArt = id => { const it = D.ITEMS[id], b = it && it.build; if (!b || A.ITEM_BIG[id] || !A.ITEM_BIG[b.base]) return; const f = A.ITEM_BIG[b.base]; A.ITEM_BIG[id] = () => apply(f(), b.base, b.grip, b.mw); };
/* one layer alone, for the forge's preview; a finish not yet bought shows as a faint gold ghost */
A.customLayerUrl = (id, layer) => { const it = D.ITEMS[id], b = it && it.build; if (!b) return A.itemBigUrl(id) || A.itemUrl(id);
  const draw = () => { const f = A.ITEM_BIG[b.base]; return f ? f() : s0(b.base); };
  return A.url('cwl:' + layer + ':' + id, () => {
    /* the finish layer of a build without one: the gold it would take, as a faint ghost */
    if (layer === 'finish') { const g = apply(draw(), b.base, null, true, 'finish'); return b.mw ? g : { w: g.w, h: g.h, render: o => g.render(o).map(c => c ? '#e8c86a60' : null) }; }
    return apply(draw(), b.base, b.grip, b.mw, layer); }); };
})();
