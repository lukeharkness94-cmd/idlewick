/* Idlewick: combat motion (owner, 28 Nov 2026: "Thought we'd updated the animations in combat - still just rocks back
   and forth and the monsters don't look like they've got much life to them either. This could be done SO much better.
   I want combat to feel immersive and like I'm watching a real fight between myself and these creatures"; and the same
   day: "presume the main character is around 6 ft tall ... some of the small creatures should be barely up to his
   knee"). docs/combat-motion.md.

   The fight stage as a real exchange of blows. The rules (archetypes, the timings table, every pose) are pure functions
   in js/combat_motion_rules.js; sizes in js/real_size.js. This file draws and wires them:
   - The hero stands side-on (js/pixelart.js heroSide) with arms and the weapon actually held, drawn with the work rig's
     own kit (js/work_rig.js): melee steps in, winds up and cuts, thrusts or smashes through the target and steps back;
     a bow is drawn, anchored and loosed with an arrow that flies to the creature; a staff gathers a glow and releases a
     bolt in the spell's colour. They block, dodge, flinch, stagger, eat, track, win and fall.
   - A creature is its own side drawing turned into a puppet: every frame its pixels are re-sampled at the drawing's own
     resolution through a smooth warp (lean, squash and stretch, head, legs, tail, wings, the weapon arm, rotation),
     then shown at a whole-number scale, so pixels stay square and outlined and nothing is smeared. Its archetype
     decides how it breathes, attacks, flinches, dodges and dies.
   - Each fighter is drawn at the whole-number scale that matches its real size beside a six-foot hero.
   - Root movement (steps, lunges, hops, falls) is continuous: a transform on the frame clock (DQ.frame), elapsed-time
     driven, never a fixed-rate loop. Drawn frames step only when a pixel would change.
   Presentation only. It reads the engine's events (splat, slain, encounter, bossTell, act) and never changes timing or
   outcomes; nothing waits on it; its sounds come from a private generator (DQ.sfxPrivate) and the engine's own sounds
   only move on the audio clock to land with the blow (DQ.sfxShift). Off in simulations, forecasts and hidden windows;
   under Reduce effects and reduced motion every state shows one clear still pose. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, A = Q.pixelArt, CM = Q.COMBAT_MOTION, S = () => Q.S;
if (!CM || !A || !UI) return;
const T = CM.T;
const calm = () => document.documentElement.classList.contains('calm') || !!(S() && S().settings && S().settings.reduceFx) || (typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches);
const quiet = () => !!((Q.sim && Q.sim.on) || Q.forecasting);
const pnow = () => performance.now();
/* its own little generator (blinks only): never Math.random, so the game's rolls are untouched */
let rs = (Date.now() ^ 0x6d2b79f5) >>> 0 || 7;
const rnd = () => { rs ^= rs << 13; rs >>>= 0; rs ^= rs >>> 17; rs ^= rs << 5; rs >>>= 0; return rs / 4294967296; };
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (x, a, b) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const BLEND = 0.09; /* seconds to ease from one action into the next */
const IDLE_FPS = 12; /* breathing and swaying are drawn at 12 frames a second (sprite frames step; actions are drawn every frame) */

const M = Q.combatMotion = { enabled: true, log: [], stats: { frames: 0, draws: 0, busyMs: 0, holds: 0, plans: 0 }, freeze: null };
const note = e => { if (M.log.length > 120) M.log.shift(); M.log.push(Object.assign({ at: pnow() }, e)); };

/* ---------- the source drawings ---------- */
const srcs = new Map();
const bboxOf = (px, w, h) => { let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (px[y * w + x] >>> 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? { x0: 0, y0: 0, x1: w - 1, y1: h - 1 } : { x0, y0, x1, y1 }; };
const fromCanvas = c => { const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), px = new Uint32Array(d.data.buffer.slice(0)); return { w: c.width, h: c.height, px, bb: bboxOf(px, c.width, c.height), ready: true }; };
const loadSrc = url => { let s = srcs.get(url); if (s) return s; s = { url, ready: false, wait: [] }; srcs.set(url, s); if (!url) return s;
  const im = new Image(); im.onload = () => { try { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); Object.assign(s, fromCanvas(c)); s.wait.splice(0).forEach(f => f()); } catch (e) { s.failed = true; } };
  im.onerror = () => { s.failed = true; }; im.src = url; return s; };
/* the stage's creature drawing: a boss's 64 x 64 side view where it has one, else the 32 x 32 one */
/* fine detail: a creature's stage drawing at k times the detail (its side builder through atScale), or null */
/* (k may be fractional: a boss painted at its exact height, pixelart.js fineUrl's frac) */
const fineFoeUrl = (id, k) => { const c = String(id).replace(/^wild_/, ''), big = A.BIG_VIEWS && A.BIG_VIEWS.side && A.BIG_VIEWS.side[c], sm = A.VIEWS && A.VIEWS.side && A.VIEWS.side[c];
  if (!A.fineUrl) return null; const boss = !big && A.hasBig && A.hasBig(c) && A.bigSprite; /* a boss's own 64 x 64 painter (foeUrl's second choice) */
  const fr = !Number.isInteger(k), t0 = performance.now(), u = big ? A.fineUrl('creaturebig:side:' + c, k, big, undefined, fr) : boss ? A.fineUrl('creaturebig:' + c, k, () => A.bigSprite(c), undefined, fr) : sm ? A.fineUrl('creature:side:' + c, k, sm, undefined, fr) : null;
  if (u) A.fineNote({ what: 'foe', key: c, k, ms: +(performance.now() - t0).toFixed(1), src: big || boss ? 64 : 32 }); return u; };
const foeUrl = id => { const k = String(id).replace(/^wild_/, ''); return (A.creatureBigViewUrl && A.creatureBigViewUrl(k, 'side')) || (A.creatureBigUrl && A.creatureBigUrl(k)) || A.creatureViewUrl(k, 'side') || (A.hasCreature && A.hasCreature(k) ? A.creatureUrl(k) : ''); };

/* ---------- the puppet: re-sample a drawing through a smooth warp, pixel for pixel ---------- */
const colCache = (out, n) => { if (!out.cols || out.cols.n !== n) out.cols = { n, x: new Float32Array(n), wh: new Float32Array(n), leg: new Float32Array(n), rear: new Float32Array(n), wing: new Float32Array(n), arm: new Float32Array(n) }; return out.cols; };
/* src { w, h, px (Uint32 ABGR), bb }; P a pose (CM.ZERO's fields); out { cw, ch, ox, oy, mirror, u32 } */
const render = (src, P, out, opt = {}) => {
  const SW = src.w, SH = src.h, px = src.px, { x0, x1, y1 } = src.bb, W = x1 - x0 + 1, HH = y1 - src.bb.y0 + 1, g = y1 + 1, cx = (x0 + x1 + 1) / 2;
  const u32 = out.u32, CW = out.cw, CH = out.ch, ox = out.ox, oy = out.oy; u32.fill(0);
  const rot = (P.rot || 0) * Math.PI / 180, cr = Math.cos(rot), sr = Math.sin(rot), pvx = (P.piv || 0) < -.5 ? (opt.pivBack != null ? opt.pivBack : x0) : (P.piv || 0) > .5 ? x1 + 1 : cx, pvy = g;
  const sx = P.sx || 1, sy = P.sy || 1, lean = P.lean || 0, hx = P.hx || 0, hy = P.hy || 0, legs = P.legs || 0, tx = P.tx || 0, ty = P.ty || 0, wing = P.wing || 0, arm = (P.arm || 0) * Math.PI / 180, flip = (P.flip || 0) > .5;
  const shx = x0 + W * .56, shy = g - HH * .62, rigid = !!opt.rigid, kn = clamp(P.kneel || 0, 0, .95), LB = HH * .32;
  /* kneeling: the legs fold (the lowest band squashes onto the ground) and everything above sinks with them */
  const kneel = y => { if (!kn) return y; const d = g - y; return g - (d < LB * (1 - kn) ? d / (1 - kn) : d + LB * kn); };
  const fl = clamp(P.flash || 0) * .7, ti = clamp(P.tint || 0), tc = opt.tintCol || [30, 26, 42], al = clamp(P.alpha == null ? 1 : P.alpha), dis = P.dissolve || 0, sil = !!opt.sil;
  const colour = (c, a) => { let r = c & 255, gg = (c >>> 8) & 255, b = (c >>> 16) & 255;
    if (sil) { r = 18; gg = 14; b = 22; }
    if (ti) { r += (tc[0] - r) * ti; gg += (tc[1] - gg) * ti; b += (tc[2] - b) * ti; }
    if (fl) { r += (255 - r) * fl; gg += (250 - gg) * fl; b += (240 - b) * fl; }
    return ((a << 24) | ((b | 0) << 16) | ((gg | 0) << 8) | (r | 0)) >>> 0; };
  const put = (X, Y, c) => { if (X < 0 || Y < 0 || X >= CW || Y >= CH) return; u32[Y * CW + (out.mirror ? CW - 1 - X : X)] = c; };
  if ((P.scatter || 0) > 0) { /* a swarm breaking up: blocks of four pixels skitter outwards and fade */
    const k = P.scatter, cy = g - HH / 2, A2 = Math.round(255 * al * (1 - k * .6)); if (A2 <= 0) return;
    for (let iy = 0; iy < SH; iy++) for (let ix = 0; ix < SW; ix++) { const c = px[iy * SW + ix]; if (!(c >>> 24)) continue;
      const bx = ix >> 2, by = iy >> 2, h = hash(bx, by + 31), ang = Math.atan2((by * 4 + 2) - cy, (bx * 4 + 2) - cx) + (h - .5) * 1.4, sp = (8 + 18 * h) * k;
      const yy = flip ? (src.bb.y0 + y1 + 1) - iy - 1 : iy; put(Math.round(ox + ix + Math.cos(ang) * sp * 1.4), Math.round(oy + yy + Math.sin(ang) * sp * .5 + 3 * k), colour(c, A2)); }
    return; }
  const plain = !sil && !ti && !fl && al >= 1 && !dis, mir = out.mirror;
  const sample = (X, Y, x, y) => { const ix = Math.floor(x), iy = Math.floor(y); if (ix < 0 || iy < 0 || ix >= SW || iy >= SH) return; const c = px[iy * SW + ix], a = c >>> 24; if (!a) return;
    if (dis > 0 && dis > .06 + .62 * ((g - iy) / HH) + .3 * hash(ix, iy)) return;
    u32[Y * CW + (mir ? CW - 1 - X : X)] = plain ? c : colour(c, Math.round(a * al)); };
  if (!rot) {
    /* no rotation: every weight that hangs on the column or the row is worked out once (most frames take this path) */
    const cols = colCache(out, CW), cxs = cols.x, wU = cols.wh, lU = cols.leg, rU = cols.rear, gU = cols.wing, aU = cols.arm, y0b = src.bb.y0;
    for (let X = 0; X < CW; X++) { const x = cx + (X + .5 - ox - cx) / sx, u = (x - x0) / W; cxs[X] = x; wU[X] = sm(u, .45, .85); lU[X] = Math.tanh((u - .5) * 5); rU[X] = 1 - sm(u, .1, .32); gU[X] = Math.min(1, Math.abs(u - .5) * 2.2); aU[X] = sm(u, .55, .8); }
    for (let Y = 0; Y < CH; Y++) {
      let y = Y + .5 - oy; if (flip) y = (y0b + y1 + 1) - y; y = kneel(g - (g - y) / sy);
      const v = (g - y) / HH; if (v < -.2 || v > 1.6) continue;
      const ld = lean * Math.pow(clamp(v, 0, rigid ? 1.4 : 1.3), 1.2);
      if (rigid) { for (let X = 0; X < CW; X++) sample(X, Y, cxs[X] - ld, y); continue; }
      const wV = sm(v, .35, .7), lV = legs ? 1 - sm(v, .1, .3) : 0, rV = sm(v, .2, .5), gV = sm(v, .4, .8), aV = arm ? sm(v, .25, .45) * (1 - sm(v, .85, 1)) : 0;
      for (let X = 0; X < CW; X++) {
        const wh = wU[X] * wV, wt = rU[X] * rV;
        let x = cxs[X] - ld - hx * wh - legs * lU[X] * lV - tx * wt, yy = y - hy * wh - ty * wt + wing * gU[X] * gV;
        if (aV) { const wa = aU[X] * aV; if (wa > 0) { const an = -arm * wa, c2 = Math.cos(an), s2 = Math.sin(an), dx = x - shx, dy = yy - shy; x = shx + c2 * dx - s2 * dy; yy = shy + s2 * dx + c2 * dy; } }
        sample(X, Y, x, yy);
      }
    }
  } else for (let Y = 0; Y < CH; Y++) for (let X = 0; X < CW; X++) {
    let x = X + .5 - ox, y = Y + .5 - oy;
    { const dx = x - pvx, dy = y - pvy; x = pvx + cr * dx - sr * dy; y = pvy + sr * dx + cr * dy; }
    if (flip) y = (src.bb.y0 + y1 + 1) - y;
    x = cx + (x - cx) / sx; y = kneel(g - (g - y) / sy);
    const v = (g - y) / HH;
    if (rigid) x -= lean * Math.pow(clamp(v, 0, 1.4), 1.2);
    else {
      const u = (x - x0) / W; let ddx = lean * Math.pow(clamp(v, 0, 1.3), 1.2), ddy = 0;
      if (hx || hy) { const wh = sm(u, .45, .85) * sm(v, .35, .7); ddx += hx * wh; ddy += hy * wh; }
      if (legs) ddx += legs * Math.tanh((u - .5) * 5) * (1 - sm(v, .1, .3));
      if (tx || ty) { const wt = (1 - sm(u, .1, .32)) * sm(v, .2, .5); ddx += tx * wt; ddy += ty * wt; }
      if (wing) ddy -= wing * Math.min(1, Math.abs(u - .5) * 2.2) * sm(v, .4, .8);
      x -= ddx; y -= ddy;
      if (arm) { const wa = sm(u, .55, .8) * sm(v, .25, .45) * (1 - sm(v, .85, 1)); if (wa > 0) { const an = -arm * wa, c2 = Math.cos(an), s2 = Math.sin(an), dx = x - shx, dy = y - shy; x = shx + c2 * dx - s2 * dy; y = shy + s2 * dx + c2 * dy; } }
    }
    sample(X, Y, x, y);
  }
  /* a spirit's dissolving pixels rise as motes, drifting, and go out */
  if (dis > 0) for (let iy = 0; iy < SH; iy++) for (let ix = 0; ix < SW; ix++) { const c = px[iy * SW + ix]; if (!(c >>> 24)) continue;
    const th = .06 + .62 * ((g - iy) / HH) + .3 * hash(ix, iy), age = dis - th; if (age <= 0 || age > .36 || hash(iy, ix) > .45) continue;
    const r = c & 255, gg = (c >>> 8) & 255, b = (c >>> 16) & 255, m = .55, A2 = Math.round(255 * al * (1 - age / .36));
    put(Math.round(ox + ix + Math.sin(hash(ix + 7, iy) * 6.28 + age * 14) * 2), Math.round(oy + iy - age * HH * 1.6), ((A2 << 24) | (((b + (255 - b) * m) | 0) << 16) | (((gg + (255 - gg) * m) | 0) << 8) | ((r + (255 - r) * m) | 0)) >>> 0); }
};

