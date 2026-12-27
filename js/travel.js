/* Idlewick: things show where they go (polish stage 3, owner 28 Nov 2026; docs/polish-pass.md "Things show where they
   go"). Objects keep their identity on screen. js/travel_rules.js holds the timings table (seconds) and the decisions as
   pure functions; this file only draws what they decide, after the game has already changed.
   - Flights: equipping flies the item from its backpack tile (or the bank, the shop, the item sheet) into its slot on
     the paper doll, which settles as it arrives; unequipping or a swap flies the old one back to the pack. Bank moves
     (deposit, withdraw, Bank all) fly between the pack and the bank (the bank button on the Hero page, the backpack
     chip on the Bank page), a sale flies the item to the purse, farm harvests and produce fly to the pack and seeds to
     their plots, a quest's rewards leave their reveal tiles for the purse, the pack and the rail rows, and restoration
     deliveries fly to the site's sign (js/restoration_fx.js). A burst is a short stream (at most 8, merged); the item's
     material sound lands with the first arrival.
   - Glides: lists that rebuild keep each thing's key (quests, choice cards, backpack and bank tiles, farm plots, pens,
     the field guide's entries and topics); a thing that moved glides from its old place, a new one rises in, one that
     went fades where it stood. Keyboard focus and scroll positions survive every rebuild.
   - Figures: a changing count turns over (a few steps) or counts (more) from its old figure: quest objectives, held
     counts on requirement tiles, backpack and bank stacks, rail levels, the field guide's counts; the purse counts
     down on spends (js/finish.js).
   The state changes first and nothing waits for a picture: every button works mid-flight, and a click or a key
   finishes every effect. Nothing here plays in a simulation, a forecast, time away or a hidden window; under Reduce
   effects and reduced motion everything stands in its end state at once. Web Animations (transform, translate,
   opacity) and the one frame clock (DQ.frame); never Math.random, never the save. tests/polish-travel.cjs. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, S = () => DQ.S, R = DQ.TRAVEL;
if (!R || !UI) return;
const T = R.T, ms = s => Math.round(s * 1000);
const COMP = 'replace'; /* glides and settles own the transform for their quarter second; hover lifts use translate */
const calm = () => document.documentElement.classList.contains('calm') || !!(S() && S().settings && S().settings.reduceFx) || matchMedia('(prefers-reduced-motion: reduce)').matches;
const popup = () => !!document.querySelector('.modal, .story-stage, .encounter-moment, #intro:not([hidden])');
/* time away (DQ.simulate) counts as offline until a moment after it returns, so the redraw that reports it moves nothing */
let simEnd = -1e9, simming = 0;
const sim0 = DQ.simulate; if (sim0) DQ.simulate = (...a) => { simming++; try { return sim0(...a); } finally { simming--; simEnd = performance.now(); } };
const gate = () => travel.enabled ? R.gate({ sim: !!(DQ.sim && DQ.sim.on), forecasting: !!DQ.forecasting, hidden: document.hidden, offline: simming > 0 || performance.now() - simEnd < ms(T.offline), calm: calm(), popup: popup() }) : 'still';
const page = v => DQ.toPage ? DQ.toPage(v) : v;
const zoom = () => DQ.zoom || 1;
const box = r => r && { left: r.left, top: r.top, width: r.width, height: r.height, right: r.right, bottom: r.bottom };
const visible = r => !!r && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
const shown = el => !!el && el.isConnected && el.getClientRects().length > 0 && visible(el.getBoundingClientRect());
const q1 = sel => document.querySelector(sel);
const stats = { flights: 0, landed: 0, hurried: 0, merged: 0, glides: 0, appears: 0, leaves: 0, rolls: 0, turns: 0, settles: 0, focus: 0, kinds: {} };
const log = [];
const note = (type, o) => { log.push({ type, at: Math.round(performance.now()), ...o }); if (log.length > 60) log.shift(); };
const travel = DQ.flights = { enabled: true, off: {}, stats, log };

/* ---------- a click or a key finishes every effect ---------- */
const live = new Set();
const keep = e => { live.add(e); return e; };
const hurry = () => { if (!live.size) return; stats.hurried++; for (const e of [...live]) { live.delete(e); try { e.finish(); } catch (x) {} } };
document.addEventListener('pointerdown', hurry, { capture: true, passive: true });
document.addEventListener('keydown', e => { if (!e.repeat) hurry(); }, { capture: true, passive: true });
const trackAnim = a => { if (!a) return a; const e = keep({ finish: () => { try { a.finish(); } catch (x) { try { a.cancel(); } catch (y) {} } } }); const off = () => live.delete(e); a.addEventListener('finish', off); a.addEventListener('cancel', off); return a; };

