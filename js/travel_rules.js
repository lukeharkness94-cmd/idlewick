/* Idlewick: things show where they go, the rules (polish stage 3, owner 28 Nov 2026: "Things show where they go";
   docs/polish-pass.md). Objects keep their identity on screen: something that moves between lists glides there,
   something gained travels to where it is stored, and a changing value counts from its old figure.
   This file is only the timings table (seconds, read by the picture and the sound alike) and the decisions, as pure
   functions: no DOM, no audio, no Math.random, nothing read from or written to the save, so Node can test them
   (tests/polish-travel.cjs). js/travel.js draws and wires what these decide. */
(() => {
const DQ = window.DQ;

/* ---------- the timings, in seconds ---------- */
const T = {
  /* interface motion: a list that reorders glides to its new places, a stack that appears fades and rises in, one that
     goes fades where it stood, the slot or tile something lands in settles; ease-out, about a quarter second, no bounce */
  ui: .25,
  glide: { dur: .25, min: 2 },
  appear: .22, leave: .22, settle: .25,
  /* flights: an item from where it was to where it is kept (0.35 to 0.7 s); a burst leaves one after another, at most
     cap at once (Bank all is a short stream, never one flight per item), and never more than live in the air */
  flight: { equip: .45, back: .45, bank: .5, sale: .45, reward: .6, deliver: .6, quest: .6, farm: .5, stagger: .06, cap: 8, live: 12 },
  /* the item's material sound (js/audio.js DQ.itemSound) lands with the first flight's arrival */
  sound: { at: 'land' },
  /* a changing figure: up to turnMax steps turn over one by one (the new figure rises in), more count up with an
     ease-out that takes longer for a bigger change; a spend counts down quickly so a price is never in doubt */
  count: { step: .14, turnMax: 3, min: .35, max: .9, perDecade: .15, spend: .35, frames: 12 },
  /* a quest's rewards (js/quest_claim.js): each tile pops in after the one before, and its reward leaves for where it
     goes as it pops */
  reward: { pop: .26, stagger: .16, coins: 3 },
  /* a quest accepted: how long the quest row stays lit in steel blue once its giver's portrait lands there */
  taken: 1.4,
  /* restoration deliveries: at most this many items fly to the site's sign */
  deliver: { cap: 6 },
  /* time away is reported by the redraws that follow it: for this long after a catch-up nothing moves */
  offline: 1
};
const EASE = 'cubic-bezier(.16,1,.3,1)'; /* ease-out, no overshoot */
const ARC = 'cubic-bezier(.45,.05,.35,1)';

/* ---------- when an effect may play ---------- */
/* drop: nothing at all (a simulation, a forecast, time away, a hidden window); still: the end state at once, nothing
   moves (Reduce effects, the device's reduced motion, or a pop-up over the page); show: play it */
const gate = ({ sim = false, forecasting = false, hidden = false, offline = false, calm = false, popup = false } = {}) => {
  if (sim || forecasting || hidden || offline) return 'drop';
  return calm || popup ? 'still' : 'show';
};

/* ---------- where things went ---------- */
/* before and after: { inv, bank, equip, ammo } as plain counts. The result lists every item that changed place, as
   { id, n, from, to } with places 'pack', 'bank', 'slot:<slot>', 'origin' (it came from the thing you acted on: a
   plot, a pen, a quest) and 'sink' (it left for the thing you acted on: a sale, a planted plot, a site). Equipment
   arrivals take from the pack first, then the bank; what leaves a slot goes back to the pack (or the bank when only
   the bank grew). */
const slotsOf = s => { const o = {}; for (const [k, v] of Object.entries((s && s.equip) || {})) if (v && k !== 'ammo') o[k] = v; if (s && s.ammo && s.ammo.id && s.ammo.n > 0) o.ammo = s.ammo.id; return o; };
const moves = (before = {}, after = {}) => {
  const out = [], inv = {}, bank = {};
  const ids = new Set([...Object.keys(before.inv || {}), ...Object.keys(after.inv || {}), ...Object.keys(before.bank || {}), ...Object.keys(after.bank || {})]);
  for (const id of ids) { inv[id] = ((after.inv || {})[id] || 0) - ((before.inv || {})[id] || 0); bank[id] = ((after.bank || {})[id] || 0) - ((before.bank || {})[id] || 0); }
  const s0 = slotsOf(before), s1 = slotsOf(after), ammoN = s => (s && s.ammo && s.ammo.n) || 0;
  const take = (id, n, store) => { const d = store[id] || 0; if (d < 0) { const k = Math.min(n, -d); store[id] = d + k; return k; } return 0; };
  const put = (id, n, store) => { const d = store[id] || 0; if (d > 0) { const k = Math.min(n, d); store[id] = d - k; return k; } return 0; };
  for (const slot of new Set([...Object.keys(s0), ...Object.keys(s1)])) {
    const a = s0[slot], b = s1[slot];
    /* the old item leaves its slot first, so a swap reads: new one in, old one back */
    if (a && a !== b) { const n = slot === 'ammo' ? Math.max(1, ammoN(before)) : 1, p = put(a, n, inv), q = p < n ? put(a, n - p, bank) : 0;
      out.push({ id: a, n, from: 'slot:' + slot, to: p || !q ? 'pack' : 'bank' }); }
    if (b && a !== b) { const n = slot === 'ammo' ? Math.max(1, ammoN(after)) : 1, p = take(b, n, inv), q = p < n ? take(b, n - p, bank) : 0;
      out.unshift({ id: b, n, from: p ? 'pack' : q ? 'bank' : 'origin', to: 'slot:' + slot }); }
    else if (b && a === b && slot === 'ammo' && ammoN(after) > ammoN(before)) { const n = ammoN(after) - ammoN(before); const p = take(b, n, inv); out.push({ id: b, n, from: p ? 'pack' : 'bank', to: 'slot:ammo' }); }
  }
  for (const id of ids) {
    const di = inv[id] || 0, db = bank[id] || 0;
    if (di < 0 && db > 0) { const n = Math.min(-di, db); out.push({ id, n, from: 'pack', to: 'bank' }); inv[id] += n; bank[id] -= n; }
    else if (di > 0 && db < 0) { const n = Math.min(di, -db); out.push({ id, n, from: 'bank', to: 'pack' }); inv[id] -= n; bank[id] += n; }
    if (inv[id] > 0) out.push({ id, n: inv[id], from: 'origin', to: 'pack' });
    if (inv[id] < 0) out.push({ id, n: -inv[id], from: 'pack', to: 'sink' });
    if (bank[id] > 0) out.push({ id, n: bank[id], from: 'origin', to: 'bank' });
    if (bank[id] < 0) out.push({ id, n: -bank[id], from: 'bank', to: 'sink' });
  }
  return out;
};
/* which flight time a move takes */
const flightKind = m => m.to.startsWith('slot:') ? 'equip' : m.from.startsWith('slot:') ? 'back' : m.to === 'sink' && m.sale ? 'sale' : (m.from === 'pack' && m.to === 'bank') || (m.from === 'bank' && m.to === 'pack') ? 'bank' : 'reward';

/* ---------- bursts ---------- */
/* many moves become a short stream: the same item on the same route merges, equipment goes first, then the biggest
   amounts; at most cap fly, one stagger apart; the rest arrive without a flight (merged: how many items that is) */
const burst = (list, { cap = T.flight.cap, stagger = T.flight.stagger, live = 0 } = {}) => {
  const by = new Map();
  for (const m of list || []) { const k = m.id + '|' + m.from + '|' + m.to; if (by.has(k)) by.get(k).n += m.n; else by.set(k, { ...m }); }
  const rank = m => (m.to.startsWith('slot:') ? 0 : m.from.startsWith('slot:') ? 1 : 2);
  const all = [...by.values()].map((m, i) => ({ m, i })).sort((a, b) => rank(a.m) - rank(b.m) || a.i - b.i).map(x => x.m);
  const room = Math.max(0, Math.min(cap, T.flight.live - live));
  const flights = all.slice(0, room).map((m, i) => ({ ...m, delay: +(i * stagger).toFixed(3), dur: T.flight[flightKind(m)] || T.flight.reward }));
  return { flights, merged: all.slice(room).reduce((a, m) => a + m.n, 0), total: all.length };
};
/* when the last flight of a burst lands (seconds), and the first */
const landing = flights => (flights || []).reduce((a, f) => ({ first: Math.min(a.first, f.delay + f.dur), last: Math.max(a.last, f.delay + f.dur) }), { first: Infinity, last: 0 });

/* ---------- the path of a flight: a lift, then down into place (page pixels, no scale: the art keeps its size) ---------- */
const arc = (x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, lift = Math.min(-28, dy * .3 - 30);
  return [{ translate: '0 0', opacity: 0, offset: 0 }, { translate: '0 -6px', opacity: 1, offset: .12 }, { translate: `${(dx * .5).toFixed(1)}px ${(dy * .5 + lift).toFixed(1)}px`, opacity: 1, offset: .5 },
    { translate: `${dx.toFixed(1)}px ${dy.toFixed(1)}px`, opacity: 1, offset: .9 }, { translate: `${dx.toFixed(1)}px ${dy.toFixed(1)}px`, opacity: 0, offset: 1 }]; };
/* the art flies at a whole-number multiple of its drawn size, as near the target size as that allows */
const scaleFor = (drawn, target = 32) => Math.max(1, Math.round(target / Math.max(1, drawn || 16)));

/* ---------- lists that reorder: first, last, invert, play ---------- */
/* a and b are the old and new boxes in screen pixels; zoom turns them into page pixels. Null: no glide (it did not move,
   or it is off screen both before and after) */
const flipDelta = (a, b, { zoom = 1, min = T.glide.min, vw = Infinity, vh = Infinity } = {}) => {
  if (!a || !b) return null;
  const dx = (a.left - b.left) / zoom, dy = (a.top - b.top) / zoom;
  if (Math.abs(dx) < min && Math.abs(dy) < min) return null;
  const seen = r => r.bottom > 0 && r.right > 0 && r.top < vh && r.left < vw && r.width > 0 && r.height > 0;
  if (!seen(a) && !seen(b)) return null;
  return { dx: Math.round(dx * 10) / 10, dy: Math.round(dy * 10) / 10 };
};
/* the keyed lists of stage 3 and how each element's key is made from its data attributes */
const KEYS = {
  quest: d => d.a && 'q:' + d.a,
  card: d => d.taskId && 'c:' + (d.page || '') + ':' + d.taskId,
  pack: d => d.a && 'p:' + d.a,
  bank: d => d.a && 'b:' + d.a,
  plot: d => d.i != null && 'plot:' + d.i,
  pen: d => (d.i != null ? 'pen:' + d.i : d.id ? 'beast:' + d.id : null),
  guide: d => d.a && 'g:' + d.a,
  topic: d => d.a && 't:' + d.a
};
const keyOf = (kind, dataset) => { const f = KEYS[kind]; const k = f && dataset ? f(dataset) : null; return k || null; };
/* focus through a rebuild: the same key if it is still there, else the one now at its place in the list */
const focusAfter = (key, index, keys) => { if (!keys || !keys.length) return -1; const i = keys.indexOf(key); return i >= 0 ? i : Math.min(Math.max(0, index), keys.length - 1); };

/* ---------- figures that change ---------- */
/* the first whole number in a label, if it can be counted (a "1.2K" or "4.5" is shown as it is) */
const numToken = text => {
  const s = String(text == null ? '' : text), m = /\d[\d,]*(?:\.\d+)?[kKMB]?/.exec(s); if (!m) return null;
  const t = m[0]; if (/[.kKMB]/.test(t) || (t.includes(',') && !/^\d{1,3}(,\d{3})+$/.test(t))) return null;
  return { i: m.index, len: t.length, value: parseInt(t.replace(/,/g, ''), 10), comma: t.includes(',') };
};
const fmtN = (v, comma) => comma || Math.abs(v) >= 1000 ? Math.round(v).toLocaleString('en-US') : String(Math.round(v));
const withNumber = (text, tok, v) => { const s = String(text); return tok ? s.slice(0, tok.i) + fmtN(v, tok.comma) + s.slice(tok.i + tok.len) : s; };
/* how a figure goes from one value to another: a few steps turn over, more count */
const rollPlan = (from, to, { spend = false } = {}) => {
  const d = Math.abs(to - from); if (!d || !isFinite(d)) return null;
  if (d <= T.count.turnMax) return { mode: 'turn', steps: d, dur: +(d * T.count.step).toFixed(3) };
  const dur = spend ? T.count.spend : Math.min(T.count.max, Math.max(T.count.min, T.count.min + T.count.perDecade * Math.log10(d)));
  return { mode: 'count', steps: d, dur: +dur.toFixed(3) };
};
/* the figure shown t seconds in: a turn shows each new step as it starts; a count eases out and ends on the value */
const rollValue = (plan, from, to, t) => {
  if (!plan || t >= plan.dur) return to; if (t < 0 || (t === 0 && plan.mode === 'count')) return from; /* not started yet (a delayed roll, or a frame stamped before it began) */
  const sign = to > from ? 1 : -1;
  if (plan.mode === 'turn') return from + sign * Math.min(plan.steps, Math.floor(Math.max(0, t) / T.count.step) + 1);
  /* at most T.count.frames distinct figures on the way: each new figure is a change to the page, and a count reads as
     a count at a dozen figures as well as at sixty */
  const k = Math.min(1, t / plan.dur), e = 1 - Math.pow(1 - k, 3), n = Math.min(plan.steps, T.count.frames), q = Math.round(e * n) / n;
  return Math.round(from + (to - from) * q);
};
/* the turn of one step: the new figure rises in */
const turnFrames = () => [{ translate: '0 .32em', opacity: .15 }, { translate: '0 0', opacity: 1 }];

DQ.TRAVEL = { T, EASE, ARC, gate, moves, flightKind, burst, landing, arc, scaleFor, flipDelta, KEYS, keyOf, focusAfter, numToken, withNumber, fmtN, rollPlan, rollValue, turnFrames };
})();