/* ---------- the hero: arms and the weapon in hand, drawn with the work rig's kit ---------- */
const RIG = () => Q.workRig && Q.workRig.kit;
const RW = 112, RH = 72, OX = 40, OY = 40, BODY_FRONT = 18, BODY_BACK = 4;
const bodyImgs = new Map();
const imgOf = url => { if (!url) return null; let i = bodyImgs.get(url); if (!i) { i = new Image(); i.src = url; bodyImgs.set(url, i); i.onload = () => { M.dirty = true; wake(); }; } return i.complete && i.naturalWidth ? i : null; };
/* a bow, a staff and a crossbow take both hands on the stage; a knife thrower or a wand caster keeps the shield up */
const TWO_HANDS = new Set(['bow', 'staff', 'crossbow']);
const SHOT = new Set(['bow', 'staff', 'throw', 'crossbow', 'wand']);
const weaponInfo = () => { const eq = S().equip || {}, w = eq.weapon && D.ITEMS[eq.weapon], move = CM.heroMove(eq.weapon);
  const wt = !w ? 'sword' : /dagger/.test(w.id) || w.wtype === 'dagger' ? 'dagger' : /hammer/.test(w.id) || w.wtype === 'hammer' ? 'warhammer' : w.id === 'barnacle_cutlass' ? 'cutlass' : w.id === 'greenwood_blade' ? 'axe' : 'sword';
  return { move, wt, col: w ? w.col : null, id: w ? w.id : '', shield: !TWO_HANDS.has(move) && eq.shield && D.ITEMS[eq.shield] ? D.ITEMS[eq.shield].col : null,
    bowLen: w && /long|yew|magic/.test(w.id) ? 30 : 24, orb: w && w.id === 'witch_staff' ? '#b79cff' : '#8fc0ff' }; };
const SPELL_COL = { fire: '#ff8a52', frost: '#9fdcec', storm: '#c8b8ff', aether: '#e2a8ff' };
const spellCol = () => { const el = (Q.fight && Q.fight.lastEl) || D.SPELL_EL[S().spell] || 'storm'; return SPELL_COL[el] || '#c3ace7'; };
const lookKey = () => JSON.stringify(S().look || {}) + '|' + JSON.stringify(S().equip || {});
/* One pixel size (owner, 5 Dec 2026): the hero is the one hand-drawn 72 x 96 figure (js/pixel_hero_fine.js), so the
   composite is drawn at its detail, HERO_DETAIL = 3 art px per hero px, and the arms and the weapon in hand are drawn
   on the same grid (the work rig's kit on a fine sprite). The stage's k is 3 or 6 (CM.heroStageK), so the canvas is
   shown at 1 or 2 page px per art px. Off (the debug switch) it is the small 24 x 32 hero at 1 px per hero px. */
const HERO_DETAIL = A.FINE ? 3 : 1;
const POSTURE_OF = ['stand', 'crouch', 'kneel'];
const bodyUrl = P => Q.heroBattleUrl(S().look, P.step, P.blink, POSTURE_OF[P.crouch | 0] || 'stand');

const comps = A.lru ? A.lru(48 * 1048576) : new Map(); let scratch = null; /* hero composites, least recently used first out: 48 MB holds ~170 frames at 3x detail (336 x 216, about 290 KB each) */
/* the element on the weapon in hand (js/attune.js, js/hand_magic_1.js), along it in art px from the fist: a layer behind
   it and one over it, three frames about five times a second, one still frame under calm */
const HELD = { sword: { u0: 9, u1: 46, w: 3.4 }, dagger: { u0: 6, u1: 21, w: 2.6 }, cutlass: { u0: 9, u1: 42, w: 4 }, warhammer: { u0: -8, u1: 7, w: 5, off: 33 }, axe: { u0: -3, u1: 10, w: 4, off: 44 }, knife: { u0: 3, u1: 14, w: 2.2 }, wand: { u0: 3, u1: 17, w: 2 }, staff: { u0: 56, u1: 88, w: 2.6 }, crossbow: { u0: 6, u1: 30, w: 3 } };
const elFrame = () => (calm() ? 0 : Math.floor(performance.now() / 190) % 3);
const elementOf = (W, P) => { const EH = A.HANDMADE, els = Q.elementsOn(W.id); if (!els.length || !EH || !EH.elementOn) return null; const bow = W.move === 'bow', h = W.bowLen * 1.5, b = P.draw > .5 ? 10 : 6;
  const S = bow ? { u0: -h * .92, u1: h * .92, w: 2.2, bend: u => -b * (u / h) ** 2 } : HELD[W.move === 'throw' ? 'knife' : HELD[W.move] ? W.move : W.wt] || HELD.sword, t = elFrame();
  return { key: els.join('.') + t, draw: (g, B, a, front) => { if (g.hand) g.hand((q, C) => { const o = C(B), r = a * Math.PI / 180, at = S.off ? [o[0] + Math.cos(r) * S.off, o[1] + Math.sin(r) * S.off] : o; return EH.elementSpans(S, els).flatMap(([e, s]) => EH.elementOn(q, at, S.off ? a + 90 : a, s, e, t, front)); }); } }; };