/* ---------- where things are kept ---------- */
const packTarget = () => [q1('#hud .tnav-pack'), q1('#hud .h-hero')].find(shown) || null;
const heroTarget = () => [q1('#hud .h-hero')].find(shown) || null;
const purse = () => [q1('#hud .h-coin'), q1('.hud .h-coin')].find(shown) || null;
const esc = id => CSS.escape(String(id));
const packTile = id => { const el = q1(`#view #packgrid .slot[data-a="${esc(id)}"]`); return shown(el) ? el : null; };
const bankTile = id => { const el = q1(`#view #bankgrid .slot[data-a="${esc(id)}"]`); return shown(el) ? el : null; };
const bankDoor = () => [q1('#view [data-do="go"][data-a="bank"]'), q1('#view [data-do="hub"][data-a="hero"]')].find(shown) || null;
const slotEl = s => { const el = q1(`#view .ds-${s} > .eq`); return shown(el) ? el : null; };
const dest = (place, id, g) => {
  if (place === 'pack') return packTile(id) || packTarget();
  if (place === 'bank') return bankTile(id) || bankDoor();
  if (place.startsWith('slot:')) return slotEl(place.slice(5)) || heroTarget();
  if (place === 'sink') return g.sink ? g.sink(id) : null;
  return null;
};

/* ---------- the item's own sprite, at a whole-number scale of its drawn size ---------- */
const spriteOf = id => { const A = DQ.pixelArt, u = A && A.itemUrl && A.itemUrl(id); if (u) return u;
  const t = document.createElement('template'); t.innerHTML = DQ.itemIco ? DQ.itemIco(D.ITEMS[id]) : ''; const img = t.content.querySelector('img'); return img ? img.getAttribute('src') : null; };
/* a drawn sprite's own size, read from its PNG header when the art system did not note a logical size */
const pngSize = src => { try { const m = /^data:image\/png;(?:k=[\d.]+;)?base64,(.{32})/.exec(src); if (!m) return null; const b = atob(m[1]), u = i => (b.charCodeAt(i) << 24 | b.charCodeAt(i + 1) << 16 | b.charCodeAt(i + 2) << 8 | b.charCodeAt(i + 3)) >>> 0;
  const w = u(16), h = u(20); return w > 0 && h > 0 && w < 4096 ? [w, h] : null; } catch (e) { return null; } };
const artOf = (id, target = 32) => {
  if (id === 'coins') return { html: DQ.ico ? DQ.ico('coin') : '', w: 16 };
  const src = spriteOf(id); if (!src) return null;
  const A = DQ.pixelArt || {}, lg = (A.logicalOf && A.logicalOf(src)) || pngSize(src) || [16, 16], k = R.scaleFor(lg[0], target);
  return { src, w: lg[0] * k, h: lg[1] * k };
};

/* ---------- arrivals: the place settles; a chip gulps; the purse takes ---------- */
const bump = (el, cls, t) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); setTimeout(() => el.classList.remove(cls), ms(t) + 60); };
const arrive = el => {
  if (!el || !el.isConnected || calm()) return; stats.settles++;
  if (el.matches('.tnav-pack')) return bump(el, 'pack-gulp', .42);
  if (el.matches('.h-hero')) return bump(el, 'pack-bounce', .42);
  if (el.matches('.h-coin')) return bump(el, 'lw-take', T.ui);
  el.animate([{ transform: 'translateY(-3px)' }, { transform: 'none' }], { duration: ms(T.settle), easing: R.EASE, composite: COMP });
};

/* ---------- one flight ---------- */
/* everything in flight is drawn by a small pool of elements in one layer, added to the page once: putting a new element
   into this page restyles all of it (about 900 elements, its html:has() rules; measured 28 Nov 2026), so a flight only
   fills a waiting element (its picture, place and figure) and hides it again when it lands */
