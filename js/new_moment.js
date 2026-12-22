/* Idlewick: a new skill or feature is a moment (owner, 6 Dec 2026: "I want new skill unlocks to be a big thing. All new
   features the player can use should be a large, polished animation that really releases endorphines"). When a skill
   opens (key unlock:<skill>), a feature opens (feature:<page>, task planning) or the field guide's first entry is
   reached (feature:guide-first), the screen goes dark, a flash of the skill's colour, its emblem drops in and lands,
   a ring and a burst of sparks go off, rays turn behind it and pixel confetti falls; a "New skill" ribbon, the name in
   big letters, one line of what it does and Try it now / Later rise under it, with a fanfare. A click, Space or Enter
   finishes it at once; Later, Escape or a click once it has finished closes it; Try it now goes there.
   It never drops: an unlock that can't show yet (a pop-up open, a fight being watched, the opening, a hidden window)
   waits in a short queue and shows when the way is clear, one at a time (js/fx.js). Under Reduce effects and reduced
   motion it shows the end state, still. Nothing here runs in a simulation, a forecast or a hidden window, uses
   Math.random or touches the save. Automated browsers see the end state at once unless
   localStorage['idlewick.unlock'] = '1'.
   Pure part first (DQ.UNLOCK: the timings in seconds and the seeded dice; tests/new-moment.cjs), then the picture:
   the emblem is its own 32 x 32 drawing at the detail it is shown (4x, A.emblemUrlAt), the particles are drawn on a
   low-resolution layer blown up without smoothing at a whole-number scale. */