const composite = (P, W) => {
  const K = RIG(); if (!K) return null; const body = imgOf(bodyUrl(P)); if (!body) return null;
  const q = (v, s) => Math.round(v / s), EO = elementOf(W, P), held = (g, B, draw) => { if (EO) EO.draw(g, B, P.a, false); const r = draw(); if (EO) EO.draw(g, B, P.a, true); return r; };
  const key = [lookKey(), EO ? EO.key : '', W.move, q(P.hx, .5), q(P.hy, .5), q(P.a, 3), q(P.nx, .5), q(P.ny, .5), P.step, P.crouch, P.draw > .5 ? 1 : 0, q(P.glow, .25), P.smear > .5 ? 1 : 0, P.mouth > .5 ? 1 : 0, P.shield > .5 ? 1 : 0, P.arrow > .5 ? 1 : 0, P.blink ? 1 : 0, W.move === 'staff' || W.move === 'wand' ? spellCol() : ''].join('|');
  let c = comps.get(key); if (c) return c;
  const { layer, arm, TOOL, bowDraw, at, lookFor, PAL } = K, Spr = (w, h) => A.fineSpr(w, h, HERO_DETAIL), ramp = K.ramp || A.ramp, look = lookFor(S().look);
  /* trails and glows go on layers of their own, so the finish that the arms and the weapon take leaves them pale and bright */
  const g = { front: layer(Spr(RW, RH)), back: layer(Spr(RW, RH)), fxb: layer(Spr(RW, RH)), fxf: layer(Spr(RW, RH)) }, dy = P.crouch >= 2 ? 6 : P.crouch >= 1 ? 3 : 0, H = [P.hx, P.hy], N = [P.nx, P.ny];
  const metal = ramp(W.col || '#cdd5dc', { gl: .75 });
  if (W.move === 'bow') {
    const drawn = P.draw > .5, wood = ramp(W.col || '#9b6a3e');
    held(g.front, N, () => bowDraw(g.front, N, P.a, W.bowLen, wood, drawn ? [P.hx + 1, P.hy] : null));
    if (P.arrow > .5) { const from = drawn ? [P.hx + 1, P.hy] : [N[0] - 6, N[1] - 1], to = drawn ? at(from, 0, 14) : [N[0] + 7, N[1] - 1]; g.front.line(from, to, ramp('#c8a070')); g.front.fix(to, '#c7d2cd'); }
    arm(g.front, 'near', N, look, dy); arm(g.back, 'far', H, look, dy);
  } else if (W.move === 'crossbow') {
    /* both hands on it: the trigger hand at the grip behind the body, the near hand under the fore-stock */
    held(g.back, H, () => TOOL.crossbow(g.back, H, P.a, ramp(W.col || '#9b6a3e'), { spanned: P.draw > .5 || P.arrow > .5, bolt: P.arrow > .5 }));
    arm(g.back, 'far', H, look, dy); arm(g.front, 'near', N, look, dy);
  } else if (W.move === 'throw' || W.move === 'wand') {
    /* one hand: a knife (until it is thrown) or a wand in the right hand, the shield (if any) on the near arm */
    if (W.move === 'throw') { if (P.arrow > .5) held(g.back, H, () => TOOL.knife(g.back, H, P.a, metal)); }
    else { const tip = held(g.back, H, () => TOOL.wand(g.back, H, P.a, ramp(W.col || '#a07a4f'), ramp(spellCol(), { gl: .85 })));
      if (P.glow > .05) { const sc = ramp(spellCol(), { gl: .9 }), r = .6 + P.glow * 1.4; g.fxf.ell(tip, r, r, sc); if (P.glow > .5) for (const [i, j] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) g.fxf.fix([tip[0] + i * P.glow, tip[1] + j * P.glow], '#ffffff'); } }
    if (P.smear > .5) { const col = ramp('#f4ecd4'), dim = ramp('#b8b0a0'); for (let d = 8; d <= 56; d += 8) g.fxb.fix(at(H, P.a - d, 6), d > 32 ? dim.base : col.base); }
    arm(g.back, 'far', H, look, dy);
    if (W.shield) { const m = ramp(W.shield, { gl: .7 }), sx = P.nx - 2 + P.shield * 2, sy = P.ny - 6 - P.shield * 2; g.front.poly([[sx, sy], [sx + 4, sy], [sx + 4, sy + 8], [sx + 2, sy + 11], [sx, sy + 8]], m); g.front.fix([sx, sy], m.gl); }
    if (P.mouth > .5) { const it = D.ITEMS[M.food] || {}; g.front.rect([P.nx - 1, P.ny - 2], 3, 2, ramp(it.col || '#c08a4a')); }
    arm(g.front, 'near', N, look, dy);
  } else if (W.move === 'staff') {
    const B = at(H, P.a, -9), orb = ramp(W.orb, { gl: .85 }); held(g.back, B, () => TOOL.staff(g.back, B, P.a, orb));
    const tip = at(B, P.a, 29);
    if (P.glow > .05) { const sc = ramp(spellCol(), { gl: .9 }), r = .8 + P.glow * 1.8; g.fxf.ell(tip, r, r, sc); if (P.glow > .5) for (const [i, j] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) g.fxf.fix([tip[0] + i * P.glow, tip[1] + j * P.glow], '#ffffff'); }
    arm(g.back, 'far', H, look, dy); arm(g.front, 'near', N, look, dy);
  } else {
    const L = W.wt === 'dagger' ? 7.5 : W.wt === 'warhammer' ? 12 : 16;
    /* the blade's trail through the swing: a pale arc behind the edge (a thrust leaves a straight streak) */
    if (P.smear > .5) { const col = ramp('#f4ecd4'), dim = ramp('#b8b0a0');
      if (W.move === 'stab') { for (let u = -9; u < 0; u++) g.fxb.fix(at(H, P.a, L + u, 0), u < -5 ? dim.base : col.base); }
      else for (let d = 8; d <= 74; d += 6) { const a2 = P.a - d; g.fxb.fix(at(H, a2, L - 1), d > 40 ? dim.base : col.base); g.fxb.fix(at(H, a2, L - 2.5), d > 30 ? dim.base : col.lo); } }
    held(g.back, H, () => (TOOL[W.wt] || TOOL.sword)(g.back, H, P.a, metal)); arm(g.back, 'far', H, look, dy);
    if (W.shield) { const m = ramp(W.shield, { gl: .7 }), sx = P.nx - 2 + P.shield * 2, sy = P.ny - 6 - P.shield * 2; g.front.poly([[sx, sy], [sx + 4, sy], [sx + 4, sy + 8], [sx + 2, sy + 11], [sx, sy + 8]], m); g.front.fix([sx, sy], m.gl); }
    if (P.mouth > .5) { const it = D.ITEMS[M.food] || {}; g.front.rect([P.nx - 1, P.ny - 2], 3, 2, ramp(it.col || '#c08a4a')); }
    arm(g.front, 'near', N, look, dy);
  }
  if (W.move === 'crossbow' && P.mouth > .5) { const it = D.ITEMS[M.food] || {}; g.front.rect([P.nx - 1, P.ny - 2], 3, 2, ramp(it.col || '#c08a4a')); }
  if (W.move === 'staff' && P.mouth > .5) { const it = D.ITEMS[M.food] || {}; g.front.rect([P.nx - 1, P.ny - 2], 3, 2, ramp(it.col || '#c08a4a')); }
  if (W.move === 'bow' && P.mouth > .5) { const it = D.ITEMS[M.food] || {}; g.front.rect([P.hx - 1, P.hy - 2], 3, 2, ramp(it.col || '#c08a4a')); }
  if (!scratch) { scratch = document.createElement('canvas'); scratch.width = RW * HERO_DETAIL; scratch.height = RH * HERO_DETAIL; }
  const x = scratch.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingEnabled = false;
  x.clearRect(0, 0, scratch.width, scratch.height);
  const cv = l => A.toCanvas(l.spr.big || l.spr), fin = l => (A.finishCanvas && !(A.HANDMADE && A.HANDMADE.HERO) ? A.finishCanvas(cv(l), 1, { keepThin: true }) : cv(l));
  if (P.smear > .5) x.drawImage(cv(g.fxb), 0, 0);
  x.drawImage(fin(g.back), 0, 0);
  x.drawImage(body, OX * HERO_DETAIL, OY * HERO_DETAIL, 24 * HERO_DETAIL, 32 * HERO_DETAIL); /* the body at its own size (a crouch or a kneel is its own drawing) */
  if (P.glow > .05) x.drawImage(cv(g.fxf), 0, 0);
  x.drawImage(fin(g.front), 0, 0);
  c = fromCanvas(scratch); c.bb = { x0: (OX + BODY_BACK) * HERO_DETAIL, y0: OY * HERO_DETAIL, x1: (OX + BODY_FRONT) * HERO_DETAIL, y1: (OY + 32) * HERO_DETAIL - 1 }; c.key = key;
  comps.set(key, c); return c;
};
/* where the weapon is in the hero's body coordinates (the arrow's nock, the staff's head) */
const launchOf = (P, W) => { const K = RIG(); if (!K) return [20, 16]; if (W.move === 'bow') return [P.nx + 2, P.ny - 1];
  if (W.move === 'crossbow') return K.at([P.hx, P.hy], P.a, 11); if (W.move === 'throw') return K.at([P.hx, P.hy], P.a, 3); if (W.move === 'wand') return K.at([P.hx, P.hy], P.a, 6); if (W.move === 'staff') { const B = K.at([P.hx, P.hy], P.a, -9); return K.at(B, P.a, 29); } return [P.hx + 10, P.hy]; };

/* ---------- the fighters ---------- */
const fighter = role => ({ role, cur: { state: 'idle', t0: pnow(), o: {} }, queue: [], blend: null, frozen: null, key: '', el: null, ready: false, last: null, lastT: 0 });
const F = { hero: fighter('hero'), foe: fighter('foe') };
M.fighters = F;
const ENDLESS = new Set(['idle', 'track', 'telegraph', 'dead']);
const lenOf = (f, c) => {
  if (f.role === 'hero') { const H = T.hero, mv = f.move || 'slash';
    return { windup: CM.heroLen(mv), attack: CM.heroLen(mv), recover: CM.heroLen(mv), flinch: H.flinch, stagger: H.stagger, dodge: H.dodge, block: H.block, eat: H.eat.total, victory: c.o.boss ? H.victory * 1.4 : H.victory, defeat: H.defeat, retreat: H.retreat, approach: H.approach }[c.state] || 0; }
  return CM.stateLen(f.arch || 'biped', c.state, f.tier || 'normal') || 0; };
const LOCKED = new Set(['death', 'dead', 'defeat']);
const begin = (f, state, at, o = {}) => {
  const c = f.cur; if (LOCKED.has(c.state) && !o.revive) return false;
  if (f.last && !calm()) f.blend = { from: f.last, t0: at, ms: (o.blend != null ? o.blend : BLEND) * 1000 }; else f.blend = null;
  if (f.role === 'foe' && (state === 'death' || state === 'approach')) f.seenAt = null;
  if (f.role === 'foe' && state === 'approach') f.el?.classList.remove('cm-gone');
  f.cur = { state, t0: at, o }; f.frozen = null; f.key = ''; note({ who: f.role, state, id: f.id || '' }); return true; };
/* a state starts at its moment by the clock the hit numbers use (a timer), not at the next frame, so a flinch and its
   number always share the frame they first appear on */
const promote = (f, now) => {
  while (f.queue.length && f.queue[0].at <= now + 1) {
    const q = f.queue[0];
    // A slow frame can cover the entire walk-in. Count visible time from an actual
    // paint, never from the scheduled spawn. Only the presentation waits.
    if (q.state === 'death' && f.el?.isConnected && !calm() && live() && now - q.at < 1500 &&
        (!f.seenAt || now - f.seenAt < 320)) return;
    f.queue.shift();
    if (now - q.at > 2500 && !LOCKED.has(q.state)) continue;
    begin(f, q.state, q.state === 'death' ? now : q.at, q.o);
  }
};
const schedule = (f, state, at, o = {}) => { f.queue.push({ state, at, o }); f.queue.sort((a, b) => a.at - b.at); setTimeout(() => { promote(f, pnow()); wake(); }, Math.max(0, at - pnow())); };
const poseFor = (f, state, t, o) => {
  if (f.role === 'hero') return CM.heroPose(f.move || 'slash', state, t, Object.assign({ shield: !!(f.W && f.W.shield), lunge: f.lunge }, o));
  return CM.creaturePose(f.arch || 'biped', state, t, Object.assign({ tier: f.tier, times: f.times, reach: f.reach, kind: f.kind, idleT: state === 'idle' ? Math.floor(pnow() / 1000 * IDLE_FPS) / IDLE_FPS : null, from: f.from, hover: f.hover }, o)); };
const stillFor = (f, state) => f.role === 'hero' ? CM.heroStill(f.move || 'slash', state) : CM.stillAt(f.arch || 'biped', state, f.tier || 'normal');
const NUM_H = ['hx', 'hy', 'a', 'nx', 'ny', 'x', 'y', 'lean', 'rot', 'sy', 'draw', 'glow', 'flash', 'tint', 'mouth', 'shield', 'arrow', 'smear'];
const NUM_C = Object.keys(CM.ZERO);
const mixPose = (a, b, k, hero) => { const o = Object.assign({}, b); for (const n of hero ? NUM_H : NUM_C) if (typeof a[n] === 'number' && typeof b[n] === 'number') o[n] = a[n] + (b[n] - a[n]) * k; return o; };

/* one fighter, one frame: start what is due, end what is done, find the pose, blend into it, show it */
const step = (f, now) => {
  promote(f, now);
  let c = f.cur, t;
  if (f.frozen) { if (now < f.frozen.until) t = f.frozen.t; else { c.t0 += f.frozen.ms; f.frozen = null; } }
  if (t == null) t = Math.max(0, (now - c.t0) / 1000) * (c.o.k || 1); /* o.k: a state played quicker (a walk-in hurried to meet the blow) */
  const len = lenOf(f, c);
  if (!ENDLESS.has(c.state) && len > 0 && t >= len) {
    const next = c.state === 'death' ? 'dead' : c.state === 'defeat' ? null : (f.role === 'hero' && Q.fight && Q.fight.tracking > 0) ? 'track' : 'idle';
    if (next) { const was = c.state; begin(f, next, c.t0 + len * 1000 / (c.o.k || 1), { revive: was === 'death', blend: next === 'dead' ? 0 : BLEND }); c = f.cur; t = Math.max(0, (now - c.t0) / 1000); }
    else t = len;
  }
  const fz = M.freeze && M.freeze[f.role];
  let P;
  if (fz) P = poseFor(f, fz.state, fz.t, fz.o || {});
  else if (calm()) P = poseFor(f, c.state, stillFor(f, c.state), c.o);
  else { P = poseFor(f, c.state, c.state === 'idle' || c.state === 'track' ? Math.floor(t * IDLE_FPS) / IDLE_FPS : t, c.o); if (f.blend) { const k = (now - f.blend.t0) / f.blend.ms; if (k >= 1 || k < 0) f.blend = null; else P = mixPose(f.blend.from, P, CM.EASE.io(clamp(k)), f.role === 'hero'); } }
  if (f.role === 'hero') { if (!fz && !calm() && (c.state === 'idle' || c.state === 'track') && f.blinkUntil > now) P.blink = 1; }
  f.last = P; f.lastT = t; return P;
};