const POOL = T.flight.live + 12;
let hostEl = null; const pool = [];
const layer = () => {
  if (hostEl && hostEl.isConnected) return hostEl;
  hostEl = document.createElement('div'); hostEl.id = 'lw-travel-layer'; hostEl.setAttribute('aria-hidden', 'true'); pool.length = 0;
  for (let i = 0; i < POOL; i++) { const el = document.createElement('span'); el.className = 'lw-travel'; el.dataset.k = 'idle';
    el.innerHTML = '<img alt="" width="32" height="32"><span class="lw-tx-ic"></span><b class="mono"> </b>'; /* sized here at a whole-number scale, so the page's pixel snapper leaves it alone (no .pxa) */ hostEl.appendChild(el); pool.push(el); }
  document.body.appendChild(hostEl); return hostEl;
};
const borrow = () => { layer(); return pool.find(e => e.dataset.k === 'idle') || null; };
const giveBack = el => { el.getAnimations().forEach(a => { try { a.cancel(); } catch (x) {} }); el.dataset.k = 'idle'; };
const dress = (el, art, n, kind) => {
  const img = el.firstElementChild, ic = img.nextElementSibling, b = ic.nextElementSibling;
  if (art.src) { if (img.getAttribute('src') !== art.src) img.setAttribute('src', art.src); if (+img.getAttribute('width') !== art.w || +img.getAttribute('height') !== (art.h || art.w)) { img.setAttribute('width', art.w); img.setAttribute('height', art.h || art.w); } }
  else if (ic.innerHTML !== art.html) ic.innerHTML = art.html;
  b.firstChild.nodeValue = n > 1 ? '×' + (DQ.fmt ? DQ.fmt(n) : n) : ' ';
  el.dataset.k = art.src ? 'img' : 'ic'; el.dataset.n = n > 1 ? '1' : ''; el.dataset.kind = kind || '';
};
const flying = () => [...live].filter(e => e.flight).length;
const fly = o => { if (travel.off.flights) return null;
  const from = o.from, to = o.to && (o.to.getBoundingClientRect ? o.to.getBoundingClientRect() : o.to);
  if (!from || !to || !visible(from) || !visible(to)) return null;
  const art = o.art || artOf(o.id); if (!art) return null;
  const el = borrow(); if (!el) return null;
  dress(el, art, o.n, o.kind);
  const half = art.w / 2, x0 = page(from.left + from.width / 2) - half, y0 = page(from.top + from.height / 2) - half, x1 = page(to.left + to.width / 2) - half, y1 = page(to.top + to.height / 2) - half;
  Object.assign(el.style, { left: x0.toFixed(1) + 'px', top: y0.toFixed(1) + 'px' });
  const anim = el.animate(R.arc(x0, y0, x1, y1), { duration: ms(o.dur), delay: ms(o.delay || 0), easing: R.ARC, fill: 'backwards' });
  stats.flights++; stats.kinds[o.kind] = (stats.kinds[o.kind] || 0) + 1; note('flight', { kind: o.kind, id: o.id, n: o.n || 1 });
  let done = false;
  const land = hurried => { if (done) return; done = true; live.delete(entry); giveBack(el); stats.landed++; note('land', { kind: o.kind, id: o.id, hurried: !!hurried });
    if (o.await) o.await.classList.remove('lw-await');
    if (!hurried) arrive(o.settle ? o.settle() : o.to && o.to.isConnected ? o.to : null);
    if (o.onLand) o.onLand(hurried); };
  const entry = keep({ flight: true, finish: () => { land(true); try { anim.cancel(); } catch (x) {} } });
  anim.onfinish = () => land(false); anim.oncancel = () => { if (!done) land(true); };
  if (o.await && o.await.classList) o.await.classList.add('lw-await');
  return { anim, land, at: (o.delay || 0) + o.dur };
};
travel.fly = fly;

/* ---------- a quest accepted (owner, 27 Dec 2026: no "Accepted" toast) ---------- */
/* its giver's portrait flies from the quest's card, or the button that took it, to the quest row under the menu, which now
   shows that quest, and the row lights steel blue for a moment; without motion the row lights and nothing flies */
let lit = 0;
const lightRow = () => { const row = q1('#quest-strip'); if (!row) return; row.classList.remove('qt-taken'); void row.offsetWidth; row.classList.add('qt-taken'); clearTimeout(lit); lit = setTimeout(() => row.classList.remove('qt-taken'), ms(T.taken)); };
DQ.questTaken = id => { const q = D.QM[id], g = gate(); if (!q || g === 'drop') return;
  const face = [q1(`#q-${esc(id)} .portrait, #q-${esc(id)} img[data-folk]`), q1(`#view .qrow[data-a="${esc(id)}"] .qr-face`)].find(shown), from = face ? box(face.getBoundingClientRect()) : pressRect();
  const t = document.createElement('template'); t.innerHTML = DQ.folkPortrait ? DQ.folkPortrait(q.giver, 40) : ''; const src = t.content.querySelector('img')?.getAttribute('src');
  /* the page redraws first, then the portrait leaves from where it was */
  requestAnimationFrame(() => { const to = [q1('#quest-strip .qt-emblem'), q1('#quest-strip')].find(shown); let f = null;
    if (g === 'show' && src && from && to) { const lg = (DQ.pixelArt?.logicalOf && DQ.pixelArt.logicalOf(src)) || pngSize(src) || [32, 32], k = R.scaleFor(lg[0], 48); f = fly({ from, to, art: { src, w: lg[0] * k, h: lg[1] * k }, dur: T.flight.quest, kind: 'quest', id, onLand: lightRow }); }
    if (!f) lightRow(); }); };

