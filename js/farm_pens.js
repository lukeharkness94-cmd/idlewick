/* Idlewick: the farmyard (owner, 11 Dec 2026: "buy a pen, multiple animals moving around inside; each further pen sits
   separately; pen 1 holds 2, pen 2 holds 4, pen 3 holds 6; each costs more and rarer materials"; any animal in any pen).
   Three pens: the coop comes with the farm, the paddock and the barnyard are built (js/build_costs.js D.BUILD.pen).
   Each pen is its own fenced yard drawn in code (96 x 64 kin of the ranch's pens, js/ranch_art.js), shown at a
   whole-number scale; a yard pixel is a hero pixel, so every animal stands at its real size (DQ.realFit, js/real_scale.js)
   and wanders the yard on the one clock (DQ.frame): hens peck about, the bigger beasts amble, a hive stays put. Click an
   animal to see it on the right (its produce, Pet, Collect, Sell); each yard collects at once. The wander is
   presentation only: nothing here is saved but each animal's pen (`a.pen`), and nothing moves under calm or reduced
   motion. tests/farm-pens.cjs. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, A = Q.pixelArt, S = () => Q.S, { esc, fmt } = Q;
const PH = 60, BAND = [33, 50];              /* yard height; the rows the animals' feet walk between (logical px) */
const cap = k => D.PEN_CAP[k] || 0;
const left = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`; };

/* ---------- art: each pen its own yard, drawn like the ranch's pens ---------- */
const mix = A && A.mix, seeded = A && A.townSeeded;
const post = (f, x, y0, y1, wood) => { f(mix(wood, '#000000', .35), x, y0, 3, y1 - y0); f(wood, x, y0, 2, y1 - y0); f(mix(wood, '#ffffff', .28), x, y0, 1, y1 - y0); f(mix(wood, '#ffffff', .4), x - 1, y0 - 1, 4, 1); };
const rail = (f, x0, x1, y, wood) => { f(mix(wood, '#000000', .3), x0, y + 2, x1 - x0, 1); f(wood, x0, y, x1 - x0, 2); f(mix(wood, '#ffffff', .25), x0, y, x1 - x0, 1); };
/* wattle: hazel stakes with withies woven between them, over and under */
const wattle = (f, x0, x1, y0, y1, rnd) => { const w = '#9a7a4a', wd = '#6a4e2e', wl = '#bc9a62';
  for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 8) { const o = ((y - y0) / 2 + x / 8) % 2 ? 0 : 4; f(wd, x + o, y + 1, 5, 1); f(w, x + o, y, 5, 1); f(wl, x + o + 1, y, 2, 1); }
  for (let x = x0 + 3; x < x1; x += 8) { f(wd, x, y0 - 2, 2, y1 - y0 + 2); f(wl, x, y0 - 2, 1, 1); } };
const stoneWall = (f, x0, x1, y0, y1) => { const st = '#9a9488';
  for (let y = y0, r = 0; y < y1; y += 3, r++) for (let x = x0 - (r % 2) * 4; x < x1; x += 8) { const a = Math.max(x0, x), b = Math.min(x1, x + 7); if (b <= a) continue;
    f(mix(st, '#000000', .38), a, y + 2, b - a, 1); f(r % 3 ? st : mix(st, '#b08a60', .2), a, y, b - a, 2); f(mix(st, '#ffffff', .3), a, y, Math.min(3, b - a), 1); } };
const bale = (f, x, y, w = 16) => { const hay = '#e6c660'; f(mix(hay, '#000000', .35), x, y + 8, w, 2); f(hay, x, y, w, 8); f(mix(hay, '#ffffff', .3), x, y, w, 2); f(mix(hay, '#000000', .22), x, y + 4, w, 1); f('#8a6a42', x + (w >> 2), y, 1, 8); f('#8a6a42', x + w - (w >> 2) - 1, y, 1, 8); };
const trough = (f, x, y, w) => { const wood = '#7a5a36'; f(mix(wood, '#000000', .4), x, y + 5, w, 1); f(wood, x, y + 1, w, 4); f(mix(wood, '#ffffff', .25), x, y + 1, w, 1); f('#4a8ab0', x + 1, y, w - 2, 2); f('#8ac8e0', x + 2, y, (w >> 1) - 2, 1); };
const ground = (P, W, k, rnd) => { const { f, ell } = P, g = '#6aa244', gd = mix(g, '#1e3a14', .3), gl = mix(g, '#ffffff', .22);
  f(g, 0, 0, W, PH); for (let i = 0; i < W; i++) f(i % 3 ? gd : gl, Math.floor(rnd() * W), 22 + Math.floor(rnd() * (PH - 22)), 1 + (i % 2), 1);
  const dirt = k === 0 ? '#c8a868' : k === 1 ? '#b49264' : '#a88860';
  ell(mix(dirt, '#000000', .12), W / 2 + 4, 42, W * .38, 9); ell(dirt, W / 2 + 3, 41, W * .36, 7.5); ell(mix(dirt, '#ffffff', .18), W / 2 - 4, 39, W * .14, 3);
  for (let i = 0; i < W / 3; i++) f(k === 0 ? '#e6c660' : mix(dirt, '#000000', .2), Math.floor(W * .2 + rnd() * W * .64), 35 + Math.floor(rnd() * 12), 2, 1); };
const YARD = [
  /* the coop: a wattle fence, a hen house on legs with its ramp, a dish of grain */
  (P, W, rnd) => { const { f } = P; wattle(f, 0, W, 6, 20, rnd);
    const wall = '#c89a5a', roof = '#b04a36';
    for (const lx of [7, 25]) { f('#5a3e24', lx, 20, 2, 10); f('#7a5a36', lx, 20, 1, 10); }
    f(mix(wall, '#000000', .35), 4, 20, 26, 1); f(wall, 5, 9, 24, 11); for (let x = 8; x < 29; x += 4) f(mix(wall, '#000000', .18), x, 9, 1, 11); f(mix(wall, '#ffffff', .25), 5, 9, 1, 11);
    for (let j = 0; j < 7; j++) { const inset = 6 - j; f(mix(roof, '#ffffff', j % 3 === 0 ? .2 : 0), 3 + inset, 2 + j, 28 - inset * 2, 1); } f(mix(roof, '#000000', .4), 3, 9, 28, 1);
    f('#2a1c12', 20, 14, 4, 6); f(mix(wall, '#000000', .4), 19, 13, 6, 1);
    for (let s = 0; s < 8; s++) { f('#7a5a36', 22 + s, 20 + s, 3, 1); if (s % 2) f('#5a3e24', 23 + s, 20 + s, 1, 1); }
    f('#6a7a8a', W - 20, 37, 10, 3); f('#8a9aaa', W - 19, 36, 8, 1); for (let g = 0; g < 4; g++) f('#e6c660', W - 18 + g * 2, 36, 1, 1); },
  /* the paddock: post and rail, an open timber shed with hay, a hay rack and a water trough */
  (P, W, rnd) => { const { f } = P, wood = '#8a6a42'; rail(f, 0, W, 9, wood); rail(f, 0, W, 14, wood); for (let px = 1; px < W; px += 16) post(f, px, 5, 21, wood);
    const wall = '#8a6a42', roof = '#5a4030';
    f(mix(wall, '#000000', .4), 3, 27, 38, 1); f(wall, 4, 10, 36, 17); for (let x = 7; x < 40; x += 4) f(mix(wall, '#000000', .2), x, 10, 1, 17); f(mix(wall, '#ffffff', .22), 4, 10, 1, 17);
    f('#2e2218', 9, 14, 26, 13); f('#e6c660', 10, 22, 24, 5); f(mix('#e6c660', '#ffffff', .3), 12, 22, 9, 1);
    for (let j = 0; j < 7; j++) { const inset = 6 - j; f(mix(roof, '#ffffff', j % 3 === 0 ? .18 : 0), 1 + inset, 3 + j, 42 - inset * 2, 1); } f(mix(roof, '#000000', .45), 1, 10, 42, 1);
    f('#5a3e24', 52, 12, 2, 14); f('#5a3e24', 68, 12, 2, 14); f('#7a5a36', 52, 12, 18, 2); for (let x = 54; x < 68; x += 3) f('#7a5a36', x, 14, 1, 8); f('#e6c660', 54, 15, 14, 6); f('#f2dc8a', 55, 15, 6, 1); f('#7a5a36', 52, 22, 18, 2);
    trough(f, W - 28, 28, 22); },
  /* the barnyard: a red barn's corner, a stone wall with a rail, stacked bales, a trough and a wallow */
  (P, W, rnd) => { const { f, ell } = P, wood = '#8a6a42'; stoneWall(f, 44, W, 12, 21); rail(f, 44, W, 8, wood); for (let px = 50; px < W; px += 20) post(f, px, 5, 13, wood);
    const red = '#a8402e', roof = '#4a3a34';
    f(mix(red, '#000000', .45), 1, 30, 44, 1); f(red, 2, 9, 42, 21); for (let x = 5; x < 44; x += 3) f(mix(red, '#000000', .2), x, 9, 1, 21); f(mix(red, '#ffffff', .2), 2, 9, 1, 21);
    for (let j = 0; j < 9; j++) { const inset = Math.max(0, 8 - j) * 2; f(mix(roof, '#ffffff', j % 3 === 0 ? .16 : 0), inset, j, 46 - inset * 2, 1); } f(mix(roof, '#000000', .45), 0, 9, 46, 1);
    f('#1e1612', 18, 2, 10, 6); f('#e8dcc0', 17, 1, 12, 1); f('#e8dcc0', 17, 1, 1, 7); f('#e8dcc0', 28, 1, 1, 7);
    const dx = 12, dy = 14, dw = 22, dh = 16; f('#6a2418', dx, dy, dw, dh); f('#e8dcc0', dx - 1, dy - 1, dw + 2, 1); f('#e8dcc0', dx - 1, dy - 1, 1, dh + 1); f('#e8dcc0', dx + dw, dy - 1, 1, dh + 1); f('#e8dcc0', dx + (dw >> 1), dy, 1, dh);
    for (let s = 0; s < dh; s++) { const t = Math.round(s * ((dw >> 1) - 1) / (dh - 1)); f('#e8dcc0', dx + t, dy + s, 1, 1); f('#e8dcc0', dx + (dw >> 1) - 1 - t, dy + s, 1, 1); f('#e8dcc0', dx + (dw >> 1) + 1 + t, dy + s, 1, 1); f('#e8dcc0', dx + dw - 1 - t, dy + s, 1, 1); }
    bale(f, 50, 20); bale(f, 66, 20); bale(f, 58, 12);
    ell('#6a4a2e', W - 30, 44, 14, 4); ell('#7e5a38', W - 31, 43, 11, 2.5); f('#9a7650', W - 36, 42, 4, 1);
    trough(f, W - 32, 26, 24); }];
const FRONT = [
  (P, W) => { const { f } = P; const w = '#9a7a4a', wd = '#6a4e2e', wl = '#bc9a62'; for (let y = 53; y < 60; y += 2) for (let x = 0; x < W; x += 8) { const o = ((y - 53) / 2 + x / 8) % 2 ? 0 : 4; f(wd, x + o, y + 1, 5, 1); f(w, x + o, y, 5, 1); f(wl, x + o + 1, y, 2, 1); }
    for (let x = 3; x < W; x += 8) { f(wd, x, 50, 2, 10); f(wl, x, 50, 1, 1); } f(wd, 0, 8, 2, 52); f(wd, W - 2, 8, 2, 52); },
  (P, W) => { const { f } = P, wood = '#8a6a42'; rail(f, 0, W, 53, wood); rail(f, 0, W, 57, wood); for (let px = 1; px < W; px += 16) post(f, px, 50, 60, wood); post(f, 0, 6, 53, wood); post(f, W - 3, 6, 53, wood); },
  (P, W) => { const { f } = P, wood = '#8a6a42'; stoneWall(f, 0, W, 54, 60); rail(f, 0, W, 51, wood); for (let px = 4; px < W; px += 20) post(f, px, 49, 54, wood); post(f, W - 3, 6, 54, wood); }];
const urls = {};
const yardUrl = (k, part) => { const key = k + part; if (urls[key]) return urls[key]; if (!A || !A.townMake) return '';
  const W = D.PEN_KIND[k].w, c = A.townMake(W, PH), x = c.getContext('2d'), P = A.townPainter(x, W, PH), rnd = seeded('yard:' + k);
  if (part === 'b') { ground(P, W, k, rnd); YARD[k](P, W, rnd); } else FRONT[k](P, W);
  return urls[key] = c.toDataURL(); };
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
      return `<button class="farm-an${i === sel ? ' sel' : ''}" data-i="${i}" data-id="${a.id}" data-do="farmpick" data-a="${i}" aria-pressed="${i === sel}" aria-label="${esc(`${a.name} the ${AN.name.toLowerCase()}${a.stored ? `, ${a.stored} ${plural(a.stored, pr.name.toLowerCase())} ready` : ''}`)}"><img src="${sideUrl(a.id)}" alt="" draggable="false">${a.stored ? `<span class="farm-an-ready">${Q.itemIco(pr)}</span>` : ''}</button>`; }).join('');
    const ready = readyLine(idx);
    return `<div class="yard" ${k === UI.farmPen ? '' : 'hidden'} data-pen="${k}" style="--yw:${P.w}"><div class="yard-scene"><img class="yard-back" src="${yardUrl(k, 'b')}" alt="" draggable="false">${an}<img class="yard-front" src="${yardUrl(k, 'f')}" alt="" draggable="false"></div>
      <div class="yard-foot"><span class="yard-name"><b>${P.name}</b><small>${idx.length} of ${cap(k)}</small></span><small class="yard-ready">${ready || (room > 0 ? (mossOpen ? 'Room for ' + room + ' more' : 'Room to spare') : 'Nothing ready yet')}</small>
      <span class="yard-acts">${room > 0 && mossOpen ? `<button class="btn sm" data-do="yardbuy" data-a="${k}">Buy an animal</button>` : ''}<button class="btn sm primary" data-do="collectpen" data-a="${k}" ${ready ? '' : 'disabled'}>Collect</button></span></div></div>`; }).join('');
  const nk = n < D.PEN_CAP.length ? n : -1, next = nk >= 0 ? D.PEN_KIND[nk] : null, cost = next && Q.buildCost('pen');
  const plan = next && cost ? `<div class="yard yard-next" data-pen="${nk}" style="--yw:${next.w}"><div class="yard-scene yard-plot"><img class="yard-back" src="${yardUrl(nk, 'b')}" alt="" draggable="false"><img class="yard-front" src="${yardUrl(nk, 'f')}" alt="" draggable="false"><span class="yard-sign"><b>${next.name}</b><small>Holds ${cap(nk)} animals</small></span></div>
      <div class="yard-foot"><span class="yard-name"><b>Build the ${next.name.toLowerCase()}</b></span>${UI.buildMats ? `<span class="build-needs">${UI.buildMats(cost, { compact: true })}</span>` : ''}<span class="yard-acts"><button class="btn sm primary" data-do="buypen">Build · ${UI.buildPrice ? UI.buildPrice(cost) : fmt(cost.coins) + ' coins'}</button></span></div></div>` : '';
  const tabs = `<div class="pen-tabs" role="tablist" aria-label="Farm pens">${L.map((idx,k)=>`<button class="btn ${k===UI.farmPen?'on':''}" role="tab" aria-selected="${k===UI.farmPen}" data-do="farmpen" data-a="${k}"><b>${esc(D.PEN_KIND[k].name)}</b><small>${idx.length}/${cap(k)} animals <span data-b="penready:${k}"></span></small></button>`).join('')}</div>`;
  return `${tabs}<div class="pens farm-pens" style="--k:${UI.yardK || 3}">${yards}</div>${plan?`<div class="pen-expansion"><button type="button" class="btn sm td-more" data-do="penexpand" aria-expanded="${!!UI.tab.penexpand}">Build the ${next.name.toLowerCase()} - holds ${cap(nk)} animals<span class="td-caret" aria-hidden="true">${UI.tab.penexpand ? '▴' : '▾'}</span></button><div class="pen-plan"${UI.tab.penexpand ? '' : ' hidden'}>${plan}</div></div>`:''}`; };
/* the next pen's plan folds behind a plain toggle (no <details>), open or shut kept in memory; it spends nothing */
UI.DO.penexpand = (a, b, el) => { UI.tab.penexpand = !UI.tab.penexpand; const open = UI.tab.penexpand, box = el && el.closest('.pen-expansion'); if (!box) return;
  const plan = box.querySelector('.pen-plan'); if (plan) plan.hidden = !open; el.setAttribute('aria-expanded', String(open)); const c = el.querySelector('.td-caret'); if (c) c.textContent = open ? '▴' : '▾'; };
/* the selected animal, on the right beside the market */
UI.farmSelHtml = () => { const i = selected(); if (i == null) return ''; const a = S().farm.animals[i], AN = D.ANIMAL[a.id], pr = D.ITEMS[AN.prod];
  return `<div class="farm-sel" data-i="${i}" data-b="pen:${i}"><span class="fs-art">${Q.animalSprite(AN, 64)}</span><div class="fs-t"><b>${esc(a.name)}</b><small>${AN.name} · ${(D.PEN_KIND[Q.penLayout().findIndex(l => l.includes(i))] || {}).name || ''} · makes ${pr.name.toLowerCase()} every ${left(Q.animalPeriod(a))}</small><span class="bar pbar"><i></i></span><small>Ready <span class="pst mono"></span><span class="tag hungrytag">Hungry</span><span class="tag happytag">Happy</span></small></div>
    <div class="fs-acts"><button class="btn sm primary" data-do="petanimal" data-a="${i}" data-tip="text:Pet ${esc(a.name)}: Speed +25% for 3 minutes">Pet</button><button class="btn sm" data-do="collect" data-a="${i}">Collect <span class="mono" data-b="pencount:${i}">${a.stored}</span></button><button class="btn sm" data-do="sellanimal" data-a="${i}" data-tip="text:Sell to make room · ${fmt(Q.animalSellPrice(i))} coins">Sell</button></div></div>`; };
Object.assign(UI.DO, {
  farmpen: a => { const k=+a,L=Q.penLayout(); if(!L[k])return; UI.farmPen=k;UI.farmSel=L[k][0]??null;UI.farmMarket=false;UI.render(false);document.querySelector('[data-do=farmpen][data-a="'+k+'"]')?.focus({preventScroll:true}); },
  farmpick: a => { UI.farmSel = +a; UI.farmPen = Q.penLayout().findIndex(l=>l.includes(+a)); Q.sfx && Q.sfx('tab'); UI.render(false); },
  collectpen: a => { const idx = Q.penLayout()[+a] || []; let n = 0; for (const i of idx) n += Q.collect(i); if (!n) Q.toast('Nothing to collect yet'); },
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
  const availH = zone ? (zone.getBoundingClientRect().bottom - hr.top) / zoom - padB : 1e9;
  const used = pens.length ? (Math.max(...pens.map(e => e.getBoundingClientRect().bottom)) - hr.top) / zoom : 0;
  const active=pens.find(e=>!e.classList.contains('yard-next')), yw=active?+active.style.getPropertyValue('--yw'):96;
  const K = Math.max(2,Math.min(8,Math.floor((avail-30)/yw),Math.floor((availH-110)/60)));
  host.style.setProperty('--k', K); UI.yardK = K;
  const F = S().farm;
  host.querySelectorAll('.yard:not([hidden]) .farm-an').forEach(el => { const i = +el.dataset.i, a = F.animals[i], img = el.firstElementChild; if (!a || !img) return;
    const yard = el.closest('.yard'), W = D.PEN_KIND[+yard.dataset.pen].w, idx = [...yard.querySelectorAll('.farm-an')].indexOf(el), cnt = yard.querySelectorAll('.farm-an').length;
    Q.realFit && Q.realFit(img, { kind: 'livestock', id: a.id, heroK: K, maxPx: 34 * K, maxW: (W - 8) * K, ground: true, art: artId(a.id), view: 'side' });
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
UI.B.penready=(e,k)=>{const total=(Q.penLayout()[+k]||[]).reduce((n,i)=>n+(S().farm.animals[i]?.stored||0),0);UI.set(e,total?' - '+fmt(total)+' ready':'');};
})();
