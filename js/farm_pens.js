/* Idlewick: the farmyard (owner, 11 Dec 2026: "buy a pen, multiple animals moving around inside; each further pen sits
   separately; pen 1 holds 2, pen 2 holds 4, pen 3 holds 6; each costs more and rarer materials"; any animal in any pen).
   Three pens: the coop comes with the farm, the paddock and the barnyard are built (js/build_costs.js D.BUILD.pen).
   Each pen is its own fenced yard drawn in code (js/hand_places_2.js), shown at a
   whole-number scale; a yard pixel is a hero pixel, so every animal stands at its real size (DQ.realFit, js/real_scale.js)
   and wanders the yard on the one clock (DQ.frame): hens peck about, the bigger beasts amble, a hive stays put. Click an
   animal to see it on the right (its produce, Pet, Collect, Sell); one button over the yard collects the lot, beasts' finds
   included, and the same row of tabs leads to the beasts' homes (js/beast_homes.js). The wander is
   presentation only: nothing here is saved but each animal's pen (`a.pen`), and nothing moves under calm or reduced
   motion. tests/farm-pens.cjs. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, A = Q.pixelArt, S = () => Q.S, { esc, fmt } = Q;
const PH = 60, BAND = [33, 50];              /* yard height; the rows the animals' feet walk between (logical px) */
const cap = k => D.PEN_CAP[k] || 0;
const left = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`; };

/* ---------- art: each pen its own yard, drawn by hand (js/hand_places_2.js, A.HANDMADE.PENS) at four px to a yard px ---------- */
const yardUrl = (key, part, k = UI.yardK || 3) => { const H = A && A.HANDMADE; if (!H || !H.PENS || !A.url) return '';
  const make = () => H.sprOf(H.PENS.yard(key, part), D.PEN_KIND[key].w, PH); return k > 1 && A.fineUrl ? A.fineUrl(`yard:${key}${part}`, A.fineK ? A.fineK(k) : k, make) : A.url(`yard:${key}${part}`, make); };
Q.yardUrl = yardUrl;

/* ---------- the animals in their yards ---------- */
const artId = id => id === 'hen' ? 'chicken' : id;
const sideUrl = id => { const k = artId(id); return (A && A.creatureViewUrl && A.creatureViewUrl(k, 'side')) || (A && A.hasCreature && A.hasCreature(k) ? A.creatureUrl(k) : '') || ''; };
const plural = (n, name) => Q.countName ? Q.countName(n, name) : name;
const readyLine = idx => { const by = {}; for (const i of idx) { const a = S().farm.animals[i]; if (a && a.stored) by[D.ANIMAL[a.id].prod] = (by[D.ANIMAL[a.id].prod] || 0) + a.stored; }
  const parts = Object.entries(by).map(([p, n]) => `${fmt(n)} ${plural(n, D.ITEMS[p].name.toLowerCase())}`); return parts.length ? parts.join(', ') + ' ready' : ''; };
UI.farmSel = null; UI.farmPen = 0;
const selected = () => { const F = S().farm; let i = UI.farmSel; if (!Number.isInteger(i) || !F.animals[i]) i = F.animals.length ? 0 : null; return i; };
UI.farmYards = () => { const F = S().farm, L = Q.penLayout(), n = L.length, sel = selected(), mossOpen = Q.townUnlocked('mossbarrow');
  UI.farmPen = Math.max(0, Math.min(UI.farmPen || 0, n - 1));
  const yards = L.map((idx, k) => { const P = D.PEN_KIND[k], room = cap(k) - idx.length;
    const an = idx.map(i => { const a = F.animals[i], AN = D.ANIMAL[a.id], pr = D.ITEMS[AN.prod];
      return `<button class="farm-an${i === sel ? ' sel' : ''}" data-i="${i}" data-id="${a.id}" data-do="farmpick" data-a="${i}" aria-pressed="${i === sel}" aria-label="${esc(`${a.name} the ${AN.name.toLowerCase()}${a.stored ? `, ${a.stored} ${plural(a.stored, pr.name.toLowerCase())} ready` : ''}`)}"><img src="${sideUrl(Q.coatId ? Q.coatId(a) : a.id)}" alt="" draggable="false">${a.stored ? `<span class="farm-an-ready">${Q.itemIco(pr)}</span>` : ''}</button>`; }).join('');
    const ready = readyLine(idx);
    return `<div class="yard" ${k === UI.farmPen ? '' : 'hidden'} data-pen="${k}" style="--yw:${P.w}"><div class="yard-scene"><img class="yard-back" src="${yardUrl(k, 'b')}" alt="" draggable="false">${an}<img class="yard-front" src="${yardUrl(k, 'f')}" alt="" draggable="false"></div>
      <div class="yard-foot"><span class="yard-name"><b>${P.name}</b><small>${idx.length} of ${cap(k)}</small></span><small class="yard-ready">${ready || (room > 0 ? (mossOpen ? 'Room for ' + room + ' more' : 'Room to spare') : 'Nothing ready yet')}</small>
      <span class="yard-acts">${room > 0 && mossOpen ? `<button class="btn sm" data-do="yardbuy" data-a="${k}">Buy an animal</button>` : ''}</span></div></div>`; }).join('');
  const nk = n < D.PEN_CAP.length ? n : -1, next = nk >= 0 ? D.PEN_KIND[nk] : null, cost = next && Q.buildCost('pen');
  const plan = next && cost ? `<div class="yard yard-next" data-pen="${nk}" style="--yw:${next.w}"><div class="yard-scene yard-plot"><img class="yard-back" src="${yardUrl(nk, 'b')}" alt="" draggable="false"><img class="yard-front" src="${yardUrl(nk, 'f')}" alt="" draggable="false"><span class="yard-sign"><b>${next.name}</b><small>Holds ${cap(nk)} animals</small></span></div>
      <div class="yard-foot"><span class="yard-name"><b>Build the ${next.name.toLowerCase()}</b></span>${UI.buildMats ? `<span class="build-needs">${UI.buildMats(cost, { compact: true })}</span>` : ''}<span class="yard-acts"><button class="btn sm primary" data-do="buypen">Build for ${UI.buildPrice ? UI.buildPrice(cost) : fmt(cost.coins) + ' coins'}</button></span></div></div>` : '';
  const tabs = `<div class="pen-tabs" role="tablist" aria-label="Farm pens">${L.map((idx,k)=>`<button class="btn ${k===UI.farmPen?'on':''}" role="tab" aria-selected="${k===UI.farmPen}" data-do="farmpen" data-a="${k}"><b>${esc(D.PEN_KIND[k].name)}</b><small>${idx.length} of ${cap(k)}</small></button>`).join('')}</div>`;
  return `${UI.yardStrip ? '' : tabs}<div class="pens farm-pens" style="--k:${UI.yardK || 3}">${yards}</div>${plan?`<div class="pen-expansion"><button type="button" class="btn sm td-more" data-do="penexpand" aria-expanded="${!!UI.tab.penexpand}">Build the ${next.name.toLowerCase()}, holds ${cap(nk)} animals<span class="td-caret" aria-hidden="true">${UI.tab.penexpand ? '▴' : '▾'}</span></button><div class="pen-plan"${UI.tab.penexpand ? '' : ' hidden'}>${plan}</div></div>`:''}`; };
/* the next pen's plan folds behind a plain toggle (no <details>), open or shut kept in memory; it spends nothing */
UI.DO.penexpand = (a, b, el) => { UI.tab.penexpand = !UI.tab.penexpand; const open = UI.tab.penexpand, box = el && el.closest('.pen-expansion'); if (!box) return;
  const plan = box.querySelector('.pen-plan'); if (plan) plan.hidden = !open; el.setAttribute('aria-expanded', String(open)); const c = el.querySelector('.td-caret'); if (c) c.textContent = open ? '▴' : '▾'; fit(); if (open) box.scrollIntoView({ block: 'nearest' }); };
/* the selected animal, on the right beside the market */
UI.farmSelHtml = () => { const i = selected(); if (i == null) return ''; const a = S().farm.animals[i], AN = D.ANIMAL[a.id], pr = D.ITEMS[AN.prod];
  return `<div class="farm-sel" data-i="${i}" data-b="pen:${i}"><span class="fs-art">${Q.animalSprite(Q.coatId ? { ...AN, id: Q.coatId(a) } : AN, 64)}</span><div class="fs-t"><b>${esc(a.name)}</b><small>${AN.name}, ${(D.PEN_KIND[Q.penLayout().findIndex(l => l.includes(i))] || {}).name || ''}, ${pr.name} every ${left(Q.animalPeriod(a))}</small><span class="bar pbar"><i></i></span><small>Ready <span class="pst mono"></span><span class="tag hungrytag">Hungry</span><span class="tag happytag">Happy</span></small></div>
    <div class="fs-acts"><button class="btn sm primary" data-do="petanimal" data-a="${i}" data-tip="text:Pet ${esc(a.name)}: Speed +25% for 3 minutes">Pet</button><button class="btn sm" data-do="collect" data-a="${i}">Collect <span class="mono" data-b="pencount:${i}">${a.stored}</span></button><button class="btn sm" data-do="sellanimal" data-a="${i}" data-tip="text:Sell to make room, ${fmt(Q.animalSellPrice(i))} coins">Sell</button></div></div>`; };
Object.assign(UI.DO, {
  farmpen: a => { const k=+a,L=Q.penLayout(); if(!L[k])return; if(UI.view!=='farming'&&UI.openPen)return UI.openPen(k); /* from the beasts' page (js/beast_homes.js) */ UI.farmPen=k;UI.farmSel=L[k][0]??null;UI.farmMarket=false;UI.render(false);document.querySelector('[data-do=farmpen][data-a="'+k+'"]')?.focus({preventScroll:true}); },
  farmpick: a => { UI.farmSel = +a; UI.farmPen = Q.penLayout().findIndex(l=>l.includes(+a)); Q.sfx && Q.sfx('tab'); UI.render(false); },
  yardbuy: a => { UI.penFor = +a; UI.DO.farmmarket && UI.DO.farmmarket('hen'); } });
/* a sale takes its animal out of the list: keep the same animal selected, or none */
if (Q.sellAnimal) { const s0 = Q.sellAnimal; Q.sellAnimal = i => { const r = s0(i); if (r && Number.isInteger(UI.farmSel)) UI.farmSel = UI.farmSel === i ? null : UI.farmSel > i ? UI.farmSel - 1 : UI.farmSel; return r; }; }
if (Q.buyAnimal) { const b0 = Q.buyAnimal; Q.buyAnimal = id => { const n = S().farm.animals.length; b0(id); if (S().farm.animals.length > n) { UI.farmSel = n; UI.farmPen = Q.penLayout().findIndex(l=>l.includes(n)); UI.farmMarket=false; UI.penFor = null; UI.render && UI.render(false); } }; }

/* ---------- life: the yard's scale, real sizes and the wander ---------- */
const calm = () => document.documentElement.classList.contains('calm') || (matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; };
const PACE = { hen: [7, .6, 2.2], goat: [6, 1.5, 4.5], sheep: [4, 2, 6], pig: [4, 2, 5.5], cow: [3, 2.5, 6.5], bees: [0, 1, 1] };
const life = new Map();        /* key -> { x, y, tx, ty, wait, n, face } in yard pixels; kept across redraws, never saved */
const keyOf = (i, a) => `${a.pen}:${a.id}:${a.name}:${i}`;
/* a tall beast keeps its feet low enough that its back and head stay inside the yard (owner, 12 Dec 2026: the cow's head
   was cut off by the top of the pen): st.minY is its drawn height in yard pixels, measured once its picture loads */
const lo = st => Math.min(BAND[1], Math.max(BAND[0], st.minY || 0));
const spot = (st, W, n) => { const h = Math.min(W / 2 - 8, st.halfW || 0); return [8 + h + hash(st.key + ':x' + n) * (W - 16 - 2 * h), lo(st) + hash(st.key + ':y' + n) * (BAND[1] - lo(st))]; };
const place = (el, st, K) => { const img = el.firstElementChild, s = +(img && img.dataset.realScale) || 0, b = s && Q.spriteBox ? Q.spriteBox(img) : null; if (!b) return false;
  const drop = (b.ch - 1 - b.y1) * s, mid = ((b.x0 + b.x1 + 1) / 2) * s;
  /* its back stays below the yard's back fence (about 12 yard px down) and its body inside the side fences */
  if (!st.minY) { st.minY = Math.ceil((b.y1 - b.y0 + 1) * s / K) + 12; st.halfW = (b.x1 - b.x0 + 1) * s / K / 2; const m = lo(st), W = st.W || 96, h = Math.min(W / 2 - 8, st.halfW);
    if (st.y < m) st.y = m; if (st.ty < m) st.ty = m; st.x = Math.max(8 + h, Math.min(W - 8 - h, st.x)); st.tx = Math.max(8 + h, Math.min(W - 8 - h, st.tx)); }
  el.style.left = Math.round(st.x * K - mid) + 'px'; el.style.top = Math.round(st.y * K - b.ch * s + drop) + 'px'; el.style.zIndex = 2 + Math.round(st.y);
  el.classList.toggle('face-l', st.face < 0); el.style.setProperty('--mid', mid + 'px'); return true; };
const fit = () => { const host = document.querySelector('#view .farm-pens'); if (!host) return;
  /* the biggest whole-number scale at which the yards still sit side by side, else stacked at that scale */
  const avail = host.clientWidth, pens = [...host.querySelectorAll('.yard')].filter(e=>!e.hidden), gap = 14, pad = 20, want = k => pens.reduce((t, e) => t + (+e.style.getPropertyValue('--yw') || 96) * k + pad, 0) + gap * (pens.length - 1);
  /* 3x when the yards fit across, or stacked in rows that still fit the panel's height; else 2x. The room is the
     pasture's own box (the farm keeps to the window, so it never grows to fit the yards), less what sits under the
     yards; the yards are laid out at 3x and their real heights read (name, needs and buttons included), so the choice
     neither guesses nor sticks at 2x (12 Dec 2026) */
  if (+host.style.getPropertyValue('--k') !== 3) host.style.setProperty('--k', 3);
  const hr = host.getBoundingClientRect(), zoom = hr.width / (avail || 1) || 1;
  const zone = host.closest('.estate-zones') || host.closest('.estate-land') || host.parentElement, padB = parseFloat(getComputedStyle(host.parentElement).paddingBottom) || 0;
  /* the yard gives way to the next pen's plan below it, so its own foot (and Buy an animal) is never under the plan (owner, 28 Dec 2026) */
  const exp = host.parentElement.querySelector('.pen-expansion'), under = exp ? exp.getBoundingClientRect().height / zoom + 12 : 0;
  const availH = zone ? (zone.getBoundingClientRect().bottom - hr.top) / zoom - padB - under : 1e9;
  const used = pens.length ? (Math.max(...pens.map(e => e.getBoundingClientRect().bottom)) - hr.top) / zoom : 0;
  const active=pens.find(e=>!e.classList.contains('yard-next')), yw=active?+active.style.getPropertyValue('--yw'):96;
  const K = Math.max(2,Math.min(8,Math.floor((avail-30)/yw),Math.floor((availH-110)/60)));
  host.style.setProperty('--k', K); UI.yardK = K;
  /* the yard drawn at the scale it is shown */
  pens.forEach(e => { const k = +e.dataset.pen, L = `${k}:${K}`; if (e.dataset.drawn === L) return; e.dataset.drawn = L; for (const [c, p] of [['yard-back', 'b'], ['yard-front', 'f']]) { const i = e.querySelector('.' + c), u = i && yardUrl(k, p, K); if (u && i.src !== u) i.src = u; } });
  const F = S().farm;
  host.querySelectorAll('.yard:not([hidden]) .farm-an').forEach(el => { const i = +el.dataset.i, a = F.animals[i], img = el.firstElementChild; if (!a || !img) return;
    const yard = el.closest('.yard'), W = D.PEN_KIND[+yard.dataset.pen].w, idx = [...yard.querySelectorAll('.farm-an')].indexOf(el), cnt = yard.querySelectorAll('.farm-an').length;
    Q.realFit && Q.realFit(img, { kind: 'livestock', id: a.id, heroK: K, maxPx: 34 * K, maxW: (W - 8) * K, ground: true, art: artId(Q.coatId ? Q.coatId(a) : a.id), view: 'side' });
    const key = keyOf(i, a); let st = life.get(key);
    if (!st) { const x = W * (idx + 1) / (cnt + 1), y = BAND[0] + ((idx * 7) % (BAND[1] - BAND[0])); st = { key, x, y, tx: x, ty: y, wait: hash(key) * 2, n: 0, face: hash(key + 'f') < .5 ? -1 : 1, W }; life.set(key, st); }
    st.W = W; st.el = el; if (!place(el, st, K)) img.addEventListener('load', () => place(el, st, K), { once: true }); });
  if (!calm()) wake(); };
let ticking = false;
const step = dt => { const host = document.querySelector('#view .farm-pens'); if (!host || calm()) { ticking = false; return false; }
  const K = UI.yardK || 3, F = S().farm; let moved = 0;
  host.querySelectorAll('.yard:not([hidden]) .farm-an').forEach(el => { const i = +el.dataset.i, a = F.animals[i]; if (!a) return; const st = life.get(keyOf(i, a)); if (!st) return; const [v, w0, w1] = PACE[a.id] || PACE.sheep; if (!v) return;
    if (st.wait > 0) { st.wait -= dt; el.classList.toggle('peck', a.id === 'hen' && st.wait % 1 < .25); return; }
    const dx = st.tx - st.x, dy = st.ty - st.y, d = Math.hypot(dx, dy);
    if (d < .5) { st.n++; const [x, y] = spot(st, st.W, st.n); st.tx = x; st.ty = y; st.wait = w0 + hash(st.key + ':w' + st.n) * (w1 - w0); return; }
    const m = Math.min(d, v * dt); st.x += dx / d * m; st.y += dy / d * m; if (Math.abs(dx) > .3) st.face = dx < 0 ? -1 : 1; el.classList.remove('peck'); el.classList.add('walk'); moved++;
    place(el, st, K); if (d - m < .5) el.classList.remove('walk'); });
  return true; };
const wake = () => { if (ticking || !Q.frame) return; ticking = true; Q.frame.add(step); };
if (UI.render) { const r0 = UI.render; UI.render = function (...a) { const r = r0.apply(this, a); if (UI.view === 'farming') { try { fit(); } catch (e) { console.error('farm pens', e); } } return r; }; }
addEventListener('resize', () => { if (UI.view === 'farming') requestAnimationFrame(() => { try { fit(); } catch (e) { /* the next render fits them */ } }); });
})();