/* ---------- the material sound lands with the arrival ---------- */
let held = null;
const sound0 = DQ.itemSound;
if (sound0) DQ.itemSound = (id, ...r) => { if (held) { held.push(id); return DQ.itemMaterial ? DQ.itemMaterial(id) : null; } return sound0(id, ...r); };
const release = ids => { if (sound0) for (const id of ids) sound0(id); };

/* ---------- gestures: what moved where, read from the save before and after the action ---------- */
const snapState = () => { const s = S(); return { inv: { ...s.inv }, bank: { ...s.bank }, equip: { ...s.equip }, ammo: { ...(s.ammo || {}) }, coins: s.coins || 0, xp: { ...s.xp } }; };
const rectsNow = () => {
  const m = new Map(), put = (k, el) => { if (el && el.getClientRects().length) m.set(k, box(el.getBoundingClientRect())); };
  for (const el of document.querySelectorAll('#view #packgrid .slot[data-a]')) put('pack:' + el.dataset.a, el);
  for (const el of document.querySelectorAll('#view #bankgrid .slot[data-a]')) put('bank:' + el.dataset.a, el);
  for (const el of document.querySelectorAll('#view .ds > .eq')) { const s = [...el.parentElement.classList].find(c => c.startsWith('ds-')); if (s) put('slot:' + s.slice(3), el); }
  put('detail', q1('#view #detailbox .dt-h .itm') || q1('#selbar .sb-ic')); put('hero', heroTarget()); put('packchip', packTarget()); put('bankdoor', bankDoor()); put('purse', purse());
  return m;
};
let lastPress = null;
const pressAt = t => { const b = t && t.closest && t.closest('button,[data-do]'); if (b) lastPress = { el: b, rect: box(b.getBoundingClientRect()), at: performance.now() }; };
document.addEventListener('pointerdown', e => pressAt(e.target), { capture: true, passive: true });
document.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') pressAt(document.activeElement); }, { capture: true, passive: true });
/* the art of the item inside what was pressed (a shop card, the sheet), else the pressed thing itself */
const pressRect = (el, id) => {
  const p = el && el.getBoundingClientRect ? { el, rect: box(el.getBoundingClientRect()) } : lastPress && performance.now() - lastPress.at < 4000 ? lastPress : null;
  if (!p) return null;
  const host = p.el && p.el.closest && p.el.closest('.illustrated-card,.shop-task,.srow,.detail,.selbar,.lo-card');
  const art = host && id && host.querySelector(`[data-tip="item:${esc(id)}"] img, img`);
  return art && art.isConnected ? box(art.getBoundingClientRect()) : p.rect;
};
/* where a thing leaves from: the first of its places that was on screen (its tile, the item sheet, what was pressed,
   then the chip or door it is kept behind) */
const first = (...list) => { for (const f of list) { const r = typeof f === 'function' ? f() : f; if (r && visible(r)) return r; } return null; };
const source = (place, id, g, rects, i) => {
  if (place === 'pack') return first(rects.get('pack:' + id), UI.sel === id && UI.selFrom !== 'bank' && rects.get('detail'), () => g.press(id), rects.get('packchip'));
  if (place === 'bank') return first(rects.get('bank:' + id), UI.sel === id && UI.selFrom === 'bank' && rects.get('detail'), () => g.press(id), rects.get('bankdoor'));
  if (place.startsWith('slot:')) return first(rects.get(place), rects.get('hero'));
  if (place === 'origin') return first(g.origins && g.origins.length ? g.origins[i % g.origins.length] : null, () => g.press(id));
  return null;
};
let depth = 0;
const claimed = new Set(); /* tiles that left in a flight fade no ghost */
const gesture = (name, opt = {}) => {
  const f = UI.DO[name]; if (typeof f !== 'function' || f.__travel) return;
  const w = (...a) => {
    if (depth || gate() === 'drop') return f(...a);
    const g = gate(), before = snapState(), rects = g === 'show' ? rectsNow() : null, el = a.find(x => x && x.nodeType === 1) || null;
    const ctx = { name, args: a, press: id => pressRect(el, id), pre: opt.pre ? opt.pre(a, rects) : null };
    claimed.clear(); held = []; depth++; let r, sounds = [];
    try { r = f(...a); } finally { depth--; sounds = held || []; held = null; }
    try { if (g === 'show' && gate() === 'show') { const at = launch(ctx, before, snapState(), rects, opt); if (at >= 0) { landSound(sounds, at); return r; } } }
    catch (e) { console.error('travel', e); }
    release(sounds); return r;
  };
  w.__travel = true; UI.DO[name] = w;
};
/* the held sounds play when the first flight lands, or at once when a click or a key finishes the flights */
const landSound = (ids, at) => { if (!ids.length) return; let out = false;
  const go = () => { if (out) return; out = true; live.delete(e); clearTimeout(t); release(ids); }, e = keep({ finish: go }), t = setTimeout(go, ms(at)); };