/* ---------- the DOM: one fighter box, its shadow, a root that moves, a canvas that is drawn ---------- */
/* the stage inside #view, from a live list the browser keeps current: a frame never searches the page */
let viewEl = null, arenas = null;
const arenaEl = () => { const v = document.getElementById('view'); if (v !== viewEl) { viewEl = v; arenas = v ? v.getElementsByClassName('encounter-arena') : null; } return (arenas && arenas[0]) || null; };
/* the stage's scale: the stylesheet's --k for the window and the camera, snapped to a whole multiple of the 72 x 96
   hero (3 or 6: the hero's art pixel is 1 or 2 page px; CM.heroStageK) and written back on the arena so the CSS sizes agree */
const kOf = arena => { if (!A.FINE) return Math.max(2, 2 * Math.round((parseFloat(getComputedStyle(arena).getPropertyValue('--k')) || 4) / 2));
  arena.style.removeProperty('--k'); const css = parseFloat(getComputedStyle(arena).getPropertyValue('--k')) || 4, k = CM.heroStageK(css);
  arena.style.setProperty('--k', String(k)); arena.dataset.cssK = String(css); return k; };
const setVars = (el, o) => { for (const k in o) el.style.setProperty('--cm-' + k, o[k]); };
const heroHtml = () => { const base = bodyUrl({});
  return `<span class="px-hero cm-fighter cm-hero" role="img" aria-label="Your equipped hero" data-move="${CM.heroMove((S().equip || {}).weapon)}"><span class="cm-shadow" aria-hidden="true"></span><span class="cm-root"><canvas class="cm-px" width="${RW}" height="${RH}" aria-hidden="true"></canvas><img class="pxa cm-fallback" src="${base}" width="24" height="32" alt="" draggable="false" style="left:0!important;width:calc(24px * var(--cm-k,3))!important;height:calc(32px * var(--cm-k,3))!important"></span></span>`; };
const foeHtml = (m, known = true) => { const a = CM.archetypeOf(m, D), url = foeUrl(m.id), nm = known ? m.name : 'Unknown creature';
  return `<span class="px-foe cm-fighter cm-foe" role="img" aria-label="${Q.esc(nm)} ready for battle" data-creature="${m.id}" data-arch="${a.arch}" data-tier="${a.tier}"${known ? '' : ' data-sil="1"'}><span class="cm-shadow" aria-hidden="true"></span><span class="cm-root"><canvas class="cm-px" aria-hidden="true"></canvas><img class="pxa cm-fallback ${known ? '' : 'sil'}" src="${url}" alt="${Q.esc(nm)}" draggable="false"></span></span>`; };
Q.battleHero = heroHtml; Q.battleFoe = foeHtml;
const setupOut = (f, cw, ch, ox, oy, mirror) => { const cv = f.el.querySelector('canvas.cm-px'); if (!cv) return; if (cv.width !== cw) cv.width = cw; if (cv.height !== ch) cv.height = ch;
  const x = cv.getContext('2d'); f.out = { cv, x, cw, ch, ox, oy, mirror, img: x.createImageData(cw, ch) }; f.out.u32 = new Uint32Array(f.out.img.data.buffer); f.key = ''; };
const bindHero = (el, arena) => { const f = F.hero; f.el = el; f.arena = arena; f.k = kOf(arena);
  f.W = weaponInfo(); f.move = f.W.move; f.lunge = Math.max(2, T.gap.melee - 4);
  el.closest('.avatar') && el.closest('.avatar').classList.add('cm-on');
  setVars(el, { k: f.k, w: 24, h: 32, l: -OX, b: -(RH - OY - 32), cw: RW, ch: RH, sw: 15, sl: BODY_BACK - 1 });
  setupOut(f, RW * HERO_DETAIL, RH * HERO_DETAIL, 0, 0, false); f.ready = true; M.relayout = true; };
const bindFoe = (el, arena) => {
  const f = F.foe, id = el.dataset.creature, m = D.MON[id]; f.el = el; f.arena = arena;
  if (f.id !== id) { f.seenAt = null; /* a new creature: its own body, size and timings */
    const a = CM.archetypeOf(m, D); Object.assign(f, { id, m, arch: a.arch, tier: a.tier, times: CM.timesOf(a.arch, a.tier), kind: CM.attackKind(m, a.arch), blocker: CM.BLOCKERS.test(id + ' ' + (m && m.name)) || a.arch === 'giant', size: Q.realSize('creature', id) });
    f.close = CM.closeUp(m, f.size);
    f.cur = { state: 'idle', t0: pnow(), o: {} }; f.queue = []; f.blend = null; f.frozen = null; f.last = null;
    if (Q.fight && Q.fight.id === id && !calm()) { if (Q.fight.tracking > 0) f.waitTrack = true; else if (M.comeIn) begin(f, 'approach', pnow(), { revive: true, blend: 0 }); } }
  el.closest('.avatar') && el.closest('.avatar').classList.add('cm-on');
  /* the camera: an ordinary creature is fought in close-up (css: .encounter-arena.cx-close, one --k step larger) */
  if (arena.classList.contains('cx-close') !== !!f.close) { arena.classList.toggle('cx-close', !!f.close); M.relayout = true; }
  f.sil = !!el.dataset.sil; f.ready = false;
  const src = loadSrc(foeUrl(id)); const go = () => { if (f.el !== el) return; f.src = src; sizeFoe(f); f.ready = true; M.relayout = true; M.dirty = true; wake(); };
  if (src.ready) go(); else src.wait.push(go); };
/* the creature's whole-number scale by its real size beside the hero; the canvas has room to lean, hop and fall.
   Bosses, mini-bosses and tower floors stand their exact height (owner, 13 Dec 2026): their scale f.s is Fd x unit with
   a fractional detail Fd (CM.foeDetail), and their drawing is painted at that detail, so one art pixel is still `unit`
   page px, the hero's. */
const sizeFoe = f => {
  const src = f.src, { x0, y0, x1, y1 } = src.bb, W = x1 - x0 + 1, HH = y1 - y0 + 1, k = kOf(f.arena), Z = Q.zoom || 1;
  const arH = f.arena.getBoundingClientRect().height / Z || 500;
  const maxPx = arH * (1.06), exact = !!(A.FINE && A.fineUrl && CM.exactTier(f.m));
  f.s = Q.stageScale({ real: f.size.h, len: f.size.l, drawn: HH, drawnW: W, heroDrawn: 31, heroK: k, maxPx, min: f.close ? k * CM.CLOSE.floor : 0, exact });
  const unit = A.FINE ? CM.pixelUnit(k) : 1; let Fd, rows = 0, tk = '';
  /* the measure that sets its size: its height, or its length for a long, low creature (DQ.stageScale's rule) */
  const ppm = 31 * k / 1.83, byLen = !!(f.size.l && .85 * f.size.l / W > f.size.h / HH);
  if (exact) { rows = f.s * (byLen ? W : HH) / unit; /* the art pixels it should measure */ tk = f.id + '@' + CM.foeDetail(f.s, k, HH, maxPx); Fd = CM.foeDetail(f.s * (TRIM.get(tk) || 1), k, HH, maxPx); f.s = Fd * unit; } /* its drawing's detail: a 32nd of a design pixel, one art px = `unit` page px */
  else { if (A.FINE) f.s = CM.snapFoeScale(f.s, k, HH, maxPx); /* a whole multiple of the hero's art pixel */ Fd = Math.max(1, Math.round(f.s / unit)); }
  const rear = HH + 4, front = Math.ceil(W * .45) + 6, top = Math.ceil(HH * .7) + 4, cw = rear + W + front, ch = top + HH + 2, ox = rear - x0, oy = top - y0;
  /* box = the drawing's own outline; the canvas, mirrored to face the hero, around it */
  setVars(f.el, { k: f.s, w: W, h: HH, l: -(cw - (ox + x1 + 1)), b: -(ch - (oy + y1 + 1)), cw, ch, sw: Math.max(6, W * .85), sl: W * .075 });
  for (const n of FINE_VARS) f.el.style.removeProperty('--cm-' + n);
  setupOut(f, cw, ch, ox, oy, true); f.F = 0; f.fsrc = null; f.fwait = 0;
  /* fine detail: the same drawing at the creature's own stage scale, warped at that detail, shown 1:1 */
  const fu = A.FINE && Fd !== 1 ? fineFoeUrl(f.id, Fd) : null;
  /* a fractional scale is never shown in the coarse drawing (its pixels would be uneven): the creature waits for its
     painted drawing however long a busy machine takes to decode it, and falls back to the coarse one only if it fails */
  const gen = f.gen = (f.gen || 0) + 1; /* a later sizing (a resize, the trim below) wins over a drawing still loading */
  if (fu) { const fs = loadSrc(fu); if (!Number.isInteger(Fd)) f.fwait = fs; const go = () => { if (F.foe !== f || !f.el || !f.src || f.gen !== gen) return; f.fwait = 0; M.dirty = true; wake();
    if (!fs.ready || fs.w !== Math.ceil(f.src.w * Fd - .5)) return; /* only when it is the same drawing */
    /* a fine drawing's outline is one fine pixel, not one design pixel, so it comes out a row or two shorter than the
       design times its detail: measured once per creature, the detail is trimmed by that and the drawing painted again */
    if (exact && !TRIM.has(tk)) { const got = byLen ? fs.bb.x1 - fs.bb.x0 + 1 : fs.bb.y1 - fs.bb.y0 + 1, t = got > 0 ? (Fd * (byLen ? W : HH)) / got : 1; TRIM.set(tk, t);
      if (Math.abs(rows - got) > .75 && CM.foeDetail(f.s * t, k, HH, maxPx) !== Fd) { sizeFoe(f); return; } }
    f.fsrc = fs; f.F = Fd;
    if (Number.isInteger(Fd)) { setupOut(f, cw * Fd, ch * Fd, ox * Fd, oy * Fd, true); return; } /* (the fine vars were cleared above) */
    /* a fractional detail: the canvas is laid out in the fine drawing's own pixels (whole numbers) around its own
       outline, the same margins, its foot on the box's floor and its front at the box's front; shown at `unit` page px */
    const b = fs.bb, Wf = b.x1 - b.x0 + 1, Hf = b.y1 - b.y0 + 1, rf = Math.round(rear * Fd), ff = Math.round(front * Fd), tf = Math.round(top * Fd), bf = Math.max(1, Math.round(2 * Fd));
    const cwf = rf + Wf + ff, chf = tf + Hf + bf, oxf = rf - b.x0, oyf = tf - b.y0;
    setVars(f.el, { pk: unit, pl: -(cwf - (oxf + b.x1 + 1)), pb: -bf, pcw: cwf, pch: chf });
    setupOut(f, cwf, chf, oxf, oyf, true); };
    if (fs.ready) go(); else fs.wait.push(go); }
  f.reach = null; f.from = Math.round(150 / f.s);
  /* fliers keep to the air at about chest height (big ones lower), spirits drift a hand above the ground */
  const hm = f.arch === 'flier' ? clamp(1.25 - .45 * f.size.h, .1, 1) : f.arch === 'spirit' ? .25 : 0; f.hover = hm * ppm / f.s;
};
/* the canvas's own layout at a fractional detail (css/hearthside.css, Combat motion): page px an art px and the canvas
   offsets and size in art px; absent, the canvas follows the box's --cm-k */
