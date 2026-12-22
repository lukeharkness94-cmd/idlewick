/* Idlewick: opening a treasure chest is a moment (owner, 29 Nov 2026: "let's do a full-screen animation when opening a
   chest"). Opened from the backpack (js/containers.js), the chest fills the screen: it drops in and lands, shakes as
   light leaks from its seams, bursts open under turning rays and a fountain of coins, then each find rises out of it
   and settles in a row with its name while the coin count climbs. A click, Space or Enter finishes it at once; another
   (or Collect, or Escape) closes it. The rewards are already in the pack and saved before it starts: this is only the
   showing. Under Reduce effects and reduced motion it shows the open chest and everything in it, still. Nothing here
   runs in a simulation, a forecast or a hidden window, draws from Math.random or touches the save. Automated browsers
   skip it unless localStorage['idlewick.chest'] = '1'.
   Pure part first (DQ.CHEST: the timings in seconds, the schedule and the seeded dice; tests/chest-moment.cjs), then
   the picture: code-drawn pixel art (the chest drawn here at 32 x 32, the finds from their own item drawings), every
   sprite at a whole-number scale on a low-resolution layer blown up without smoothing. */
(() => {
const DQ = window.DQ, D = DQ && DQ.data;
if (!DQ) return;

/* ---------- pure: timings, schedule, dice ---------- */
const T = { drop: .5, shake: .8, fountain: 1.3, count: 1.2, firstFind: .55, findGap: .45, rise: .4, settle: .5, rays: .18 /* turns a second */ };
const burstAt = () => T.drop + T.shake;
/* when each find rises, when the count stops and when the moment is complete */
const plan = ({ items = [], coins = 0 } = {}) => {
  const b = burstAt(), finds = items.map((id, i) => ({ id, at: b + T.firstFind + i * T.findGap }));
  const last = finds.length ? finds[finds.length - 1].at + T.rise : b + T.firstFind;
  return { burst: b, finds, count: [b + .1, b + .1 + T.count], end: Math.max(last, b + .1 + T.count) + T.settle, coins };
};
/* the shown coin count at time t: eases up to the total over T.count */
const countAt = (p, t) => { const [a, z] = p.count; if (t <= a) return 0; if (t >= z) return p.coins; const k = (t - a) / (z - a); return Math.round(p.coins * (1 - Math.pow(1 - k, 3))); };
/* seeded dice for the coins' flight (never Math.random) */
const dice = seed => { let s = (Math.abs(Math.floor(seed)) % 2147483645) + 1; return () => (s = (s * 16807) % 2147483647, (s - 1) / 2147483646); };
/* how many coins fly: more for a richer chest, within reason */
const fountainSize = coins => Math.max(14, Math.min(70, 14 + Math.round(Math.sqrt(Math.max(0, coins)) * 2)));
DQ.CHEST = { T, plan, countAt, dice, fountainSize, burstAt };
if (typeof document === 'undefined' || !document.createElement) return;

/* ---------- the picture ---------- */
const A = DQ.pixelArt, UI = DQ.ui, S = () => DQ.S;
const calm = () => document.documentElement.classList.contains('calm') || !!(S() && S().settings && S().settings.reduceFx) || matchMedia('(prefers-reduced-motion: reduce)').matches;
const automated = () => { try { return !!navigator.webdriver && localStorage.getItem('idlewick.chest') !== '1'; } catch (e) { return !!navigator.webdriver; } };
/* the chest, 32 x 32, closed and open: oak boards in iron bands with a brass lock, light from the top left */
/* drawn at the scale the moment shows it at (K page px per chest pixel; owner 5 Dec 2026: one art pixel per design px):
   the sprite engine draws on the fine grid inside A.atScale, the boards get a fine grain and the fine finish rounds what
   is painted in whole pixels; ART[K] caches each detail */
const ART = {};
/* the wood's grain on the fine grid: streaks that run along the boards (a run of a few fine pixels a row, its start
   shifted per row), not single specks, so the planks read as wood at the detail the chest is shown at */
const grainSpr = (s, r, seed, amt = .1) => { const b = s && s.big; if (!b) return; const W = b.w || (s.w * (s.fine || 1)), L = 3 * (s.fine || 1), hs = n => { let h = Math.imul(n + seed * 7919, 2654435761) >>> 0; h ^= h >>> 15; return (h % 1000) / 1000; };
  for (let i = 0; i < b.px.length; i++) { const p = b.px[i]; if (!p || p.r !== r || p.fix || p.lv != null) continue;
    const x = i % W, y = (i / W) | 0, seg = ((x + ((hs(y * 131) * L) | 0)) / L) | 0, v = hs(y * 977 + seg * 31), end = hs(i) < .25;
    if (end) continue; if (v < amt) b.px[i] = { r, fix: null, lv: 1 }; else if (v > 1 - amt * .6) b.px[i] = { r, fix: null, lv: 3 }; } };
const art = (K = 1) => { K = A && A.fineK ? A.fineK(K) : 1; if (ART[K]) return ART[K]; const t0 = performance.now(); const out = A && A.atScale && K > 1 ? A.atScale(K, () => ({ big: art0(K) })) : art0(1); if (out) ART[K] = out;
  if (out && K > 1 && A.fineNote) A.fineNote({ what: 'chest', key: 'chest', k: K, w: out.closed.width, h: out.closed.height, ms: +(performance.now() - t0).toFixed(1) }, out.open); return out; };
const art0 = K => {
  if (!A || !A.Spr || !A.toCanvas) return null;
  const { Spr, ramp } = A, wood = ramp('#8a5a32'), lid = ramp('#a87040'), under = ramp('#5a3820'), iron = ramp('#6a6e7a', { gl: .78 }), brass = ramp('#e6b84a', { gl: .85 }), gold = ramp('#ffd060', { gl: .95 });
  const body = s => { s.rect(3, 17, 26, 13, wood); for (const y of [21, 25]) s.line(4, y, 28, y, null, wood.lo);
    s.rect(3, 17, 26, 2, iron); s.rect(3, 28, 26, 2, iron); for (const x of [7, 23]) s.rect(x, 17, 2, 13, iron);
    for (const [x, y] of [[4, 18], [27, 18], [4, 29], [27, 29], [8, 23], [24, 23]]) s.fix(x, y, '#d8dce4'); };
  const lock = (s, y) => { s.rect(14, y, 4, 5, brass); s.fix(15, y + 2, '#2a1c1f'); s.fix(16, y + 2, '#2a1c1f'); s.fix(15, y + 3, '#2a1c1f'); s.fix(14, y, '#fff2c0'); };
  const closed = Spr(32, 32); body(closed);
  closed.poly([[3, 17], [4, 11], [7, 8], [25, 8], [28, 11], [29, 17]], lid); for (const x of [7, 23]) closed.rect(x, 8, 2, 9, iron);
  closed.line(5, 12, 27, 12, null, lid.lo); closed.fix(9, 9, '#f0c890'); closed.fix(10, 9, '#f0c890'); lock(closed, 15);
  const open = Spr(32, 32); body(open);
  open.poly([[4, 13], [6, 2], [26, 2], [28, 13]], under); for (const x of [8, 22]) open.rect(x, 2, 2, 11, iron); open.line(6, 7, 26, 7, null, under.lo);
  open.rect(4, 13, 24, 4, ramp('#2a1810')); for (let x = 5; x < 27; x += 2) open.dot(x, 14 + (x % 4 ? 0 : 1), gold); open.fix(9, 14, '#ffffff'); open.fix(19, 14, '#fff6c0'); lock(open, 17);
  if (K > 1) for (const sp of [closed, open]) { grainSpr(sp, wood, 3, .12); grainSpr(sp, lid, 5, .12); grainSpr(sp, under, 7, .1); if (A.fineFinish && sp.big) A.fineFinish(sp.big, K); }
  return { closed: A.toCanvas(closed), open: A.toCanvas(open), K };
};
/* a find's own drawing at the moment's detail */
/* (one pixel size, 5 Dec 2026: a find is its own 64 x 64 drawing, js/pixel_items_big*.js, shown at 64 screen px, one art
   pixel to one; the 16 x 16 sprite at the moment's detail only for a find without one) */
const findUrl = (id, K) => (A && A.itemBigUrl && A.itemBigUrl(id)) || (K > 1 && A.fineUrl && A.itemSprite ? A.fineUrl('chestitem:' + id, K, () => { const sp = A.itemSprite(id); if (sp && sp.big && sp.fine > 1 && A.fineFinish) A.fineFinish(sp.big, sp.fine); return sp; }) : A && A.itemUrl ? A.itemUrl(id) : null);
const findImg = new Map();
const imgOf = (id, onload, K = 1) => { const key = id + '@' + K; let im = findImg.get(key); if (!im) { im = new Image(); const u = findUrl(id, K); if (u) im.src = u; findImg.set(key, im); }
  if (onload && !(im.complete && im.naturalWidth)) im.addEventListener('load', onload, { once: true }); return im; };

let cur = null;
const close = () => { if (!cur) return; DQ.frame.remove(cur.tick); removeEventListener('keydown', cur.key, true); for (const [el, v] of cur.inert) el.inert = v; cur.el.remove(); const fin = cur.done; cur = null; if (fin) fin(); };
const cm0 = DQ.closeModal; if (cm0) DQ.closeModal = (...a) => { close(); return cm0(...a); };

/* opens the moment for what came out: { n, coins, items: [ids, one per find] }; returns false when it does not show
   (automated browsers, a simulation, a hidden window), so the caller can say it plainly instead */
DQ.chestArt = art; /* the chest drawn at k times the detail ({ closed, open } canvases): fine-scale.cjs reads it */
DQ.chestMoment = (got, done) => {
  if (!got || DQ.forecasting || (DQ.sim && DQ.sim.on) || document.hidden || automated() || !document.body) return false;
  close();
  const items = got.items || [], p = plan({ items, coins: got.coins || 0 }), still = calm(), rnd = dice((got.coins || 0) * 31 + items.length * 7 + (got.n || 1));
  const el = document.createElement('div'); el.className = 'modal chest-moment'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Treasure chest opened');
  const counts = got.counts || {}, names = items.map(id => (D.ITEMS[id] ? D.ITEMS[id].name : id) + (counts[id] > 1 ? ` ×${counts[id]}` : ''));
  el.innerHTML = `<canvas class="cm-cv" aria-hidden="true"></canvas><h2 class="cm-title">${got.n > 1 ? `${got.n} treasure chests` : 'Treasure chest'}</h2>
    <div class="cm-coins" aria-live="off"><b class="cm-n">0</b><span>coins</span></div><div class="cm-finds">${items.map((id, i) => `<span class="cm-find" data-i="${i}" style="--c:${(D.ITEMS[id] || {}).col || '#e6c86a'}">${DQ.esc(names[i])}</span>`).join('')}</div>
    <button class="btn primary cm-done" data-ui-act="commit" type="button">Collect</button><p class="cm-hint">Click to skip</p>
    <p class="cm-sr">${DQ.esc(`${DQ.fmt(got.coins || 0)} coins${names.length ? ', ' + names.join(', ') : ''}`)}</p>`;
  const inert = new Map(); for (const c of document.body.children) { inert.set(c, c.inert); c.inert = true; }
  DQ.hideTip?.(); document.body.appendChild(el);
  const cv = el.querySelector('.cm-cv'), x = cv.getContext('2d'), lo = document.createElement('canvas'), lx = lo.getContext('2d');
  const coinsEl = el.querySelector('.cm-n'), finds = [...el.querySelectorAll('.cm-find')], doneBtn = el.querySelector('.cm-done'), hint = el.querySelector('.cm-hint');
  /* the coins of the fountain: launched from the chest's mouth just after the lid flies */
  const coins = [...Array(fountainSize(got.coins || 0))].map((_, i) => ({ at: p.burst + .02 * i + rnd() * .15, vx: (rnd() - .5) * 150, vy: -(150 + rnd() * 120), spin: rnd() * 6 }));
  const sparks = [...Array(18)].map(() => ({ a: rnd() * 6.283, r: 20 + rnd() * 60, ph: rnd() * 6.283 }));
  const st = { t0: performance.now() / 1000, t: still ? p.end + 1 : 0, sounded: new Set(), labelW: Math.max(0, ...finds.map(f => f.getBoundingClientRect().width)) };
  const sound = (k, name) => { if (still || st.sounded.has(k)) return; st.sounded.add(k); try { DQ.sfx && DQ.sfx(name); } catch (e) {} };
  /* layout in page pixels; U page pixels to one low-resolution pixel (one pixel of the chest's drawing) */
  /* the layer is painted at U times the detail of a chest pixel (lx is scaled by U), so the chest, the finds, the coins
     and the rays all show one art pixel per screen pixel; positions are still in chest pixels */
  const layout = () => { const W = innerWidth, H = innerHeight, cw = 32;
    const U = Math.max(2, Math.floor(Math.min(W, H) * .3 / cw)), a = art(U); if (!a) return null; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const lw = Math.ceil(W / U), lh = Math.ceil(H / U), K = a.K || 1; if (lo.width !== lw * K || lo.height !== lh * K) { lo.width = lw * K; lo.height = lh * K; }
    lx.setTransform(K, 0, 0, K, 0, 0); return { W, H, U, K, lw, lh, a, cw, cx: Math.round(lw / 2), cy: Math.round(lh * .4) }; };
  const finish = () => { st.t = Math.max(st.t, p.end + .01); st.t0 = performance.now() / 1000 - st.t; };
  const draw = t => { const L = layout(); if (!L) return; const { U, K, lw, lh, a, cw, cx, cy } = L, ch = 32, q = 1 / K, sn = v => Math.round(v * K) / K;
    lx.clearRect(0, 0, lw, lh); lx.imageSmoothingEnabled = false;
    const opened = t >= p.burst, glow = opened ? 1 : Math.max(0, (t - T.drop) / T.shake);
    /* turning rays behind the chest once it opens (and a soft pool of light as it shakes) */
    if (glow > 0) { const R = Math.max(lw, lh), n = 12, rot = still ? .2 : t * T.rays * 6.283;
      for (let i = 0; i < n; i++) { const a0 = rot + i * 6.283 / n, a1 = a0 + 6.283 / n * .45; lx.fillStyle = i % 2 ? `rgba(255,214,110,${(.16 * glow).toFixed(3)})` : `rgba(255,240,190,${(.1 * glow).toFixed(3)})`;
        lx.beginPath(); lx.moveTo(cx, cy); lx.lineTo(cx + Math.cos(a0) * R, cy + Math.sin(a0) * R); lx.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); lx.closePath(); lx.fill(); }
      for (let k = 5; k >= 1; k--) { lx.fillStyle = `rgba(255,200,90,${(.08 * glow).toFixed(3)})`; lx.beginPath(); lx.ellipse(cx, cy, cw * .45 * k / 2.5, cw * .3 * k / 2.5, 0, 0, 6.283); lx.fill(); } }
    /* the chest: drops in and lands with a small bounce, shakes harder as light leaks out, then the lid flies */
    let dy = 0, dx = 0; if (!still) { if (t < T.drop) { const k = t / T.drop; dy = -sn((1 - k * k) * (cy + ch)); }
      else if (t < T.drop + .14) dy = -sn(Math.sin((t - T.drop) / .14 * Math.PI) * 4);
      if (t >= T.drop && !opened) { const amp = Math.ceil(glow * 2); dx = Math.floor(t * 30) % 2 ? amp : -amp; } }
    if (t >= T.drop) sound('land', 'mat_wood'); if (opened) sound('burst', 'unique');
    lx.drawImage(opened ? a.open : a.closed, cx - Math.round(cw / 2) + dx, cy - Math.round(ch / 2) + dy, cw, ch);
    /* the fountain of coins */
    if (!still) for (const c of coins) { const u = t - c.at; if (u < 0) continue; const px = Math.round(cx + c.vx * u), py = Math.round(cy - 4 + c.vy * u + 230 * u * u); if (py > lh + 4) continue;
      if (K > 1) { /* a coin on the fine grid: its face narrows as it spins, a rim, a stamped centre and a glint */ const fx = sn(cx + c.vx * u), fy = sn(cy - 4 + c.vy * u + 230 * u * u), cs = Math.abs(Math.cos(c.spin + u * 9)), w = Math.max(q, sn(3 * cs)), x0 = fx - w / 2;
        lx.fillStyle = '#7a5410'; lx.fillRect(x0 - q, fy - 1.5 - q, w + 2 * q, 3 + 2 * q); lx.fillStyle = '#c8901e'; lx.fillRect(x0, fy - 1.5, w, 3); lx.fillStyle = '#ffd34a'; lx.fillRect(x0, fy - 1.5, w, 2.2);
        if (w > 1.5) { lx.fillStyle = '#e8b030'; lx.fillRect(fx - q, fy - .5, 2 * q, q); lx.fillStyle = '#fff6c0'; lx.fillRect(x0 + q, fy - 1.5 + q, q, q); } continue; }
      const w = Math.abs(Math.cos(c.spin + u * 9)) > .4 ? 3 : 1; lx.fillStyle = '#a8761a'; lx.fillRect(px - (w >> 1), py - 1, w, 3); lx.fillStyle = '#ffd34a'; lx.fillRect(px - (w >> 1), py - 1, w, 2); if (w === 3) { lx.fillStyle = '#fff6c0'; lx.fillRect(px - 1, py - 1, 1, 1); } }
    if (opened && !still && t < p.count[1]) { const k = Math.floor((t - p.burst) / .16); if (k >= 0 && k < 6) sound('coin' + k, 'coin'); }
    /* glints around the open chest */
    if (opened) for (const s of sparks) { const v = still ? .5 : (Math.sin(t * 4 + s.ph) + 1) / 2; if (v < .55) continue; const sx = Math.round(cx + Math.cos(s.a) * s.r * .8), sy = Math.round(cy - 6 + Math.sin(s.a) * s.r * .45);
      lx.fillStyle = '#fff6d0'; if (K > 1) { const r = v > .85 ? 1.5 : .67; lx.fillRect(sx, sy, q * 2, q * 2); lx.fillRect(sx - r, sy + q / 2, 2 * r + 2 * q, q); lx.fillRect(sx + q / 2, sy - r, q, 2 * r + 2 * q); continue; } /* a four-point twinkle, thin on the fine grid */
      lx.fillRect(sx, sy, 1, 1); if (v > .85) { lx.fillRect(sx - 1, sy, 3, 1); lx.fillRect(sx, sy - 1, 1, 3); } }
    /* the finds: each rises out of the chest and settles in a row below it, at twice its drawing */
    const nw = im => (DQ.pixelArt && DQ.pixelArt.natOf ? DQ.pixelArt.natOf(im)[0] : 0) || im.naturalWidth, iw = im => nw(im) >= 64 ? 64 / U : nw(im) * Math.max(1, Math.round(cw / 2 / nw(im))), /* in chest pixels: a 64 x 64 drawing at one art pixel per screen pixel, a 16 x 16 one at half the chest's width */ size = Math.max(4, Math.round(64 / U)), gap = Math.max(size + Math.round(size / 3), Math.ceil((st.labelW + 10) / U));
    /* as many to a row as fit the screen, rows centred under the chest */
    const per = Math.max(1, Math.min(items.length, Math.floor((lw - 4) / gap))), rowY = r => cy + Math.round(ch * .95) + r * (size + 14);
    const slot = i => { const r = Math.floor(i / per), inRow = Math.min(per, items.length - r * per), c = i - r * per; return [cx - Math.round((inRow - 1) * gap / 2) + c * gap, rowY(r)]; };
    p.finds.forEach((f, i) => { const u = still ? T.rise : t - f.at; const lab = finds[i]; if (u < 0) { if (lab) lab.classList.remove('on'); return; }
      const im = imgOf(f.id, still ? () => cur && cur.el === el && draw(st.t) : null, K * Math.max(1, Math.round(cw / 2 / 16))); const k = Math.min(1, u / T.rise), e = 1 - Math.pow(1 - k, 3), [tx, ty] = slot(i), fx = Math.round(cx + (tx - cx) * e), fy = Math.round(cy - 4 + (ty - (cy - 4)) * e - Math.sin(k * Math.PI) * 14);
      if (im.complete && im.naturalWidth) { const w = iw(im);
        lx.fillStyle = 'rgba(255,230,160,.18)'; lx.beginPath(); lx.ellipse(fx, fy, w * .7, w * .7, 0, 0, 6.283); lx.fill(); lx.drawImage(im, fx - Math.round(w * U / 2) / U, fy - Math.round(w * U / 2) / U, w, w); }
      if (k >= 1 && lab) { lab.classList.add('on'); const pg = v => DQ.toPage ? DQ.toPage(v) : v; /* screen to page pixels: the interface zoom (js/scale.js) */ Object.assign(lab.style, { left: pg(fx * U) + 'px', top: pg((fy + Math.round(size / 2) + 3) * U) + 'px' }); }
      if (u >= 0) sound('find' + i, /^gem_/.test(f.id) ? 'gem' : 'mat_metal'); });
    x.imageSmoothingEnabled = false; x.clearRect(0, 0, cv.width, cv.height); x.drawImage(lo, 0, 0, lw * U, lh * U); /* K = U: one to one */
    coinsEl.textContent = DQ.fmt(still ? p.coins : countAt(p, t));
    const over = t >= p.end; el.classList.toggle('cm-over', over); if (over) sound('end', 'collection'); };
  /* on the shared clock while it is open (the rays keep turning); nothing runs once it is closed */
  const tick = () => { if (!cur || cur.el !== el) return false; st.t = performance.now() / 1000 - st.t0; draw(st.t); };
  const key = e => { if (!cur || cur.el !== el) return; if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (st.t < p.end) finish(); else close(); } };
  el.addEventListener('click', e => { if (e.target === doneBtn) { close(); return; } if (st.t < p.end) finish(); else close(); });
  addEventListener('keydown', key, true);
  cur = { el, tick, key, inert, done };
  if (still) { draw(st.t); hint.hidden = true; } else DQ.frame.add(tick);
  addEventListener('resize', () => cur && cur.el === el && draw(st.t), { once: true });
  setTimeout(() => doneBtn.focus({ preventScroll: true }), 0);
  return true;
};
})();