/* returns when the first flight lands (seconds), or -1 when nothing flew */
const launch = (ctx, before, after, rects, opt) => {
  let list = R.moves(before, after);
  if (opt.sale) list = list.map(m => m.to === 'sink' ? { ...m, sale: true } : m);
  const g = { press: ctx.press, origins: opt.origins ? opt.origins(ctx, before, after) : null, sink: opt.sink ? id => opt.sink(ctx, id) : null };
  const plan = R.burst(list, { live: flying() }); stats.merged += plan.merged;
  let soonest = Infinity, i = 0;
  for (const m of plan.flights) {
    const from = source(m.from, m.id, g, rects, i), to = dest(m.to, m.id, g); i++;
    if (!from || !to) continue;
    /* a tile or slot that is new in this rebuild waits, empty, for what is flying into it */
    const fresh = to.closest && to.closest('#view') && (to.matches('.slot') ? !rects.has((to.closest('#bankgrid') ? 'bank:' : 'pack:') + m.id) : to.matches('.eq'));
    if (fresh) to.getAnimations().forEach(x => { if (x.id === 'lw-appear') x.cancel(); });
    if (m.from === 'pack' || m.from === 'bank') claimed.add((m.from === 'pack' ? 'p:' : 'b:') + m.id);
    const kind = R.flightKind(m), fl = fly({ id: m.id, n: m.n, from, to, dur: m.dur, delay: m.delay + (from.delay || 0), kind, await: fresh ? to : null });
    if (!fl) continue;
    soonest = Math.min(soonest, fl.at);
    if (to.matches && to.matches('.slot')) delayRoll('s|' + (to.closest('#bankgrid') ? 'bank:' : 'pack:') + m.id, fl.at);
  }
  if (opt.coins && after.coins > before.coins) soonest = Math.min(soonest, coinFlights(after.coins - before.coins, opt.coins(ctx)));
  if (opt.xp) flowXp(before, after, opt.xp(ctx));
  if (plan.flights.length || list.length) note('gesture', { name: ctx.name, moves: list.length, flights: plan.flights.length, merged: plan.merged });
  return isFinite(soonest) ? soonest : -1;
};

/* coins: a few coins from where the reward was to the purse; the purse takes the first */
const coinFlights = (coins, from) => {
  const to = purse(); if (!from || !to) { note('skip', { kind: 'coins', purse: !!to }); return Infinity; }
  const n = Math.min(T.reward.coins, coins >= 1000 ? 3 : coins >= 100 ? 2 : 1); let first = Infinity;
  for (let i = 0; i < n; i++) { const fl = fly({ id: 'coins', art: artOf('coins'), from: from.rect || from, to, dur: T.flight.reward, delay: (from.delay || 0) + i * T.flight.stagger, kind: 'coins' }); if (fl) first = Math.min(first, fl.at); }
  return first;
};
/* XP drifts into each skill's rail row (js/ui_feel.js DQ.flowXp) as its tile pops */
const flowXp = (before, after, at) => {
  if (!DQ.flowXp) return;
  const gains = Object.keys(after.xp).map(sk => [sk, (after.xp[sk] || 0) - (before.xp[sk] || 0)]).filter(([, v]) => v > 0).slice(0, 4);
  for (const [sk, v] of gains) { const o = at && at(sk); const go = () => { if (gate() === 'show') DQ.flowXp(sk, Math.round(v), o && o.el && o.el.isConnected ? o.el : undefined); };
    const d = o ? o.delay || 0 : 0; if (d > 0) { const e = keep({ finish: () => { clearTimeout(t); live.delete(e); } }), t = setTimeout(() => { live.delete(e); go(); }, ms(d)); } else go(); }
};