const FINE_VARS = ['pk', 'pl', 'pb', 'pcw', 'pch'];
/* per creature: how much finer its painted drawing must be to stand its rows (sizeFoe), learned from its first painting */
const TRIM = new Map();

/* ---------- placing the fighters: facing each other across a real gap, centred, a huge boss cropped at its back ---------- */
const layout = () => {
  const h = F.hero, f = F.foe, arena = (h.el || f.el) && (h.arena || f.arena); if (!arena || !arena.isConnected) return; M.relayout = false;
  const Z = Q.zoom || 1, ar = arena.getBoundingClientRect(), k = kOf(arena); if (!ar.width) return;
  if (h.el && h.k !== k) { h.k = k; setVars(h.el, { k }); }
  if (f.el && f.src && f.ready && f.k0 !== k) { f.k0 = k; sizeFoe(f); }
  const side = el => el && el.closest('.side'), mv = h.move || 'slash', gapH = mv === 'bow' || mv === 'throw' || mv === 'crossbow' ? T.gap.ranged : mv === 'staff' || mv === 'wand' ? T.gap.magic : T.gap.melee;
  const L = ar.left / Z, R = ar.right / Z, mid = (L + R) / 2, gap = gapH * k;
  const hs = side(h.el), fs = side(f.el), hb = h.el && h.el.getBoundingClientRect(), fb = f.el && f.ready && f.el.getBoundingClientRect();
  const curX = s => s ? parseFloat(s.style.getPropertyValue('--cm-x')) || 0 : 0;
  const heroFront0 = hb ? hb.left / Z - curX(hs) + BODY_FRONT * k : mid - gap / 2, foeFront0 = fb ? fb.left / Z - curX(fs) : mid + gap / 2, foeW = fb ? fb.width / Z : 0;
  let heroFront = mid - gap / 2, bias = 0;
  const over = heroFront + gap + foeW - (R - 10); if (over > 0) { const room = heroFront - BODY_FRONT * k - (L + (document.querySelector('#view .encounter-arena .battle-companion') ? 26 * k : 14)); bias = Math.min(over, Math.max(0, room)); }
  heroFront -= bias; const foeFront = heroFront + gap;
  if (hs) hs.style.setProperty('--cm-x', Math.round(heroFront - heroFront0) + 'px');
  if (fs && fb) fs.style.setProperty('--cm-x', Math.round(foeFront - foeFront0) + 'px');
  if (fs && fb) fs.style.setProperty('--cm-top', Math.round(Math.min(fb.height / Z, ar.height / Z - 90)) + 'px');
  if (hs && hb) hs.style.setProperty('--cm-top', Math.round(hb.height / Z) + 'px');
  /* the gap the creature closes to strike: its front to the hero's, less a pixel of contact, in its own pixels */
  if (f.s) f.reach = Math.max(2, (gap - 2 * k) / f.s);
  M.geom = { k, gap, heroFront, foeFront, foeS: f.s || 0, arenaL: L, arenaR: R };
  /* the companion stands just behind the hero, on the same ground */
  const comp = arena.querySelector('.battle-companion'); if (comp && hb) { const img = comp.querySelector('img'), id = Q.beastActive && Q.beastActive(), real = id && Q.realSize ? Q.realSize('beast', id).h : .8, sz = 32 * Q.stageScale({ real: Math.min(real, 1.4), drawn: 26, heroK: k });
    if (img) { img.style.width = img.style.height = sz + 'px'; img.style.maxWidth = img.style.maxHeight = 'none'; }
    comp.style.left = Math.round(heroFront - (BODY_FRONT - BODY_BACK) * k - sz - 4 - L) + 'px'; comp.classList.add('placed', 'cm-placed'); }
};
addEventListener('resize', () => { M.relayout = true; wake(); });

/* ---------- drawing ---------- */
const kq = (P, n, s) => Math.round((P[n] || 0) / s);
const drawHero = (f, P) => { const comp = composite(P, f.W); if (!comp || !f.out) return;
  const key = comp.key + '#' + kq(P, 'lean', .5) + ',' + kq(P, 'sy', .02) + ',' + kq(P, 'rot', 3) + ',' + kq(P, 'flash', .15) + ',' + kq(P, 'tint', .15);
  if (key === f.key) return; f.key = key; M.stats.draws++;
  render(comp, { lean: P.lean * HERO_DETAIL, sx: 1, sy: P.sy || 1, rot: P.rot, piv: -1, flash: P.flash, tint: P.tint }, f.out, { rigid: true, tintCol: [200, 40, 44], pivBack: (OX + 7) * HERO_DETAIL });
  f.out.x.putImageData(f.out.img, 0, 0); if (!f.el.classList.contains('cm-ready')) f.el.classList.add('cm-ready'); };
const drawFoe = (f, P) => { if (!f.src || !f.out) return;
  const key = ['lean', 'hx', 'hy', 'legs', 'tx', 'ty', 'wing', 'kneel'].map(n => kq(P, n, .5)).join(',') + '|' + kq(P, 'sx', .02) + ',' + kq(P, 'sy', .02) + ',' + kq(P, 'arm', 2) + ',' + kq(P, 'rot', 2) + ',' + (P.piv || 0) + ',' + (P.flip > .5 ? 1 : 0) + ',' + kq(P, 'alpha', .05) + ',' + kq(P, 'flash', .12) + ',' + kq(P, 'tint', .05) + ',' + kq(P, 'dissolve', .015) + ',' + kq(P, 'scatter', .015) + (f.sil ? 's' : '');
  if (f.fwait && !f.fsrc) { if (!f.fwait.failed) return; f.fwait = 0; } /* its painted drawing is on its way (sizeFoe) */
  if (key === f.key) return; f.key = key; M.stats.draws++;
  if (f.F && f.F !== 1 && f.fsrc) { const Fk = f.F, Q2 = Object.assign({}, P); for (const n of ['lean', 'hx', 'hy', 'legs', 'tx', 'ty', 'wing']) if (Q2[n]) Q2[n] *= Fk; render(f.fsrc, Q2, f.out, { sil: f.sil }); }
  else render(f.src, P, f.out, { sil: f.sil }); f.out.x.putImageData(f.out.img, 0, 0); if (!f.el.classList.contains('cm-ready')) f.el.classList.add('cm-ready'); };
/* fine detail: the warp's cost per drawn frame (ms), for the hero and the creature on the stage now (tests, docs) */
M.bench = (n = 60) => { const out = {}, h = F.hero, f = F.foe;
  if (h.out && h.last) { const t0 = performance.now(); for (let i = 0; i < n; i++) { h.key = ''; drawHero(h, Object.assign({}, h.last, { lean: (i % 5) * .5 })); } out.hero = +((performance.now() - t0) / n).toFixed(2); out.heroPx = h.out.cw * h.out.ch; }
  if (f.out && f.src) { const P = Object.assign({}, CM.ZERO); const t0 = performance.now(); for (let i = 0; i < n; i++) { f.key = ''; drawFoe(f, Object.assign({}, P, { lean: (i % 5) * .5, hx: (i % 3) * .5 })); } out.foe = +((performance.now() - t0) / n).toFixed(2); out.foePx = f.out.cw * f.out.ch; out.F = f.F || 1; }
  return out; };
/* root movement and the contact shadow: continuous, sub-pixel, transform only */
const place = (f, P, k) => { const root = f.el.querySelector('.cm-root'), sh = f.el.querySelector('.cm-shadow'); if (!root) return;
  const dir = f.role === 'hero' ? 1 : -1, x = (P.x || 0) * k * dir, y = (P.y || 0) * k;
  root.style.translate = `${x.toFixed(2)}px ${(-y).toFixed(2)}px`;
  /* a body that tips over lies beside where it stood: the shadow slides under it and stretches to its length */
  let lx = 0, lw = 1; const bb = f.role === 'hero' ? { W: BODY_FRONT - BODY_BACK, H: 32 } : f.src && { W: f.src.bb.x1 - f.src.bb.x0 + 1, H: f.src.bb.y1 - f.src.bb.y0 + 1 };
  if (bb && P.rot) { const sn = Math.sin(Math.abs(P.rot) * Math.PI / 180), back = (P.rot > 0 ? 1 : -1), piv = f.role === 'hero' ? -1 : (P.piv || 0);
    const shift = piv < -.5 ? (bb.H / 2 + bb.W / 2) : piv > .5 ? (bb.H / 2 - bb.W / 2) : bb.H / 2; lx = -back * shift * sn * k * dir; lw = 1 + (bb.H / bb.W - 1) * sn * .9; }
  if (sh) { const air = clamp(1 - y / (40 * k) * .9, .35, 1), w = (P.shadow == null ? 1 : P.shadow) * air; sh.style.translate = `${(x + lx).toFixed(2)}px 0`; sh.style.scale = `${(w * lw).toFixed(3)} ${w.toFixed(3)}`; sh.style.opacity = (clamp(P.alpha == null ? 1 : P.alpha) * (.6 + .4 * air)).toFixed(2); } };

/* ---------- effects inside the stage picture: sparks, dust, motes of healing, the arrow and the bolt ---------- */
const fx = { parts: [], shots: [], cv: null, x: null, k: 5, w: 0, h: 0, live: false };
const fxCanvas = arena => { if (fx.cv && fx.cv.isConnected && fx.cv.parentElement === arena) return fx.cv;
  const c = document.createElement('canvas'); c.className = 'cm-fx'; c.setAttribute('aria-hidden', 'true'); arena.appendChild(c); fx.cv = c; fx.x = c.getContext('2d'); fx.w = 0; return c; };
const fxSize = arena => { const Z = Q.zoom || 1, r = arena.getBoundingClientRect(), k = kOf(arena), w = Math.ceil(r.width / Z / k), h = Math.ceil(r.height / Z / k);
  if (w !== fx.w || h !== fx.h || k !== fx.k) { fx.w = w; fx.h = h; fx.k = k; fx.cv.width = w; fx.cv.height = h; fx.cv.style.width = w * k + 'px'; fx.cv.style.height = h * k + 'px'; } fx.L = r.left / Z; fx.T = r.top / Z; };
/* a page point (CSS px at zoom 1) into the effects canvas' pixels */
const toFx = (x, y) => { const a = fx.cv && fx.cv.parentElement; if (a) { const Z = Q.zoom || 1, r = a.getBoundingClientRect(); fx.L = r.left / Z; fx.T = r.top / Z; } /* read now: the page may have moved */
  return [(x - fx.L) / fx.k, (y - fx.T) / fx.k]; };
let fxSeed = 1;
const burst = (x, y, cols, n, o = {}) => { if (calm() || quiet()) return; const t0 = pnow(), s = fxSeed++;
  for (let i = 0; i < n; i++) { const h = hash(s, i), h2 = hash(i, s + 9), ang = (o.dir != null ? o.dir : -Math.PI / 2) + (h - .5) * (o.spread || 2.6), sp = (o.speed || 40) * (.5 + h2);
    fx.parts.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: o.g == null ? 90 : o.g, t0, life: (o.life || .42) * (.7 + .6 * h2), col: cols[i % cols.length], size: o.size || 1, rise: o.rise }); }
  fx.live = true; wake(); };
/* a projectile needs a creature on the stage to land on: none while its drawing is still being made (a cold first draw), it
   is walking in or it has fallen. Display only: the engine's blow and number are unchanged. */
