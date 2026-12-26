/* Idlewick pixel art: a weapon made your own, by hand (js/custom_weapons.js, js/modular_tools.js; docs/hand-art.md). The
   grip and the gilding are painted on the hand-drawn weapon along its own axis (H.ARMS, js/hand_arms_1.js; H.TOOLS,
   js/hand_tools_1.js), on the same 64 x 64: the wood you chose where the hand goes, each wood with a grain of its own, and
   a masterwork's gold where a smith would lay it: the pommel first, then a line down the blade, then a broad one.
     H.build(base, grip, mw, layer)     a G; grip 'oak' or, for a tool, 'oak:oil'; layer whole, blade, grip or finish */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H || !H.made) return;
const { G, P, has } = H, mix = A.mix, L = c => { const n = parseInt(c.slice(1, 7), 16); return .3 * (n >> 16) + .59 * (n >> 8 & 255) + .11 * (n & 255); };
const kindOf = id => /knives/.test(id) ? 'knives' : /hammer/.test(id) ? 'hammer' : /crossbow/.test(id) ? 'crossbow' : /bow/.test(id) ? 'bow' : /wand/.test(id) ? 'wand' : /staff/.test(id) ? 'staff' : /dagger/.test(id) ? 'dagger' : 'sword';
/* where a pixel lies along (u) and across (v) a line */
const frame = ([a, b]) => { const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1; return { n, uv: (x, y) => { const X = x + .5 - a[0], Y = y + .5 - a[1]; return [(X * dx + Y * dy) / n, (Y * dx - X * dy) / n]; } }; };
/* each wood's grain: given the place on the grip and the plane it is on, the tone it takes */
const GRAIN = {
  oak: (u, v, t) => (Math.floor(u) % 6 === (v < 0 ? 1 : 4) && Math.abs(v) < 2 ? 'd' : t),                           /* short flecks, one side then the other */
  willow: (u, v, t) => (Math.floor(u) % 9 === 4 ? (v < -.6 ? 'h' : v < .8 ? 'd' : t) : t),                          /* smooth, with the eyes where the twigs came off */
  maple: (u, v, t) => ((Math.floor(u + v * .8) % 4 + 4) % 4 === 0 ? (t === 'l' ? 'm' : 'd') : t),                   /* tiger stripe */
  yew: (u, v, t) => (v > .4 ? (t === 'd' ? 'd' : 'm') : v > -.7 ? 'd' : 'l'),                                       /* heartwood and sapwood, split down the middle */
  magic: (u, v, t) => { const s = Math.sin(u * .9) * 1.7; return Math.abs(v - s) < .7 ? 'h' : t; },                 /* a line that won't lie straight */
  elder: (u, v, t) => (Math.floor(u) % 6 === 2 && Math.abs(v) < .7 ? 'x' : Math.floor(u) % 6 === 3 && Math.abs(v) < .7 ? 'h' : t) }; /* pith holes */
const oiled = p => { const o = {}; for (const k in p) o[k] = k === 'x' ? p[k] : mix(p[k], '#8a3f12', .3); return o; };