/* ---------- the gestures ---------- */
['equip', 'unequip', 'deposit', 'withdraw', 'depositall', 'loapply', 'loprev'].forEach(n => gesture(n));
gesture('sell', { sale: true, sink: () => purse() });
/* a house's rent: the coins leave its strongbox in the room picture (js/houses.js) for the purse */
gesture('houserent', { coins: ctx => { const el = q1('#view .house-scene .hs-box'); return el && shown(el) ? { rect: box(el.getBoundingClientRect()) } : (ctx.press() ? { rect: ctx.press() } : null); } });
let sinkI = 0;
/* farm: what grew leaves the plot or pen for the pack; seeds go into the plots they were planted in */
const plotState = () => (S().farm && S().farm.plots || []).map(p => p && p.crop || null);
const plotEl = i => { const el = q1(`#view .plots .plot[data-i="${i}"]`); return shown(el) ? el : null; };
const penEl = i => { const el = q1(`#view .farm-an[data-i="${i}"]`); return shown(el) ? el : null; };
const farmPre = () => (sinkI = 0, { plots: plotState(), rects: plotState().map((c, i) => { const el = plotEl(i); return el ? box(el.getBoundingClientRect()) : null; }),
  pens: (S().farm && S().farm.animals || []).map(a => a ? a.stored : 0), penRects: (S().farm && S().farm.animals || []).map((a, i) => { const el = penEl(i); return el ? box(el.getBoundingClientRect()) : null; }) });
const farmOrigins = ctx => { const p = ctx.pre, now = plotState(), out = [];
  now.forEach((c, i) => { if (p.plots[i] && p.plots[i] !== c && p.rects[i]) out.push(p.rects[i]); });
  (S().farm.animals || []).forEach((a, i) => { if (a && p.pens[i] > a.stored && p.penRects[i]) out.push(p.penRects[i]); });
  return out; };
const farmSink = ctx => { const p = ctx.pre, now = plotState(), list = now.map((c, i) => (!p.plots[i] && c ? i : -1)).filter(i => i >= 0); if (!list.length) return null;
  const i = list[sinkI++ % list.length], el = plotEl(i); return el; };
for (const n of ['plot', 'plantall', 'harvestall', 'collect', 'yardcollect', 'collectall']) gesture(n, { pre: farmPre, origins: ctx => farmOrigins(ctx), sink: ctx => farmSink(ctx) });
/* a quest's rewards leave their tiles in the reveal (js/quest_claim.js) as each pops in; elsewhere, the button */
const tileAt = sel => { const el = q1('#view .quest-reveal ' + sel); if (!el) return null; const i = +el.style.getPropertyValue('--i') || 0, delay = T.reward.pop + i * T.reward.stagger; return { el, rect: { ...box(el.getBoundingClientRect()), delay }, delay }; };
gesture('qclaim', {
  origins: ctx => { const ids = Object.keys((D.QM[ctx.args[0]] || {}).reward && D.QM[ctx.args[0]].reward.items || {}); return ids.map(id => { const t = tileAt(`[data-rw="item:${esc(id)}"]`); return t ? t.rect : null; }).filter(Boolean); },
  coins: ctx => tileAt('[data-rw="coins"]') || (ctx.press() ? { rect: ctx.press() } : null),
  xp: ctx => sk => tileAt(`[data-rw="xp:${esc(sk)}"]`)
});

/* ---------- lists that rebuild: first, last, invert, play ---------- */
const SETS = [
  ['quest', '#view .qlist .qrow[data-a]'], ['card', '#view .illustrated-card[data-task-id]'], ['pack', '#view #packgrid .slot[data-a]', true], ['bank', '#view #bankgrid .slot[data-a]', true],
  ['plot', '#view .plots .plot[data-i]'], ['guide', '#view .guide-entry-list .gt[data-a]'], ['topic', '#view .guide-index .gi[data-a]']
];
const MAX_GLIDES = 160;
const measure = () => {
  const out = [], ae = document.activeElement; let focus = null;
  for (const [kind, sel, ghost] of SETS) {
    const els = document.querySelectorAll(sel); if (!els.length) { out.push(null); continue; }
    const m = new Map(); let n = 0;
    for (const el of els) { const k = R.keyOf(kind, el.dataset); if (!k) continue;
      const r = n++ < MAX_GLIDES ? box(el.getBoundingClientRect()) : null, img = ghost && r && visible(r) ? el.querySelector('img') : null;
      m.set(k, { r, img: img ? { src: img.getAttribute('src'), w: img.offsetWidth, h: img.offsetHeight, r: box(img.getBoundingClientRect()) } : null });
      if (el === ae) focus = { kind, sel, key: k, index: n - 1 }; }
    out.push(m);
  }
  return { sets: out, focus };
};
let ghosts = [];
const ghostFlush = () => { const list = ghosts; ghosts = []; if (gate() !== 'show' || travel.off.ghosts) return;
  for (const g of list.slice(0, 12)) { if (claimed.has(g.key) || !g.img) continue;
    const el = borrow(); if (!el) break; dress(el, { src: g.img.src, w: g.img.w, h: g.img.h }, 0, 'leave'); el.dataset.k = 'ghost';
    Object.assign(el.style, { left: page(g.img.r.left).toFixed(1) + 'px', top: page(g.img.r.top).toFixed(1) + 'px' }); stats.leaves++;
    const a = el.animate([{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: '0 4px' }], { duration: ms(T.leave), easing: R.EASE });
    a.onfinish = a.oncancel = () => giveBack(el); trackAnim(a); }
  claimed.clear(); };