const foeThere = () => { const f = F.foe; return !!(f && f.el && f.el.classList.contains('cm-ready')) && !['dead', 'approach'].includes(f.cur.state); };
const shoot = (kind, from, to, t0, t1, col, atFoe = true, o) => { if (calm() || quiet() || (atFoe && !foeThere())) return; fx.shots.push({ kind, from, to, t0, t1, col, ...o }); fx.live = true; wake(); };
/* each element's own shape, drawn by hand: a flame, a splinter of ice, a forked spark and an aether star (w white, l light, c its colour, d dark) */
const ORB = {
  fire:   ['...c.....', '..cc..c..', '.dcc.cc..', '.dclccc.c', 'ddcllccc.', 'dcllwlccc', 'dcllwwlcd', '.dcllllcd', '..ddcccd.'],
  frost:  ['......l..', '..c..ll..', '..cc.lc..', 'd.clllc..', '.dclwllcc', '..cllwwll', '.ccclllc.', 'dc..dcd..', '....d....'],
  storm:  ['.....ll..', '....lwc..', '...lwc...', '..lwwlll.', '.ddclwwc.', '....lwc..', '...lwc.d.', '..lwd....', '..lc.....'],
  aether: ['....l....', 'd...l...c', '.c.clc.d.', '...lwl...', 'llclwwlll', '..clwlc..', '.d.clc.c.', 'c...l...d', '....c....']
};
const ORB_DARK = { fire: '#b8402a', frost: '#4f8fb0', storm: '#7a62c8', aether: '#9a4fc0' };
const drawOrb = (x, X, Y, el, size) => { const m = ORB[el] || ORB.aether, col = SPELL_COL[el] || '#c3ace7', from = Math.round(4 * (1 - size)), X0 = Math.round(X) - 4, Y0 = Math.round(Y) - 4;
  for (let j = from; j < 9 - from; j++) for (let i = from; i < 9 - from; i++) { const c = m[j][i]; if (c === '.') continue; x.fillStyle = c === 'w' ? '#ffffff' : c === 'l' ? '#fff3d8' : c === 'd' ? ORB_DARK[el] || '#7a62c8' : col; x.fillRect(X0 + i, Y0 + j, 1, 1); } };
/* it gathers: motes draw in from all round while the shape grows */
const drawGather = (x, X, Y, k, s) => { x.fillStyle = s.col; for (let i = 0; i < 10; i++) { const a = i * 2.4 + 1, p = (k * 1.6 + (i % 5) / 5) % 1, r = 11 * (1 - p); x.globalAlpha = Math.min(1, .3 + p) * Math.min(1, k * 4); x.fillRect(Math.round(X + Math.cos(a) * r), Math.round(Y + Math.sin(a) * r), i % 3 ? 1 : 2, i % 3 ? 1 : 2); } x.globalAlpha = 1; if (k > .12) drawOrb(x, X, Y, s.el, Math.min(1, .25 + k)); };
const drawFx = now => { if (!fx.live || !fx.cv) return; const x = fx.x; x.clearRect(0, 0, fx.w, fx.h); let any = false;
  for (const p of fx.parts) { const t = (now - p.t0) / 1000; if (t < 0) { any = true; continue; } if (t > p.life) continue; any = true;
    const k = t / p.life, X = p.x + p.vx * t, Y = p.y + p.vy * t + .5 * p.g * t * t; x.globalAlpha = k > .6 ? 1 - (k - .6) / .4 : 1; x.fillStyle = p.col;
    if (p.rise) { x.fillRect(Math.round(X), Math.round(Y) - 1, 1, 3); x.fillRect(Math.round(X) - 1, Math.round(Y), 3, 1); } else x.fillRect(Math.round(X), Math.round(Y), p.size, p.size); }
  for (const s of fx.shots) { const k = (now - s.t0) / (s.t1 - s.t0); if (k < 0) { any = true; continue; } if (k > 1) continue; any = true;
    const [fx0, fy0] = s.from, [fx1, fy1] = s.to, arc = s.kind === 'arrow' ? -Math.sin(k * Math.PI) * 2 : s.kind === 'stone' ? -Math.sin(k * Math.PI) * 5 : 0, X = fx0 + (fx1 - fx0) * k, Y = fy0 + (fy1 - fy0) * k + arc;
    x.globalAlpha = 1;
    if (s.kind === 'arrow') { const ang = Math.atan2(fy1 - fy0 + Math.cos(k * Math.PI) * -6, fx1 - fx0), c = Math.cos(ang), sn = Math.sin(ang);
      for (let i = -6; i <= 1; i++) { x.fillStyle = i >= 0 ? '#d8e0dc' : i <= -5 ? '#e8e0d0' : '#a8784a'; x.fillRect(Math.round(X + c * i), Math.round(Y + sn * i), 1, 1); } }
    else if (s.kind === 'knife') { /* a thrown knife turning end over end: a two-pixel blade and its handle, the angle stepping each eighth of the flight */
      const ang = k * Math.PI * 4, c = Math.cos(ang), sn = Math.sin(ang);
      for (let i = -2; i <= 2; i++) { x.fillStyle = i > 0 ? '#e8eef4' : i === 0 ? '#c8a050' : '#6a4a30'; x.fillRect(Math.round(X + c * i), Math.round(Y + sn * i), 1, 1); } }
    else if (s.kind === 'quarrel') { /* a crossbow bolt: short, flat and fast, a square head and two vanes */
      const ang = Math.atan2(fy1 - fy0, fx1 - fx0), c = Math.cos(ang), sn = Math.sin(ang);
      for (let i = -4; i <= 1; i++) { x.fillStyle = i >= 0 ? '#c7d2cd' : i <= -3 ? '#d8d0c0' : '#8a6040'; x.fillRect(Math.round(X + c * i), Math.round(Y + sn * i), 1, 1); } }
    else if (s.kind === 'gather') drawGather(x, fx0, fy0, k, s);
    else if (s.kind === 'ring') { const n = 20, r = (2 + 9 * (1 - (1 - k) * (1 - k))) * (s.big ? 1.35 : 1); x.globalAlpha = 1 - k; x.fillStyle = s.col; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; x.fillRect(Math.round(fx0 + Math.cos(a) * r), Math.round(fy0 + Math.sin(a) * r), k < .5 ? 2 : 1, k < .5 ? 2 : 1); } }
    else if (s.kind === 'spell') { const dx = fx1 - fx0, dy = fy1 - fy0, n = Math.hypot(dx, dy) || 1; x.fillStyle = s.col; for (let i = 9; i >= 1; i--) { if (i * 1.8 > k * n) continue; const w = i < 4 ? 3 : i < 7 ? 2 : 1; x.globalAlpha = .85 - i * .08; x.fillRect(Math.round(X - dx / n * i * 1.8 - w / 2), Math.round(Y - dy / n * i * 1.8 - w / 2 + (i % 2 ? 1 : 0)), w, w); } x.globalAlpha = 1; drawOrb(x, X, Y, s.el, 1); }
    else if (s.kind === 'stone') { x.fillStyle = '#8a8274'; x.fillRect(Math.round(X) - 1, Math.round(Y) - 1, 2, 2); }
    else { /* a bolt: a bright core in the spell's colour with a short tail */
      const dx = fx1 - fx0, dy = fy1 - fy0, n = Math.hypot(dx, dy) || 1; x.fillStyle = s.col; for (let i = 1; i <= 4; i++) { x.globalAlpha = 1 - i * .2; x.fillRect(Math.round(X - dx / n * i * 1.6) - (i < 3 ? 1 : 0), Math.round(Y - dy / n * i * 1.6) - (i < 3 ? 1 : 0), i < 3 ? 2 : 1, i < 3 ? 2 : 1); }
      x.globalAlpha = 1; x.fillRect(Math.round(X) - 1, Math.round(Y) - 1, 3, 3); x.fillStyle = '#ffffff'; x.fillRect(Math.round(X), Math.round(Y), 1, 1); } }
  x.globalAlpha = 1;
  if (!any) { fx.parts.length = 0; fx.shots.length = 0; fx.live = false; } else { fx.parts = fx.parts.filter(p => (now - p.t0) / 1000 <= p.life); fx.shots = fx.shots.filter(s => now <= s.t1); } };
/* points on the fighters, in page px: the creature's chest, the hero's chest, the weapon */
const foeChest = () => { const f = F.foe; if (!f.el || !f.src) return null; const Z = Q.zoom || 1, r = f.el.getBoundingClientRect(), P = f.last || {}, x = (P.x || 0) * f.s;
  return [r.left / Z + r.width / Z * .3 - x, r.bottom / Z - r.height / Z * .58 - (P.y || 0) * f.s]; };
const foeGround = () => { const f = F.foe; if (!f.el) return null; const Z = Q.zoom || 1, r = f.el.getBoundingClientRect(), P = f.last || {}; return [r.left / Z + r.width / Z * .5 - (P.x || 0) * (f.s || 1), r.bottom / Z]; };
const heroPoint = (bx, by) => { const f = F.hero; if (!f.el) return null; const Z = Q.zoom || 1, r = f.el.getBoundingClientRect(), P = f.last || {};
  return [r.left / Z + (bx + (P.x || 0)) * f.k, r.bottom / Z - (32 - by) * f.k - (P.y || 0) * f.k]; };

/* ---------- events in, actions out ---------- */
const at = []; /* [time, fn]: things that happen at a moment of the exchange (sparks, a projectile leaving) */
const later = (when, fn) => { at.push([when, fn]); at.sort((a, b) => a[0] - b[0]); wake(); };
const pending = {}; /* engine sounds waiting for their blow: name -> [page times] */
const expect = (name, when) => { (pending[name] = pending[name] || []).push(when); };
Q.sfxShift = name => { const q = pending[name]; if (!q || !q.length) return 0; const n = pnow(); while (q.length && q[0] < n - 60) q.shift(); if (!q.length) return 0; const w = q.shift(); return Math.max(0, (w - n) / 1000); };
const quietSfx = (name, when) => { if (Q.sfxPrivate) Q.sfxPrivate(name, Math.max(0, (when - pnow()) / 1000)); };
const live = () => M.enabled && !quiet() && !document.hidden && UI.view === 'combat' && !!arenaEl();
const ensure = () => { bindAll(); return !!(F.hero.el || F.foe.el); };
const heroCtx = () => { const st = (Q.pstats && Q.pstats().style) || 'melee', sty = (S().style || {})[st]; return { move: F.hero.move || 'slash', shield: !!(F.hero.W && F.hero.W.shield), defensive: sty === 'defensive', maxHp: Q.maxHp ? Q.maxHp() : 0, blocker: F.foe.blocker, dist: M.geom ? M.geom.gap / (M.geom.k || 5) + BODY_FRONT - 6 : 30 }; };
M.lastHeroImpact = 0; M.foeImpactAt = 0; M.heroBusyUntil = 0;
// Finish an interrupted entrance before a strike or projectile can target it.
const arrive = (f, now) => {
  /* no fade-in left half done either */
  document.getElementById('av-foe')?.getAnimations().forEach(a => { if (a.effect?.getTiming().iterations === 1) a.finish(); });
  if (!f.ready || !f.el || calm()) return;
  if (f.cur.state === 'approach') begin(f, 'idle', now, { blend: 0 });
  if (LOCKED.has(f.cur.state)) return;
  f.el.classList.remove('cm-gone');
  const pose = step(f, now);
  drawFoe(f, pose); place(f, pose, f.s);
  if (!f.seenAt && M.foeShown().visible) f.seenAt = now;
};
/* one creature taking another's place part-way through its fall: the body fades as the new one comes up, so neither is
   there or gone in a single frame (1 Jan 2027) */