const paint = (g0, spec, grip, mw) => { const g = new G(g0.w, g0.h), W = g0.w; g.d = g0.d.slice(); const kind = new Int8Array(g.d.length), GO = P[spec.lay] || P.gold, KN = spec.all || [spec], name = grip && String(grip).split(':')[0], WO = name && P[name] && (String(grip).includes(':') ? oiled(P[name]) : P[name]);
  const edge = (x, y) => !g0.at(x - 1, y) || !g0.at(x + 1, y) || !g0.at(x, y - 1) || !g0.at(x, y + 1);
  /* gold keeps the light that was on the metal under it. Starmetal is gold already, so its lines are cut down to the dark
     metal it was made from */
  const gild = test => { const on = []; let lo = 255, hi = 0; for (let y = 0; y < g.h; y++) for (let x = 0; x < W; x++) { const c = g0.at(x, y); if (!c || edge(x, y) || !test(x, y)) continue; on.push([x, y]); const l = L(c); lo = Math.min(lo, l); hi = Math.max(hi, l); }
    for (const [x, y] of on) { const t = hi > lo ? (L(g0.at(x, y)) - lo) / (hi - lo) : .5; g.px(x, y, t > .92 ? GO.h : t > .55 ? GO.l : t > .22 ? GO.m : GO.d); kind[y * W + x] = 2; } };
  for (const s of KN) { const f = frame(s.grip), b = frame(s.blade), half = s.width / 2 + 1.6, inner = Math.max(1, s.width / 2 - .6);
    for (let y = 0; y < g.h; y++) for (let x = 0; x < W; x++) { if (!g0.at(x, y)) continue; const [u, v] = f.uv(x, y); if (u < 0 || u > f.n || Math.abs(v) > half) continue; kind[y * W + x] = 1; if (!WO) continue;
      const t = v < -inner * .3 ? 'l' : v > inner * .45 ? 'd' : 'm'; g.px(x, y, edge(x, y) ? WO.x : u < 1 || u > f.n - 1 ? WO.d : WO[GRAIN[name] ? GRAIN[name](u, v, t) : t]); if (String(grip).includes(':') && !edge(x, y) && Math.abs(v + inner * .55) < .5 && u > 2 && u < f.n - 3) g.px(x, y, WO.h); }
    if (!mw) continue;
    const bow = s.kind === 'bow', prod = s.kind === 'crossbow', head = s.kind === 'hammer', stave = s.kind === 'staff' || s.kind === 'wand';
    if (bow || prod) { const r = [0, 5, 9, 14][mw]; gild((x, y) => { const [u, v] = b.uv(x, y); return Math.abs(v) < 12 && (u < r || u > b.n - r) && (prod || Math.abs(v) > .9 || u < 2 || u > b.n - 2); }); }
    if (!bow) gild((x, y) => { const [u, v] = f.uv(x, y); return u < 0 && Math.abs(v) < 10; });
    if (mw > 1 && head) gild((x, y) => { const [u, v] = b.uv(x, y), e = Math.min(u, b.n - u); return Math.abs(v) < 14 && ((e > 2 && e < (mw > 2 ? 6.4 : 4.6)) || (mw > 2 && Math.abs(u - b.n / 2) < 2.4)); });
    else if (mw > 1 && stave) gild((x, y) => { const [u, v] = f.uv(x, y), k = u - f.n; return k > 1.5 && k < (s.kind === 'wand' ? 9 : 21) && Math.abs(v) < 4.5 && (mw > 2 ? ((Math.floor((k + v) / 2.5) % 2) + 2) % 2 === 0 : k % 8 < 2.4); });
    else if (mw > 1 && !bow && !prod) { const w = mw > 2 ? 1.6 : .6; for (let y = 0; y < g.h; y++) for (let x = 0; x < W; x++) { if (!g0.at(x, y) || edge(x, y)) continue; const [u, v] = b.uv(x, y), t = u / b.n; if (t < .05 || t > .8 || Math.abs(v) > w * (t > .7 ? .5 : 1)) continue; if (mw < 3 && Math.floor(u) % 9 === 7) continue; g.px(x, y, mw < 3 ? GO.l : v < -.5 ? GO.h : v < .6 ? GO.l : GO.m); kind[y * W + x] = 2; } } }
  return { g, kind }; };

const layerOf = ({ g, kind }, layer) => { if (!layer || layer === 'whole') return g; for (let i = 0; i < g.d.length; i++) if (layer === 'blade' ? kind[i] : kind[i] !== (layer === 'grip' ? 1 : 2)) g.d[i] = null; return g; };
H.build = (base, grip, mw, layer) => { const f = H.made.item[base], k = kindOf(base), s = H.ARMS && H.ARMS[k]; if (!f || !s) return null; return layerOf(paint(f.G(), Object.assign({ kind: k, lay: /^starmetal_(?!staff)/.test(base) ? 'voidsteel' : 'gold' }, s, s.all ? { all: s.all.map(a => Object.assign({ kind: k }, a)) } : {}), grip, +mw || 0), layer); };
H.toolBuild = (id, grip, layer) => { const f = H.made.item[id], s = H.TOOLS && H.TOOLS[/pick/.test(id) ? 'pick' : 'axe']; if (!f || !s) return null; return layerOf(paint(f.G(), Object.assign({ kind: 'tool' }, s), grip, 0), layer === 'head' ? 'blade' : layer); };
})();