const glide = before => {
  const z = zoom(), vw = innerWidth, vh = innerHeight; let n = 0;
  SETS.forEach(([kind, sel, ghost], si) => {
    const old = before.sets[si]; if (!old) return;
    const now = new Set();
    for (const el of document.querySelectorAll(sel)) {
      const k = R.keyOf(kind, el.dataset); if (!k) continue; now.add(k);
      const o = old.get(k);
      if (o) { if (!o.r || n >= MAX_GLIDES || travel.off.glides) continue; const d = R.flipDelta(o.r, el.getBoundingClientRect(), { zoom: z, vw, vh }); if (!d) continue; n++; stats.glides++;
        trackAnim(el.animate([{ transform: `translate(${d.dx}px, ${d.dy}px)` }, { transform: 'none' }], { duration: ms(T.glide.dur), easing: R.EASE, composite: COMP })); }
      else if (old.size && !travel.off.appears && shown(el)) { stats.appears++;
        const a = el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: getComputedStyle(el).opacity, transform: 'none' }], { id: 'lw-appear', duration: ms(T.appear), easing: R.EASE, composite: COMP }); trackAnim(a); }
    }
    if (ghost) for (const [k, o] of old) if (!now.has(k) && o.img && visible(o.img.r)) ghosts.push({ key: k, img: o.img });
  });
  if (n) note('glide', { n, view: UI.view });
  if (ghosts.length) queueMicrotask(ghostFlush);
};
/* focus through a rebuild: the same thing, or the one now at its place */
const refocus = before => {
  const f = before.focus; if (!f) return; const ae = document.activeElement;
  if (ae && ae !== document.body && ae.isConnected) return;
  const els = [...document.querySelectorAll(f.sel)], keys = els.map(el => R.keyOf(f.kind, el.dataset)), i = R.focusAfter(f.key, f.index, keys);
  if (i >= 0) { els[i].focus({ preventScroll: true }); stats.focus++; }
};

/* ---------- figures that change ---------- */
const memory = new Map(), rolls = new Map();
const scope = e => (e.closest('#view') ? 'v|' : 'c|');
const inline = e => getComputedStyle(e).display === 'inline';
/* a figure changes its text node in place (no new node: a new child restyles more of this page) */
const put = (el, s) => { const t = el.firstChild; if (t && t.nodeType === 3 && !t.nextSibling) { if (t.nodeValue !== s) t.nodeValue = s; } else el.textContent = s; };
const step = (dt, now) => {
  for (const [key, r] of rolls) {
    const t = (now - r.t0) / 1000, v = R.rollValue(r.plan, r.from, r.to, t);
    if (v !== r.shown) { r.shown = v;
      for (const [el, fin] of r.els) { if (!el.isConnected) { r.els.delete(el); continue; } if (el.childElementCount) continue;
        put(el, v === r.to ? fin.text : R.withNumber(fin.text, fin.tok, v));
        if (r.plan.mode === 'turn' && t >= 0 && !fin.inl) { /* read when the figure was registered: a style read inside the frame would force the page's pending restyle into polish's time */ stats.turns++; el.animate(R.turnFrames(), { duration: ms(Math.min(T.ui, T.count.step * 1.6)), easing: R.EASE }); } } }
    if (t >= r.plan.dur) rolls.delete(key);
  }
  if (!rolls.size) { ticking = false; live.delete(rollEntry); return false; }
};
let ticking = false;
const tick = () => { if (!ticking) { ticking = true; DQ.frame.add(step); } };
const endRolls = () => { for (const [, r] of rolls) for (const [el, fin] of r.els) if (el.isConnected && !el.childElementCount) put(el, fin.text); rolls.clear(); };
const rollEntry = { finish: () => endRolls() };
const startRoll = (key, el, from, to, text, tok, spend) => { if (travel.off.rolls) return;
  const plan = R.rollPlan(from, to, { spend }); if (!plan) return;
  let r = rolls.get(key);
  if (r && r.to === to) { r.els.set(el, { text, tok, inl: inline(el) }); if (r.shown !== to) put(el, R.withNumber(text, tok, r.shown)); return; }
  const now = performance.now(), at = r ? r.shown : from;
  r = { from: at, to, plan: R.rollPlan(at, to, { spend }) || plan, t0: now, shown: at, els: new Map([[el, { text, tok, inl: inline(el) }]]) };
  rolls.set(key, r); stats.rolls++; note('roll', { key, from: at, to });
  put(el, R.withNumber(text, tok, at)); live.add(rollEntry); tick();
};
const delayRoll = (key, sec) => { const r = rolls.get(key); if (r) r.t0 = performance.now() + ms(sec); };
const seen = (key, el, text) => {
  const tok = R.numToken(text); if (!tok) { memory.delete(key); return; }
  const v = tok.value, r = rolls.get(key);
  if (r && r.to === v) { r.els.set(el, { text, tok, inl: inline(el) }); if (r.shown !== v && !el.childElementCount) put(el, R.withNumber(text, tok, r.shown)); return; }
  const m = memory.get(key); memory.set(key, v);
  if (m == null || m === v) return;
  if (gate() !== 'show' || el.childElementCount || !shown(el)) { if (r) rolls.delete(key); return; }
  startRoll(key, el, r ? r.shown : m, v, text, tok);
};
/* the live figures: bound with data-b (ui_core.js binders), so the key survives every rebuild */
const BOUND = ['qtxt', 'ing', 'count', 'lvl', 'combat', 'adv', 'totlvl', 'pencount', 'trough', 'runes', 'packn', 'unlockcount', 'qsteps', 'packchip'];
for (const k of BOUND) { const f = UI.B[k]; if (typeof f !== 'function') continue;
  UI.B[k] = (e, ...a) => { const r = f(e, ...a); try { if (travel.enabled) seen(scope(e) + e.dataset.b, e, e.textContent); } catch (x) {} return r; }; }