const swapFade = f => { const el = f.el, cv = f.cv || el.querySelector('canvas'); if (!cv || !cv.width || !el.parentElement) return;
  const ar = el.offsetParent || el.parentElement, a = ar.getBoundingClientRect(), r = cv.getBoundingClientRect(), z = Q.zoom || 1, g = document.createElement('canvas'); g.width = cv.width; g.height = cv.height; g.getContext('2d').drawImage(cv, 0, 0);
  g.className = 'cm-swap'; g.setAttribute('aria-hidden', 'true'); g.style.cssText = `position:absolute;pointer-events:none;image-rendering:pixelated;left:${(r.left - a.left) / z}px;top:${(r.top - a.top) / z}px;width:${r.width / z}px;height:${r.height / z}px`;
  ar.appendChild(g); g.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out', fill: 'both' }).finished.then(() => g.remove(), () => g.remove());
  cv.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' }); };
const heroAttack = (p, t0, w) => {
  const h = F.hero, f = F.foe, mv = h.move || 'slash', H = T.hero[mv], imp = t0 + p.impact * 1000;
  /* the next creature of the same kind is already in the fight (no tracking between them) while the last one still
     lies there: it walks in in time for the blow, and the body goes early (6 Dec 2026: back-to-back one-hit fights had
     the hero shooting at an empty spot and the next creature appearing already dying). Timing and outcomes unchanged. */
  /* 7 Dec 2026 (owner: "the weapon animation ... fires before there's even a creature there"): the creature is in place
     before the shot leaves the weapon (or the blade lands), its walk quickened (up to 3.5x) when there is too little time */
  /* 27 Dec 2026 (owner: "my character still tries to attack when a creature doesn't appear"): the fight has moved on to a
     different creature while the last one's body still holds the stage, so the new one is brought on now; if its drawing
     isn't ready the hero holds still and only the number shows */
  if (Q.fight && !calm() && (!f.el || f.id !== Q.fight.id)) {
    UI.deathHold = 0; f.queue.length = 0; if (UI.updateEncounter) UI.updateEncounter(true); bindAll();
    if (f.el && f.id === Q.fight.id && f.ready) { f.deadUntil = t0; begin(f, 'approach', t0, { revive: true, blend: 0, k: 3.5, from: 12 }); M.stats.brought = (M.stats.brought || 0) + 1; }
  }
  if (Q.fight && !calm() && (!f.el || !f.ready || f.id !== Q.fight.id)) { M.stats.held = (M.stats.held || 0) + 1; return; }
  const arriveBy = SHOT.has(mv) ? t0 + H.release * 1000 - 40 : imp - 120;
  if (f.el && (f.cur.state === 'death' || f.cur.state === 'dead') && Q.fight && Q.fight.id === f.id && !(Q.fight.tracking > 0) && !calm()) {
    // A quick rematch gets a short entrance from nearby, never the prior corpse.
    swapFade(f);
    f.queue.length = 0;
    f.deadUntil = t0;
    begin(f, 'approach', t0, { revive: true, blend: 0, k: 3.5, from: 12 });
    M.stats.cutIn = (M.stats.cutIn || 0) + 1;
  }
  if (f.el && f.cur.state === 'approach' && !calm()) {
    const c = f.cur, elapsed = Math.max(0, t0 - c.t0) * (c.o.k || 1);
    const left = lenOf(f, c) * 1000 - elapsed, room = Math.min(arriveBy, imp - 350) - t0;
    if (room < 80 || left <= 0) arrive(f, t0);
    else {
      const k = Math.max(c.o.k || 1, left / room);
      c.o = { ...c.o, k }; c.t0 = t0 - elapsed / k;
      M.stats.hurried = (M.stats.hurried || 0) + 1;
      later(t0 + room, () => { if (f.cur === c) arrive(f, pnow()); });
    }
  }
  if (!begin(h, 'attack', t0)) return;
  UI.impactUntil = Math.max(UI.impactUntil || 0, imp); M.lastHeroImpact = imp; M.heroBusyUntil = t0 + CM.heroLen(mv) * 1000; M.stats.plans++;
  if (SHOT.has(mv)) {
    const magic = mv === 'staff' || mv === 'wand';
    expect(magic ? 'cast' : 'bow', t0 + H.release * 1000);
    later(t0 + H.release * 1000, () => { if (f.cur.state === 'approach') arrive(f, pnow()); const P = CM.heroPose(mv, 'attack', H.release), lp = launchOf(P, h.W), a = heroPoint(lp[0], lp[1]), b = foeChest(); if (!a || !b || !fx.cv) return;
      shoot(mv === 'bow' ? 'arrow' : mv === 'throw' ? 'knife' : mv === 'crossbow' ? 'quarrel' : 'bolt', toFx(a[0], a[1]), toFx(b[0] + (p.hit ? 0 : -14), b[1] + (p.hit ? 0 : -8)), t0 + H.release * 1000, imp, spellCol()); });
  } else { expect(p.hit ? 'hit' : 'miss', imp); quietSfx('swish', t0 + H.strike[0] * 1000); }
  /* the creature answers when the blow arrives: hit, it flinches by the blow's weight; missed, it dodges or blocks */
  if (p.hit) { later(imp, () => { const c = foeChest(); if (c) burst(...toFx(c[0], c[1]), mv === 'staff' || mv === 'wand' ? [spellCol(), '#ffffff'] : ['#fff2c0', '#f4c060', '#ffffff'], w >= 2 ? 9 : 6, { speed: w >= 2 ? 60 : 44, dir: Math.PI * .15, spread: 2.4 }); });
    schedule(f, 'flinch', imp, { w }); }
  else schedule(f, f.blocker ? 'block' : 'dodge', imp - (f.blocker ? .1 : .14) * 1000);
};
const foeAttack = (p, t0) => {
  const f = F.foe, h = F.hero; if (!f.el) return; const tm = f.times || CM.timesOf(f.arch || 'biped', f.tier || 'normal'), imp = t0 + p.impact * 1000;
  const start = Math.max(t0, imp - (tm.windup + tm.strike) * 1000); M.foeImpactAt = imp; M.stats.plans++;
  schedule(f, 'attack', start, { special: p.special, amp: p.special ? 1.3 : 1 });
  if (f.kind === 'cast' || f.kind === 'sling') later(start + tm.windup * 1000, () => { const a = foeChest(), b = heroPoint(14, 16); if (!a || !b || !fx.cv) return; shoot(f.kind === 'sling' ? 'stone' : 'bolt', toFx(a[0] - 6, a[1]), toFx(b[0], b[1]), pnow(), imp, (f.m && f.m.col) || '#c8b0ff', false); });
  if (p.hit) { expect('hurt', imp); schedule(h, p.react === 'block' ? 'block' : p.react, p.react === 'block' ? imp - T.hero.blockLead * 1000 : imp, { w: p.special ? 2.2 : Math.min(2.4, 1 + p.n / Math.max(1, heroCtx().maxHp) * 4) });
    later(imp, () => { const c = heroPoint(15, 17); if (c) burst(...toFx(c[0], c[1]), ['#ff8a6a', '#ffe0d0', '#d8403a'], p.special ? 10 : 6, { speed: p.special ? 60 : 42, dir: Math.PI * .85, spread: 2.2 });
      if (p.special && f.el) { const r = heroPoint(10, 32); if (r) burst(...toFx(r[0] + 20, r[1]), ['#d8c8a0', '#a89878'], 10, { speed: 50, dir: -Math.PI / 2, spread: 3, g: 120, life: .5 }); } }); }
  else { quietSfx('swish', start + tm.windup * 1000); schedule(h, p.react, imp - (p.react === 'block' ? T.hero.blockLead : T.hero.dodgeLead) * 1000); }
};
const W8 = () => Q.weight && Q.weight.hitOf;
Q.on('splat', (side, text, kind = '', delay = 0) => {
  if (!live() || !ensure()) return;
  const ctx = heroCtx(), p = CM.plan(side, text, kind, delay, ctx), t0 = pnow(); if (!p) return;
  if (p.who === 'hero' && p.act === 'attack') { const wt = W8() && Q.weight.hitOf(side, text, kind); heroAttack(p, t0, wt ? CM.hitWeight(wt.tier) : 1); }
  else if (p.who === 'foe' && p.act === 'attack') foeAttack(p, t0);
  else if (p.who === 'foe' && p.act === 'flinch') { const w = t0 + p.at * 1000; schedule(F.foe, 'flinch', Math.max(w, M.lastHeroImpact, /el-/.test(kind) ? UI.spellLand || 0 : 0), { w: .6 }); }
  else if (p.who === 'hero' && p.act === 'sparkle') later(t0 + p.at * 1000, () => { const c = heroPoint(13, 14); if (c) burst(...toFx(c[0], c[1]), ['#7cf08c', '#e8ffe0', '#b8f0a0'], 7, { speed: 14, dir: -Math.PI / 2, spread: 2.8, g: -30, life: .8, rise: 1 }); });
  else if (p.who === 'hero' && p.act === 'block') schedule(F.hero, 'block', t0 + p.at * 1000);
});
/* the readied spell casts on its own timer (owner, 11 Dec 2026: "make spell timing, target and whether it connected
   readable"): a bolt in the spell's colour leaves a glow over the hero's head and lands on the creature as its number
   shows, and a label names the spell and how it landed. Display only: the engine has already settled the cast. */
Q.on('spellcast', e => { if (!e || UI.view !== 'combat' || document.hidden) return; const col = SPELL_COL[e.el] || '#c3ace7';
  const label = () => { const el = document.getElementById('av-foe'); if (el && Q.floatAt) Q.floatAt(el, `<span class="fl-spell">${Q.esc(e.name)}${e.lasts ? ', lingering' : e.dmg ? e.weak ? ', weak spot' : e.resist ? ', resisted' : '' : ' missed'}</span>`, col); };
  if (!live() || !ensure()) { setTimeout(label, 680); return; }
  /* how it's cast (js/spell_shapes.js): a heavy one bursts wider, a twin's second follows the first, a lingering one always lands and smoulders */
  const S = T.spell, hit = !!e.dmg || !!e.lasts, now0 = pnow(), heavy = e.shape === 'heavy', late = e.shape === 'twin' && now0 - (M.twinAt || -1e9) < 60 ? S.twin * 1000 : 0; if (e.shape === 'twin') M.twinAt = late ? -1e9 : now0;
  /* it lands a beat after the weapon's blow, so the two read as two */
  const blow = M.lastHeroImpact > now0 ? M.lastHeroImpact + S.after * 1000 : 0, land = Math.max(now0 + (S.gather + S.fly) * 1000, blow) + late, go = land - S.fly * 1000; UI.spellLand = land;
  const head = heroPoint(8, -7), from = head && toFx(head[0], head[1]);
  if (from && fx.cv) { shoot('gather', from, from, go - S.gather * 1000, go, col, true, { el: e.el });
    later(go, () => { const b = foeChest(); if (!b) return; shoot('spell', from, toFx(b[0] + (hit ? 0 : -14), b[1] + (hit ? 0 : -10)), go, land, col, true, { el: e.el }); burst(from[0], from[1], [col, '#ffffff'], 5, { speed: 16, spread: 6.2, g: 0, life: .25 }); }); }
  later(land, () => { const c = foeChest(); if (hit && c) { const at = toFx(c[0], c[1]); shoot('ring', at, at, land, land + S.ring * 1000, col, false, { big: heavy });
    burst(at[0], at[1], [col, '#ffffff', col], heavy ? 24 : 15, e.lasts ? { speed: 12, dir: -Math.PI / 2, spread: 2.6, g: -24, life: 1.1, rise: 1 } : { speed: 58, spread: 6.2, g: 70, life: .5, size: 1 }); }
    label(); });
});
Q.on('spelldry', e => { if (UI.view !== 'combat' || document.hidden) return; const el = document.getElementById('av-you'); if (el && Q.floatAt) Q.floatAt(el, `<span class="fl-spell">Out of runes</span>`, '#e8d8c0'); });
/* the killing blow: the creature dies when it visibly lands; the stage holds the next creature back while it does */
Q.on('slain', () => {
  if (!live() || !ensure() || !F.foe.el) return;
  const f = F.foe, n = pnow(), when = Math.max(n, M.lastHeroImpact, UI.impactUntil || 0, UI.spellLand || 0), tm = f.times || CM.timesOf(f.arch, f.tier);
  f.queue = f.queue.filter(q => q.at < when - 1); schedule(f, 'death', when, { revive: true, blend: 0 });
  f.deadUntil = when + CM.holdFor(f.tier, tm) * 1000; f.diedAt = when;
  UI.deathHold = Math.max(UI.deathHold || 0, f.deadUntil);
  if (tm.land > 0) quietSfx('fall', when + tm.land * 1000);
  later(when + tm.land * 1000, () => { const c = foeGround(); if (c && f.arch !== 'spirit' && f.arch !== 'swarm') burst(...toFx(c[0], c[1] - 2), ['#c8b898', '#8a7a60'], f.tier === 'boss' ? 14 : 7, { speed: f.tier === 'boss' ? 46 : 30, dir: -Math.PI / 2, spread: 3, g: 100, life: .55 }); });
  schedule(F.hero, 'victory', Math.max(when + 260, M.heroBusyUntil), { boss: f.tier !== 'normal' });
  note({ who: 'foe', event: 'slain', id: f.id, arch: f.arch });
});
/* a boss's tell: it rears and gathers itself until the special comes */
Q.on('bossTell', (m, next) => { if (!live() || !ensure() || !F.foe.el) return; const f = F.foe;
  if (next) schedule(f, 'telegraph', Math.max(pnow(), M.foeImpactAt + (f.times ? f.times.recover * 1000 : 400))); else if (f.cur.state === 'telegraph') begin(f, 'idle', pnow()); });
/* a fight starts: the hero walks in; the creature comes in (or waits to be tracked down) */
let wasFighting = false;
Q.on('act', () => { const fighting = !!(Q.act && Q.act.kind === 'fight');
  if (fighting && !wasFighting && live()) { M.comeIn = true; setTimeout(() => { M.comeIn = false; }, 400); requestAnimationFrame(() => { if (!ensure()) return; if (!calm()) begin(F.hero, 'approach', pnow(), { from: 22, blend: 0 }); if (F.foe.el && !(Q.fight && Q.fight.tracking > 0) && !calm()) begin(F.foe, 'approach', pnow(), { revive: true, blend: 0 }); wake(); }); }
  wasFighting = fighting; if (fighting) wake(); });
Q.on('encounter', next => { if (next && next.id && live()) loadSrc(foeUrl(next.id)); /* its drawing is ready before it is needed */ M.comeIn = true; setTimeout(() => { M.comeIn = false; }, Math.max(1500, (UI.deathHold || 0) - pnow() + 600)); wake(); });
/* eating: the food goes to the mouth after the creature's blow has landed; the bite is heard as it is taken */
const eat0 = Q.eat;
Q.eat = (id, auto) => {
  const go = live() && Q.act && Q.act.kind === 'fight' && ensure() && F.hero.el;
  let start = 0; if (go) { start = Math.max(pnow(), M.foeImpactAt + 140, M.heroBusyUntil); expect('eat', start + T.hero.eat.bite * 1000); M.food = id; }
  const r = eat0(id, auto);
  if (go && r) { schedule(F.hero, 'eat', start); later(start + T.hero.eat.sparkle[0] * 1000, () => { const c = heroPoint(13, 13); if (c) burst(...toFx(c[0], c[1]), ['#7cf08c', '#e8ffe0', '#b8f0a0'], 8, { speed: 14, dir: -Math.PI / 2, spread: 2.8, g: -30, life: .85, rise: 1 }); }); }
  else if (go && pending.eat) pending.eat.pop();
  return r;
};
/* the fight ends on the stage, not under the next menu: a defeat, a win that ends the fight, the engine's retreat */
const stop0 = Q.stopAct;
Q.stopAct = (...a) => {
  const on = live() && Q.act && Q.act.kind === 'fight' && ensure(), f = Q.fight, dead = on && S().hp <= 0, won = on && f && f.hp <= 0, fled = on && !dead && a[1] && /retreat/i.test(String(a[1]));
  const r = stop0(...a); if (!on) return r;
  const n = pnow();
  if (dead) { const when = Math.max(n, M.foeImpactAt); schedule(F.hero, 'defeat', when, { revive: false }); UI.stageOutroUntil = when + (T.hero.defeat + .35) * 1000; quietSfx('fall', when + T.hero.defeatLand * 1000); }
  else if (won) UI.stageOutroUntil = Math.max(n, M.lastHeroImpact) + CM.holdFor(F.foe.tier, F.foe.times || CM.timesOf(F.foe.arch, F.foe.tier)) * 1000;
  else if (fled) { begin(F.hero, 'retreat', n, { from: 14 }); UI.stageOutroUntil = n + T.hero.retreat * 1000 + 120; }
  if (UI.stageOutroUntil > n) { UI.deathHold = Math.max(UI.deathHold || 0, UI.stageOutroUntil); setTimeout(() => { if (UI.view === 'combat' && UI.updateEncounter) UI.updateEncounter(); }, UI.stageOutroUntil - n + 30); wake(); }
  return r;
};
/* the hit-stop (js/weight.js): both fighters hold their pose for its few dozen milliseconds */
M.hold = sec => { if (!live()) return false; const n = pnow(), ms = sec * 1000; let any = false;
  for (const f of [F.hero, F.foe]) if (f.el && f.cur && !ENDLESS.has(f.cur.state)) { f.frozen = { until: n + ms, t: Math.max(0, (n - f.cur.t0) / 1000), ms }; any = true; }
  if (any) M.stats.holds++; return any; };

/* ---------- the clock ---------- */
let subscribed = false;
const bindAll = () => {
  const arena = arenaEl(); if (!arena) { F.hero.el = null; F.foe.el = null; return; }
  const you = document.getElementById('av-you'), foe = document.getElementById('av-foe'), he = you && you.getElementsByClassName('cm-hero')[0], fe = foe && foe.getElementsByClassName('cm-foe')[0];
  if (he && he !== F.hero.el) bindHero(he, arena); else if (!he) F.hero.el = null;
  if (fe && fe !== F.foe.el) bindFoe(fe, arena); else if (!fe) F.foe.el = null;
  if (F.hero.el && F.hero.W && F.hero.W.id !== ((S().equip || {}).weapon || '')) { F.hero.W = weaponInfo(); F.hero.move = F.hero.W.move; M.relayout = true; }
  fxCanvas(arena);
};
const tick = (dt, now) => {
  const t0 = pnow(); bindAll();
  if (!F.hero.el && !F.foe.el) { subscribed = false; return false; }
  const arena = F.hero.arena || F.foe.arena; if (M.relayout) { layout(); if (fx.cv) fxSize(arena); }
  while (at.length && at[0][0] <= t0) { const [w, fn] = at.shift(); if (t0 - w < 400) try { fn(); } catch (e) { M.err = String(e && e.stack || e); } }
  const h = F.hero, f = F.foe;
  /* blinking: a drawn frame for a moment every few seconds */
  if (h.el && !(h.blinkNext > t0)) { h.blinkUntil = t0 + 130; h.blinkNext = t0 + (T.hero.blink[0] + rnd() * (T.hero.blink[1] - T.hero.blink[0])) * 1000; }
  /* tracking: the hero crouches and searches; the creature is found and comes in */
  const tracking = !!(Q.fight && Q.fight.tracking > 0);
  if (h.el && tracking && h.cur.state === 'idle') begin(h, 'track', t0); else if (h.el && !tracking && h.cur.state === 'track') begin(h, 'idle', t0);
  /* a beaten hero gets up once the fall has played out: they are never left lying on the stage (owner, 4 Dec 2026) */
  if (h.el && h.cur.state === 'defeat' && t0 > (UI.stageOutroUntil || 0) + 400) begin(h, 'idle', t0, { revive: true, blend: 0 });
  if (f.el && f.waitTrack && !tracking) { f.waitTrack = false; begin(f, 'approach', t0, { revive: true, blend: 0 }); }
  /* the same creature again after a kill (a rematch, or the next of its kind): it comes back in once its body has gone */
  if (f.el && (f.cur.state === 'dead' || f.cur.state === 'death') && Q.fight && Q.fight.id === f.id && Q.fight.hp > 0 && t0 > Math.min((f.deadUntil || 0) + 80, (f.diedAt || 0) + lenOf(f, { state: 'death', o: {} }) * 1000 + 80)) { if (tracking) { f.waitTrack = true; begin(f, 'idle', t0, { revive: true, blend: 0 }); f.el.classList.remove('cm-gone'); } else begin(f, 'approach', t0, { revive: true, blend: 0 }); }
  if (f.el) f.el.classList.toggle('cm-gone', f.cur.state === 'dead' && t0 > (f.deadUntil || 0) - 260 && !calm());
  if (h.el && h.ready) { const P = step(h, t0); drawHero(h, P); place(h, P, h.k); }
  if (f.el && f.ready) { const P = step(f, t0); drawFoe(f, P); place(f, P, f.s);
    if (!f.seenAt && !LOCKED.has(f.cur.state) && M.foeShown().visible) f.seenAt = t0;
  }
  drawFx(t0);
  M.stats.frames++; M.stats.busyMs += pnow() - t0;
  /* keep running while anything is going on or a fight is on the stage (idle life); stop when the stage is still */
  const busy = (Q.fight && Q.act && Q.act.kind === 'fight') || fx.live || at.length || (UI.stageOutroUntil || 0) > t0 || h.queue.length || f.queue.length || (h.cur.state !== 'idle' && h.cur.state !== 'dead') || (f.cur.state !== 'idle' && f.cur.state !== 'dead') || M.freeze || M.dirty;
  M.dirty = false;
  if (!busy) { subscribed = false; return false; }
};
const wake = () => { if (subscribed || !Q.frame) return; subscribed = true; Q.frame.add(tick); };
M.wake = wake;
/* redraws: the arena is rebuilt by a full render; same-page refreshes (UI.updateEncounter) keep it */
const render0 = UI.render; UI.render = (...a) => { const r = render0(...a); if (UI.view === 'combat') { M.relayout = true; M.dirty = true; wake(); } return r; };
const wrapUpdate = () => { const u0 = UI.updateEncounter; if (!u0 || u0._cm) return; UI.updateEncounter = (...a) => { const r = u0(...a); if (UI.view === 'combat') { M.relayout = true; M.dirty = true; wake(); } return r; }; UI.updateEncounter._cm = true; };
setTimeout(wrapUpdate, 0);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { M.dirty = true; wake(); } });