(() => {
const DQ = window.DQ;
if (!DQ) return;

/* ---------- pure: timings and dice ---------- */
const T = { flash: .14, drop: .1, land: .55, ring: .5, ribbon: .72, name: .86, line: 1.04, acts: 1.22, end: 1.5, confetti: 3.2, sparks: 1.1, rays: .05 /* turns a second */ };
const dice = seed => { let s = (Math.abs(Math.floor(seed)) % 2147483645) + 1; return () => (s = (s * 16807) % 2147483647, (s - 1) / 2147483646); };
const hash = str => { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
/* what the moment says above the name, and the name itself, from a notification */
const kindOf = o => /^unlock:/.test(o.key || '') ? 'skill' : o.key === 'feature:guide-first' ? 'guide' : 'feature';
const RIBBON = { skill: 'New skill', feature: 'New feature', guide: 'Field guide' };
/* the big name: the thing itself, never the ribbon's words again ("Legendary find!" names the find from its text) */
const lineOf = o => { if (o.line) return String(o.line); const n = nameOf(o), t = String(o.text || ''); return n && t.startsWith(n + '.') ? t.slice(n.length + 1).trim() : t; };
const nameOf = o => { const t = String(o.name || o.title || ''); if (o.keepName) return t;
  if (!o.name && /^(legendary|rare) find/i.test(t)) return String(o.text || t).split('.')[0].trim();
  return t.replace(/^(unique find|caught|quest complete):\s*/i, '').replace(/\s+unlocked!?$/i, '').replace(/!$/, '').trim(); };
DQ.UNLOCK = { T, dice, hash, kindOf, RIBBON, nameOf };
if (typeof document === 'undefined' || !document.createElement) return;

/* ---------- the picture ---------- */
const A = DQ.pixelArt, S = () => DQ.S;
const calm = () => document.documentElement.classList.contains('calm') || !!(S() && S().settings && S().settings.reduceFx) || matchMedia('(prefers-reduced-motion: reduce)').matches;
const automated = () => { try { return !!navigator.webdriver && localStorage.getItem('idlewick.unlock') !== '1'; } catch (e) { return !!navigator.webdriver; } };
const EMB = 5; /* the emblem: 32 x 32 at 5x, 160 px, one art pixel per design px */
const emblem = o => { if (o.art && o.art.id && DQ.artImage) { const h = DQ.artImage(o.art.kind, o.art.id, 128, 'um-emb um-art', ''); if (h) return h; }
  const id = kindOf(o) === 'skill' ? (o.key || '').slice(7) : null;
  const u = id && A && A.emblemUrlAt && A.emblemUrlAt(id, EMB);
  if (u) return `<img class="um-emb" src="${u}" width="${32 * EMB}" height="${32 * EMB}" alt="" draggable="false">`;
  const ic = o.icon && A && A.iconUrlAt && A.iconUrlAt(o.icon, 10);
  return ic ? `<img class="um-emb" src="${ic}" width="160" height="160" alt="" draggable="false">` : (DQ.ico ? DQ.ico(o.icon || 'star') : ''); };
const rgb = c => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c || '').trim()); if (!m) return [216, 166, 74]; const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

let cur = null;
const close = () => { if (!cur) return; const c = cur; cur = null; DQ.frame.remove(c.tick); removeEventListener('keydown', c.key, true); removeEventListener('resize', c.resize);
  for (const [el, v] of c.inert) el.inert = v; c.el.remove(); if (c.prevFocus && c.prevFocus.isConnected) try { c.prevFocus.focus({ preventScroll: true }); } catch (e) {}
  if (c.done) setTimeout(c.done, 0); };
const cm0 = DQ.closeModal; if (cm0) DQ.closeModal = (...a) => { if (cur) { close(); return; } return cm0(...a); };
DQ.unlockMomentOpen = () => !!cur;
DQ.closeUnlockMoment = close;

/* opens the moment for a notification o ({ key, title, text, col, icon }) with its action ({ label, fn }) or none;
   done() runs once it has closed (the queue shows the next one) */
DQ.unlockMoment = (o, action, done) => {
  if (!o || DQ.forecasting || (DQ.sim && DQ.sim.on) || document.hidden || !document.body) return false;
  close();
  const kind = kindOf(o), name = nameOf(o), still = calm() || automated(), col = o.col || '#d8a64a', [cr, cg, cb] = rgb(col).map((v, i) => Math.round(v * .55 + [255, 200, 100][i] * .45)), rnd = dice(hash(o.key || name));
  const el = document.createElement('div'); el.className = 'modal unlock-moment' + (still ? ' um-still' : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'um-name'); el.tabIndex = -1;
  el.style.setProperty('--c', col);
  const d = k => `style="--d:${T[k]}s"`;
  el.innerHTML = `<canvas class="um-cv" aria-hidden="true"></canvas><span class="um-flash" aria-hidden="true"></span>
    <div class="lr-unlock um-in"><div class="um-stage" ${d('drop')}>${emblem(o)}</div>
    <p class="um-ribbon" ${d('ribbon')}><span>${DQ.esc(o.ribbon || RIBBON[kind])}</span></p>
    <h2 class="um-name" id="um-name" ${d('name')}>${DQ.esc(name)}</h2>
    ${lineOf(o) ? `<p class="um-line" ${d('line')}>${DQ.esc(lineOf(o))}</p>` : ''}
    ${o.detail && o.detail.name ? `<p class="um-detail" ${d('line')}>${o.detail.art && DQ.artImage ? DQ.artImage(o.detail.art.kind, o.detail.art.id, 64, 'um-detail-art', '') : ''}<span>${DQ.esc(o.detail.name)}</span></p>` : ''}
    <div class="um-acts" ${d('acts')}>${action ? `<button class="btn primary um-go" data-ui-act="commit" type="button">${DQ.esc(kind === 'skill' ? 'Try it now' : action.label || 'Have a look')}</button>` : ''}<button class="btn um-later" type="button">${action ? 'Later' : 'Got it'}</button></div></div>
    <p class="um-hint" aria-hidden="true">Click to skip</p>`;
  const inert = new Map(); for (const c of document.body.children) { inert.set(c, c.inert); c.inert = true; }
  const prevFocus = document.activeElement;
  DQ.hideTip?.(); document.body.appendChild(el);
  const cv = el.querySelector('.um-cv'), x = cv.getContext('2d'), lo = document.createElement('canvas'), lx = lo.getContext('2d'), stage = el.querySelector('.um-stage');
  const goBtn = el.querySelector('.um-go'), laterBtn = el.querySelector('.um-later');
  /* the particles, all seeded: a burst of sparks from the emblem, confetti from above, twinkles around the emblem */
  const PAL = [[255, 214, 110], [255, 246, 208], [cr, cg, cb], [150, 220, 150], [140, 190, 255], [240, 140, 120]];
  const sparks = [...Array(46)].map(() => { const a = rnd() * 6.283, v = 70 + rnd() * 150; return { vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, c: PAL[(rnd() * 3) | 0], life: .6 + rnd() * .5 }; });
  const confetti = [...Array(90)].map(() => ({ x: rnd(), at: T.land + rnd() * (T.confetti - .9), vy: 40 + rnd() * 50, sway: 6 + rnd() * 14, ph: rnd() * 6.283, spin: 4 + rnd() * 8, c: PAL[(rnd() * PAL.length) | 0] }));
  const twinkles = [...Array(14)].map(() => ({ a: rnd() * 6.283, r: .55 + rnd() * .5, ph: rnd() * 6.283 }));
  const st = { t0: performance.now() / 1000, t: still ? T.end + .01 : 0, sounded: false, over: false };
  const finish = () => { if (st.t < T.end) { st.t = T.end; st.t0 = performance.now() / 1000 - st.t; } el.classList.add('um-end'); };
  const layout = () => { const W = innerWidth, H = innerHeight, U = Math.max(3, Math.min(6, Math.floor(Math.min(W, H) / 200)));
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const lw = Math.ceil(W / U), lh = Math.ceil(H / U); if (lo.width !== lw || lo.height !== lh) { lo.width = lw; lo.height = lh; }
    const r = stage.getBoundingClientRect(); return { U, lw, lh, cx: Math.round((r.left + r.width / 2) / U), cy: Math.round((r.top + r.height / 2) / U), er: Math.max(8, Math.round(r.width / 2 / U)) }; };
  const px = (X, Y, c, a = 1, w = 1, h = 1) => { lx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${a.toFixed(3)})`; lx.fillRect(Math.round(X), Math.round(Y), w, h); };
  const draw = t => { const { U, lw, lh, cx, cy, er } = layout(); lx.clearRect(0, 0, lw, lh);
    const landed = t >= T.land, u = t - T.land;
    /* rays turning behind the emblem, brighter as it lands */
    const glow = landed ? 1 : Math.max(0, t / T.land) * .4, R = Math.max(lw, lh), n = 14, rot = still ? .3 : t * T.rays * 6.283;
    for (let i = 0; i < n; i++) { const a0 = rot + i * 6.283 / n, a1 = a0 + 6.283 / n * .42; lx.fillStyle = i % 2 ? `rgba(${cr},${cg},${cb},${(.16 * glow).toFixed(3)})` : `rgba(255,236,180,${(.09 * glow).toFixed(3)})`;
      lx.beginPath(); lx.moveTo(cx, cy); lx.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R); lx.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); lx.closePath(); lx.fill(); }
    /* a pool of light under the emblem */
    for (let k = 4; k >= 1; k--) { lx.fillStyle = `rgba(${cr},${cg},${cb},${(.07 * glow).toFixed(3)})`; lx.beginPath(); lx.ellipse(cx, cy, er * (1 + k * .35), er * (1 + k * .35), 0, 0, 6.283); lx.fill(); }
    if (!still && landed) {
      /* the ring: a one-pixel circle that races out from the emblem and fades */
      if (u < T.ring) { const k = u / T.ring, e = 1 - Math.pow(1 - k, 2), rr = er + e * Math.min(lw, lh) * .45, a = 1 - k, steps = Math.ceil(rr * 6.283);
        for (let i = 0; i < steps; i++) { const an = i / steps * 6.283; px(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr, [255, 246, 208], a); }
        const r2 = rr * .82; for (let i = 0; i < steps; i += 2) { const an = i / steps * 6.283; px(cx + Math.cos(an) * r2, cy + Math.sin(an) * r2, [cr, cg, cb], a * .7); } }
      /* the sparks: out from the emblem under a little gravity, a two-pixel trail */
      for (const s of sparks) { const k = u / s.life; if (k >= 1) continue; const X = cx + s.vx * u, Y = cy + s.vy * u + 90 * u * u; px(X, Y, s.c, 1 - k); px(X - s.vx * .016, Y - (s.vy + 180 * u) * .016, s.c, (1 - k) * .45); }
      /* the confetti: falling, swaying and flipping (wide, then tall) */
      for (const c of confetti) { const v = t - c.at; if (v < 0) continue; const Y = -4 + c.vy * v, X = c.x * lw + Math.sin(c.ph + v * 3) * c.sway; if (Y > lh + 2) continue;
        const flip = Math.floor((c.ph + v * c.spin) / 1.57) % 2; px(X, Y, c.c, .95, flip ? 2 : 1, flip ? 1 : 2); } }
    /* twinkles around the emblem once it has landed */
    if (landed) for (const s of twinkles) { const v = still ? .9 : (Math.sin(t * 3 + s.ph) + 1) / 2; if (v < .6) continue; const X = cx + Math.cos(s.a) * er * 1.7 * s.r, Y = cy + Math.sin(s.a) * er * 1.25 * s.r;
      px(X, Y, [255, 246, 208], 1); if (v > .85) { px(X - 1, Y, [255, 246, 208], .7, 3, 1); px(X, Y - 1, [255, 246, 208], .7, 1, 3); } }
    x.imageSmoothingEnabled = false; x.clearRect(0, 0, cv.width, cv.height); x.drawImage(lo, 0, 0, lw * U, lh * U);
    if (!st.sounded && t >= T.land - .05) { st.sounded = true; if (!automated()) try { DQ.sfx && DQ.sfx('unlock_big'); } catch (e) {} }
    if (t >= T.end && !st.over) { st.over = true; el.classList.add('um-over'); (goBtn || laterBtn).focus({ preventScroll: true }); } };
  const tick = () => { if (!cur || cur.el !== el) return false; st.t = performance.now() / 1000 - st.t0; draw(st.t); };
  const go = () => { close(); if (action && action.fn) action.fn(); };
  const key = e => { if (!cur || cur.el !== el) return; if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
    if ((e.key === ' ' || e.key === 'Enter') && st.t < T.end) { e.preventDefault(); e.stopPropagation(); finish(); } };
  el.addEventListener('click', e => { if (goBtn && goBtn.contains(e.target)) { go(); return; } if (laterBtn.contains(e.target)) { close(); return; } if (st.t < T.end) finish(); else close(); });
  const resize = () => cur && cur.el === el && draw(st.t);
  addEventListener('keydown', key, true); addEventListener('resize', resize);
  cur = { el, tick, key, resize, inert, done, prevFocus };
  el.focus({ preventScroll: true });
  if (still) { el.classList.add('um-end'); requestAnimationFrame(() => { if (cur && cur.el === el) { draw(st.t); } }); } else DQ.frame.add(tick);
  return true;
};
})();