/* the figures drawn into the page itself: keyed by what they count */
const STATIC = [
  ['#view #packgrid .slot[data-a] > .n', e => 'pack:' + e.parentElement.dataset.a],
  ['#view #bankgrid .slot[data-a] > .n', e => 'bank:' + e.parentElement.dataset.a],
  ['#view .need-tile .nt-c', e => { const t = e.closest('.need-tile'); return t && t.dataset.tip ? 'need:' + t.dataset.tip : null; }],
  ['#view .guide-entry-list .gt[data-a] .gt-status', e => 'gt:' + e.closest('.gt').dataset.a],
  ['#view .guide-index .gi[data-a] > em', e => 'gi:' + e.parentElement.dataset.a]
];
const scanStatic = () => { for (const [sel, keyOf] of STATIC) for (const el of document.querySelectorAll(sel)) { if (el.childElementCount) continue; const k = keyOf(el); if (k) seen('s|' + k, el, el.textContent); } };
const forget = () => { for (const k of [...memory.keys()]) if (!k.startsWith('c|')) memory.delete(k); for (const k of [...rolls.keys()]) if (!k.startsWith('c|')) rolls.delete(k); };

/* ---------- every rebuild of the page ---------- */
let lastView = UI.view;
const render0 = UI.render;
UI.render = (fresh, ...rest) => {
  const same = !fresh && UI.view === lastView && travel.enabled, g = same ? gate() : 'drop';
  let before = null;
  if (same) { try { before = measure(); } catch (e) { before = null; } }
  else if (fresh || UI.view !== lastView) { forget(); claimed.clear(); } /* a new page: figures start from what it shows */
  const r = render0(fresh, ...rest);
  try {
    lastView = UI.view;
    if (before) { if (g === 'show') glide(before); else claimed.clear(); refocus(before); }
    if (travel.enabled) scanStatic();
  } catch (e) { console.error('travel', e); }
  return r;
};
/* calm turned on mid-effect: everything stands at its end */
DQ.on && DQ.on('settings', () => { if (calm()) hurry(); });

Object.assign(travel, {
  hurry, gate, live: () => live.size, flying,
  rolling: () => [...rolls.keys()],
  /* tests and the Art showcase: a flight between two elements, through the same gate */
  flyBetween: (id, fromEl, toEl, kind = 'test', n = 1) => gate() === 'show' && fromEl && toEl ? !!fly({ id, n, from: box(fromEl.getBoundingClientRect()), to: toEl, dur: T.flight.reward, kind }) : false,
  /* restoration deliveries (js/restoration_fx.js) and anyone else: a stream of flights to one place */
  stream: (items, toEl, kind = 'deliver', cap = T.deliver.cap) => {
    if (gate() !== 'show' || !toEl) return 0; let n = 0;
    (items || []).slice(0, cap).forEach((it, i) => { if (fly({ id: it.id, art: it.art, n: it.n, from: it.from, to: toEl, dur: T.flight[kind] || T.flight.reward, delay: i * T.flight.stagger, kind })) n++; });
    return n;
  }
});
})();