/* ---------- for tests, the frame strips and the Art showcase ---------- */
M.render = render; M.composite = composite; M.layout = () => { M.relayout = true; wake(); };
M.show = (role, state, t, o) => { M.freeze = M.freeze || {}; M.freeze[role] = { state, t, o }; M.dirty = true; wake(); };
M.release = () => { M.freeze = null; M.dirty = true; wake(); };
M.poseNow = role => { const f = F[role]; return f && f.last ? Object.assign({ state: f.cur.state, key: f.key }, f.last) : null; };
M.state = role => F[role] && F[role].cur.state;
M.controlsStage = () => live() && !!F.foe.el?.isConnected;
M.fxLive = () => ({ parts: fx.parts.length, shots: fx.shots.map(x => x.kind) });
/* the creature on the stage, as a test or a screenshot can wait on it: which one, what it is doing, and whether it can be
   seen (drawn, not dying, not faded out, not hidden by the stage) */
M.foeShown = () => { const f = F.foe, el = f.el, cv = el && el.isConnected && el.querySelector('canvas.cm-px');
  const seen = !!(cv && el.classList.contains('cm-ready') && !el.classList.contains('cm-gone') && getComputedStyle(cv).visibility === 'visible' && +getComputedStyle(el).opacity > .5);
  return { id: f.id || null, state: f.cur.state, ready: !!(el && el.classList.contains('cm-ready')), visible: seen && f.cur.state !== 'death' && f.cur.state !== 'dead' }; };
})();
