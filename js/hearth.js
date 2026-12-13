/* Idlewick: the hearth (owner, 27 Nov 2026: "cosy, logical and like a warm dashboard we can feel at home in"; the Home
   view of your own room). Home opens inside: your hero by the fire, your companion asleep on the rug, a notice board
   with today's goal pinned to it, a desk, a bookshelf, a chest, the map on the wall and a window onto the town as it is
   right now (the hour's light and weather from js/town_life.js). Every object is a way into its page: the note opens
   Quests, the chest your backpack, the bookshelf the Guide, the map the World, the window steps outside to the town
   scene (with its walking townsfolk), the companion its pen. The view is remembered in settings.homeView.
   Drawn in code in the house style at 320 x 240 room pixels, shown at a whole-number scale (3x on desktop, 1x on phones)
   and cropped by its card; the fire, the firelight and the candle move with elapsed time at native refresh; under
   Reduce effects and prefers-reduced-motion they hold still and the room keeps its light. tests/hearth.cjs.
   The room fills up as you play (owner, 27 Nov 2026): boss trophies over the fire, named weapons on a rack, museum
   pieces on a shelf, a basket per beast and letters on the desk (js/hearth_letters.js), each with its own hotspot.
   tests/hearth-life.cjs.
   28 Nov 2026 (the darker pixel rebuild): the room keeps its layout, hotspots and whole-number scale, redrawn in the
   darker house palette with an outline and a bevel round every piece, and its window looks onto the top-down town.
   28 Nov 2026 (real sizes; owner: "consider scaling with the animals and also character in the home room - presume the
   main character is around 6 ft tall"): the hero stands at three times the room's scale (HERO_K; owner, 29 Nov 2026: "at least 1.5x as tall"), so the six-foot hero
   stands over the desk and the chest and the fire's opening comes to their chin (1 room px is about 3 cm); the
   companion on the rug and the beasts in their baskets are drawn on their own layer at page resolution, each at its
   real size beside the hero (DQ.realScale, js/real_size.js): a brownie or a sprite at the hero's shin, a chimera
   dog-sized, a golem to the waist, a griffin as tall as the hero. A basket holds what fits in it. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, A = Q.pixelArt, S = () => Q.S, esc = Q.esc, ico = Q.ico;
if (!A || !A.townPainter) return;
const RW = 320, RH = 280, OY = 40, mix = A.mix; /* the room is drawn 240 tall, OY below a strip of upper wall and a hanging lantern */
const still = () => document.documentElement.classList.contains('calm') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
/* automated browsers keep the town view (the suite measures it) unless a test asks for the hearth */
Q.homeView = () => { const v = S() && S().settings && S().settings.homeView; if (v) return v; return navigator.webdriver && localStorage.getItem('idlewick.hearth') !== '1' ? 'town' : 'hearth'; };
Q.season = (d = new Date()) => (Q.seasonOverride || ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][d.getMonth()]);

/* where things stand in the room (room pixels); hotspots and the note use the same numbers */
const SPOTS = {
  window: { x: 206, y: 46, w: 96, h: 72, label: 'Step outside', act: ['homeview', 'town'] },
  board: { x: 152, y: 52, w: 46, h: 62, label: "Today's goal: open Quests", act: ['go', 'quests'] },
  shelf: { x: 6, y: 62, w: 40, h: 114, label: 'Bookshelf: the Guide', act: ['go', 'bestiary'] },
  map: { x: 6, y: 20, w: 40, h: 36, label: 'Map of the world', act: ['go', 'map'] },
  chest: { x: 162, y: 182, w: 38, h: 26, label: 'Chest: your backpack', act: ['go', 'character'] },
  desk: { x: 208, y: 146, w: 92, h: 40, label: 'Desk: activity and goals', act: ['go', 'activity'] },
  pet: { x: 92, y: 196, w: 40, h: 26, label: 'Your companion', act: ['go', 'beastmastery'] }
};
/* where letters wait: on the desk, right of the inkpot (js/hearth_letters.js) */
const LETTER = { x: 274, y: 137, w: 22, h: 16 };
const FIRE = { x: 72, y: 128, w: 56, h: 44 }, HERO = { x: 80, y: 196 }, PET = { x: 96, y: 216 };
/* the hero is drawn at twice the room's own scale (a 1.83 m hero over 62 room px: 1 room px is about 3 cm), the beasts
   on the rug and in the baskets at page resolution by their real size (rug: the sleeper's feet at y 219, centred on x 106) */
const HERO_K = 3, RUG = { cx: 106, ground: 219, maxH: 92, maxW: 120 };
/* the part of the top-down town (js/town_scene.js) the window looks onto: homes across the lower street */
const WINDOW_VIEW = [132, 178];
/* a beast's own sprite where it has one, else the creature it came from (the same choice as DQ.petSprite) */
const petArt = id => { const p = D.PET[id]; if (!p || !A.creatureUrl) return null; const k = String(A.hasCreature && A.hasCreature(p.id) ? p.id : p.mon || p.id).replace(/^wild_/, ''); return A.hasCreature && !A.hasCreature(k) ? null : A.creatureUrl(k); };

/* ---------- one pixel size (owner, 5 Dec 2026): the room is painted at the scale it is shown at ----------
   The room is 320 x 280 room px, shown at k page px each; it is painted on a canvas k times finer (A.fineCanvas), so
   one art pixel is one design px: outlines and bevel rims are one fine pixel, curves (the rug, the baskets, the plaques)
   are stepped on the fine grid, and every surface carries its fine grain (plaster, plank, stone, timber). The painter
   takes room coordinates and snaps them to the fine grid; at k = 1 it is the town painter, pixel for pixel. */
const fineP = (x, K = 1) => { if (!(K > 1)) { const P0 = A.townPainter(x, RW, RH); return Object.assign(P0, { K: 1, q: 1 }); }
  const q = 1 / K, sn = v => Math.round(v * K) / K;
  const f = (col, a, b, w, h) => { if (!(w > 0) || !(h > 0)) return; x.fillStyle = col; x.fillRect(sn(a), sn(b), Math.max(q, sn(a + w) - sn(a)), Math.max(q, sn(b + h) - sn(b))); };
  /* an ellipse of the same extent as the town painter's (rows round the centre cy + .5), rasterised row by fine row */
  const ell = (col, cx, cy, rx, ry) => { x.fillStyle = col; const R2 = ry + .5, c = cy + .5;
    for (let Y = Math.floor((c - R2) * K); Y < Math.ceil((c + R2) * K); Y++) { const yy = (Y + .5) / K - c, ww = sn(rx * Math.sqrt(Math.max(0, 1 - (yy * yy) / (R2 * R2)))); if (ww > 0) x.fillRect(sn(cx - ww), Y / K, ww * 2, q); } };
  const tri = (col, cx, top, half, bot) => { for (let Y = top * K; Y <= bot * K; Y++) { const ww = sn(half * (Y / K - top) / Math.max(1, bot - top)); f(col, cx - ww, Y / K, ww * 2 + 1, q); } };
  return { f, ell, tri, x, K, q }; };
/* a seeded generator for the grain (never Math.random: the room is the same picture every time) */
const seeded = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; }; };
/* fine grain over a box: n specks a room px (lit and shaded), or streaks along its length (wood) */
const grain = (P, X, Y, w, h, col, o = {}) => { if (!(P.K > 1)) return; const { f, q } = P, rnd = seeded(o.seed || (X + ',' + Y + ',' + w)), lt = mix(col, '#fff2c8', o.lt || .16), dk = mix(col, '#1a1838', o.dk || .22);
  const n = Math.round(w * h * (o.n || .35));
  if (o.wood) { const along = o.wood === 'v'; for (let i = 0; i < n / 3; i++) { const a = rnd(), b = rnd(), len = 2 + rnd() * (along ? h : w) * .25, c2 = rnd() < .55 ? dk : lt;
      if (along) f(c2, X + q + a * (w - 2 * q), Y + b * Math.max(0, h - len), q, Math.min(len, h)); else f(c2, X + a * Math.max(0, w - len), Y + q + b * (h - 2 * q), Math.min(len, w), q); } return; }
  for (let i = 0; i < n; i++) f(rnd() < .5 ? lt : dk, X + rnd() * (w - q), Y + rnd() * (h - q), q * (1 + (rnd() * 2 | 0)), q); };

/* ---------- the room fills up as you play (owner, 27 Nov 2026) ----------
   Boss trophies over the fireplace, the named weapons you own on a rack under the rafters, museum pieces on a wall
   shelf and a basket for every beast you keep (the companion with you still sleeps on the rug). Each has a fixed slot;
   a row that runs out of room shows "+N" in its last slot. Everything is read from the save; the dates of first boss
   victories are kept in S.trophies from now on (older victories just say "beaten"). */
const TROPHY = { grubnash: 'tusk', oldtusk: 'other tusk', barnacle: 'hat', frostmaw: 'tooth', morwenna: 'lantern', pyrrhax: 'scale', zephyrion: 'tail feather', hollowking: 'circlet' };
const dayOf = t => t ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '';
(Q.killHooks = Q.killHooks || []).push(m => { if (!m.boss || Q.forecasting || (S().towns[m.town] && S().towns[m.town].boss)) return; const T = S().trophies = S().trophies || {}; if (!T[m.id]) T[m.id] = Date.now(); });
const possess = n => n + (/s$/.test(n) ? '’' : '’s');
const ownedAnywhere = id => (Q.have ? Q.have(id) : 0) > 0 || ((S().bank || {})[id] || 0) > 0 || Object.values(S().equip || {}).includes(id);
/* rows: room-pixel slots (inside the translated room, so the rafter strip has negative y) */
const ROWS = {
  trophy: { slots: [[56, 18], [79, 18], [102, 18], [125, 18], [56, 44], [79, 44], [102, 44], [125, 44]], w: 20, h: 22 },
  rack: { slots: [[110, -24], [131, -24], [152, -24], [173, -24]], w: 16, h: 16 },
  shelf: { slots: [[14, -21], [34, -21], [54, -21], [74, -21]], w: 16, h: 16 },
  bed: { slots: [[206, 208], [244, 208], [282, 208]], w: 30, h: 28 }
};
const CURIO_ART = { bloom: ['#e8a0c8', '#5a8a4a'], questmaster: ['#f0c850', '#a8782a'], star: ['#f8e070', '#d8a830'], traveller: ['#e8dcb8', '#8a6a4a'], bandits: ['#b08a5a', '#5a3a22'], raid: ['#a8b0b8', '#5a626a'], merchant: ['#e0b048', '#8a6a20'], festival: ['#e0405a', '#4a8ad8'], recipes: ['#b8483a', '#f4ecd8'] };
Q.hearthKeep = () => { const st = S(), out = [];
  const put = (row, list) => { const R = ROWS[row], n = R.slots.length, over = list.length > n;
    list.slice(0, over ? n - 1 : n).forEach((e, i) => out.push(Object.assign({ row, x: R.slots[i][0], y: R.slots[i][1], w: R.w, h: R.h }, e)));
    if (over) { const rest = list.slice(n - 1), [x, y] = R.slots[n - 1]; out.push({ row, key: row + ':more', more: rest.length, x, y, w: R.w, h: R.h, label: `${rest.length} more: ${rest.map(e => e.name).join(', ')}`, act: rest[0].act }); } };
  /* trophies: the main bosses, in the order of the road */
  put('trophy', D.TOWNS.filter(t => st.towns[t.id] && st.towns[t.id].boss && D.MON[t.boss]).map(t => { const m = D.MON[t.boss], nm = (m.boss && m.boss.short) || m.name, at = (st.trophies || {})[m.id];
    return { key: 'trophy:' + m.id, id: m.id, name: nm, label: `${possess(nm)} ${TROPHY[m.id] || 'trophy'} · beaten${at ? ' ' + dayOf(at) : ''}`, act: ['hearthgo', 'museum:trophies'] }; })); /* one home for boss wins: the Museum's Trophy Hall (owner, 29 Nov 2026) */
  /* the named weapons you own, wherever they are kept */
  put('rack', (D.RARE_WEAPONS || []).filter(id => D.ITEMS[id] && ownedAnywhere(id)).map(id => ({ key: 'rack:' + id, id, name: D.ITEMS[id].name, label: `${D.ITEMS[id].name} · ${Object.values(st.equip || {}).includes(id) ? 'in your hand' : (Q.have && Q.have(id)) ? 'in your pack' : 'in the bank'}`, act: ['hearthgo', 'gear:' + id] })));
  /* museum pieces: a medal for each finished wing, then the relics and curiosities you have found */
  const mu = st.museum || {}, got = mu.got || {};
  put('shelf', [].concat((D.WINGS || []).filter(w => (mu.wings || {})[w.id]).map(w => ({ key: 'wing:' + w.id, id: w.id, medal: true, name: w.name, label: `${w.name} complete · ${w.gives}`, act: ['hearthgo', 'museum:'] })),
    Object.values(D.ITEMS).filter(it => it.type === 'relic' && got['r:' + it.id]).map(it => ({ key: 'relic:' + it.id, id: it.id, name: it.name, label: `${it.name} · in the museum since ${dayOf(got['r:' + it.id])}`, act: ['hearthgo', 'museum:r:' + it.id] })),
    (D.CURIOS || []).filter(c => got['x:' + c.id]).map(c => ({ key: 'curio:' + c.id, id: c.id, curio: true, name: c.name, label: `${c.name} · ${c.text}`, act: ['hearthgo', 'museum:x:' + c.id] })),
    /* what quests leave in the house (js/quest_story.js): the last bloom, the Questmaster's cup */
    (Q.questFittings ? Q.questFittings() : []).map(c => ({ key: 'fitting:' + c.id, id: c.id, curio: true, name: c.name, label: `${c.name} · ${c.text}`, act: ['hearthgo', 'quests:'] }))));
  /* a basket for each beast you keep; the companion with you is on the rug. The rug holds one, so a second companion
     (Beastmastery 75) has the first basket, by the rug, never in the "+N" (13 Dec 2026) */
  const pets = st.pets || {}, two = Q.secondPet ? Q.secondPet() : null;
  put('bed', Object.keys(pets.owned || {}).filter(id => D.PET[id] && id !== pets.active).sort((a, b) => (b === two) - (a === two)).map(id => ({ key: 'bed:' + id, id, name: D.PET[id].name, label: `${D.PET[id].name} the ${String(D.PET[id].kind || 'beast').toLowerCase()} · ${id === two ? 'your second companion, by the rug' : 'asleep in its basket'}`, act: ['hearthgo', 'beast:' + id] })));
  return out; };
UI.DO.hearthgo = a => { const [k, ...r] = String(a || '').split(':'), id = r.join(':');
  if (k === 'guide' && UI.openGuide) return UI.openGuide(id);
  if (k === 'gear') return Q.go('character');
  if (k === 'museum') { UI.museumSel = id || null; return Q.go('museum'); }
  if (k === 'beast') { Q.go('beastmastery'); if (UI.DO.beastselect) UI.DO.beastselect(id); } };
/* drawing the keepsakes into the room (room pixels, whole scale) */
/* the trophy's head: found in the drawing's logical box (A.natOf: a fine drawing is k art pixels to a logical one) */
const head = img => { const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; const g = c.getContext('2d'); g.drawImage(img, 0, 0);
  const lw = (A.natOf ? A.natOf(img)[0] : 0) || c.width, kk = Math.max(1, Math.round(c.width / lw)), lh = Math.round(c.height / kk);
  const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, x1 = -1, y0 = c.height; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 40) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); }
  if (x1 < 0) return null; const lx0 = Math.floor(x0 / kk), lx1 = Math.floor(x1 / kk), ly0 = Math.floor(y0 / kk); /* in logical pixels, then back to the drawing's own */
  return { c, kk, sx: Math.max(0, Math.min(lw - 16, Math.round((lx0 + lx1) / 2) - 8)) * kk, sy: Math.min(ly0, Math.max(0, lh - 13)) * kk }; };
/* an item's own drawing at the room's detail (one art pixel per design px), finished on the fine grid like the creatures */
const itemArt = (id, K = 1) => { if (!(K > 1) || !A.fineUrl || !A.itemSprite) return A.itemUrl ? A.itemUrl(id) : null;
  return A.fineUrl('hearthitem:' + id, K, () => { const sp = A.itemSprite(id); if (sp && sp.big && sp.fine > 1 && A.fineFinish) A.fineFinish(sp.big, sp.fine); return sp; }); };
Q.hearthItemUrl = itemArt;
const drawKeep = async (x, P, list) => { const { f, ell } = P, wood = '#6a4630', woodDk = '#3e2818', woodLt = '#8a6040', brass = '#c8a050';
  /* the rack and the shelf under the rafters, drawn whenever they hold something */
  if (list.some(e => e.row === 'rack')) { f(woodDk, 106, -6, 86, 4); f(woodLt, 106, -6, 86, 1); for (const [sx] of ROWS.rack.slots) { f('#3a2a1a', sx + 3, -9, 2, 3); f('#3a2a1a', sx + 11, -9, 2, 3); } }
  if (list.some(e => e.row === 'shelf')) { f(woodDk, 12, -5, 82, 3); f(woodLt, 12, -5, 82, 1); f(woodDk, 16, -2, 2, 5); f(woodDk, 88, -2, 2, 5); }
  for (const e of list) {
    if (e.row === 'trophy') { const X = e.x, Y = e.y;
      /* a shield-shaped plaque: dark rim, lit top-left, a point at the bottom */
      { const K = P.K || 1, q = 1 / K, rim = K > 1 ? q : 1; /* on a fine room the rim is one fine pixel and the point slopes on the fine grid */
        for (let J = 0; J < 22 * K; J++) { const j = J / K, inset = K > 1 ? (j < 2 ? 2 - j : j < 14 ? 0 : (j - 14) * 1.3) : j < 15 ? (j === 0 ? 2 : j === 1 ? 1 : 0) : Math.round((j - 14) * 1.3); if (inset * 2 >= 20 - rim) continue;
          f(woodDk, X + inset, Y + j, 20 - inset * 2, q); if (j >= rim && j < 22 - rim) f(j < 3 ? woodLt : wood, X + inset + rim, Y + j, Math.max(0, 20 - 2 * rim - inset * 2), q); }
        f(mix(wood, '#ffffff', .2), X + 2, Y + 2, K > 1 ? 2 * q : 1, 10); if (K > 1) { f(mix(wood, '#ffffff', .35), X + 2, Y + 2, q, 6); grain(P, X + 3, Y + 4, 14, 14, wood, { wood: 'v', n: .5, seed: 'plaque' + X + Y }); } }
      if (e.more) { f(brass, X + 6, Y + 8, 8, 6); f('#f4dc8a', X + 6, Y + 8, 8, 1); continue; }
      /* the boss's head at the room's own detail (a fine room canvas carries fineK: one art pixel per design px) */
      const kf = (x.canvas && x.canvas.fineK) || 1, im = await load(kf > 1 && A.creatureFineUrl ? A.creatureFineUrl(e.id, 'front', kf, false) : A.creatureUrl ? A.creatureUrl(e.id) : null), h = im && head(im);
      if (h) x.drawImage(h.c, h.sx, h.sy, 16 * h.kk, 13 * h.kk, X + 2, Y + 3, 16, 13);
      f(brass, X + 7, Y + 17, 6, 2); f('#f4dc8a', X + 7, Y + 17, 6, 1); }
    else if (e.row === 'rack' || (e.row === 'shelf' && !e.medal && !e.curio)) { if (e.more) { f(brass, e.x + 4, e.y + 8, 8, 6); f('#f4dc8a', e.x + 4, e.y + 8, 8, 1); continue; }
      const im = await load(itemArt(e.id, P.K)); if (im) x.drawImage(im, e.x, e.y, 16, 16); }
    else if (e.medal) { const X = e.x + 4, Y = e.y + 2, q = P.q || 1; f('#b8483a', X + 2, Y, 2, 6); f('#3a6ac8', X + 4, Y, 2, 6); ell('#8a6a2a', X + 4, Y + 10, 5, 5); ell(brass, X + 4, Y + 10, 4, 4); f('#f4dc8a', X + 2, Y + 8, 2, 1); f('#8a6a2a', X + 3, Y + 10, 3, 1);
      if (q < 1) { ell('#e8c060', X + 3.5, Y + 9.5, 2.5, 2.5); ell(brass, X + 4, Y + 10, 2, 2); f('#fff4c0', X + 2, Y + 8, q, q); f('#e05a4a', X + 2, Y, q, 6); f('#6a9ae8', X + 4, Y, q, 6); } }
    else if (e.curio) { const [a, b] = CURIO_ART[e.id] || ['#d8c8a0', '#8a7a5a'], X = e.x + 3, Y = e.y + 4;
      if (e.id === 'traveller') { f(b, X, Y + 3, 10, 8); f(a, X + 1, Y + 4, 8, 6); f(b, X + 3, Y + 4, 1, 6); f(b, X + 6, Y + 4, 1, 6); f('#c0483a', X + 4, Y + 6, 2, 2); }
      else if (e.id === 'star') { f('#4a4a5a', X, Y + 9, 10, 3); f(a, X + 4, Y + 2, 2, 7); f(a, X + 1, Y + 5, 8, 2); f('#fff8d0', X + 4, Y + 4, 1, 1); f(b, X + 5, Y + 7, 1, 2); }
      else if (e.id === 'bandits') { f(b, X + 4, Y + 4, 2, 8); f(b, X, Y + 1, 10, 5); f(a, X + 1, Y + 2, 8, 3); f('#3a2a1a', X + 2, Y + 3, 1, 1); f('#3a2a1a', X + 4, Y + 3, 2, 1); f('#3a2a1a', X + 7, Y + 3, 1, 1); }
      else if (e.id === 'raid') { f(b, X + 1, Y + 8, 8, 3); f(a, X + 2, Y + 8, 6, 1); f(a, X + 4, Y + 1, 2, 8); f(b, X + 5, Y + 1, 1, 8); f(a, X + 3, Y + 3, 1, 1); }
      else if (e.id === 'merchant') { f(b, X + 4, Y, 2, 2); f(b, X + 2, Y + 2, 6, 2); f(a, X + 1, Y + 4, 8, 6); f(b, X + 1, Y + 9, 8, 1); f('#fff0b0', X + 2, Y + 5, 2, 2); f('#3a2a1a', X + 4, Y + 10, 2, 2); }
      else if (e.id === 'festival') { f(a, X + 3, Y, 4, 4); f(b, X + 1, Y + 4, 3, 8); f(a, X + 6, Y + 4, 3, 8); f(mix(a, '#000000', .25), X + 4, Y + 1, 2, 2); }
      else { f(a, X, Y + 3, 10, 9); f(mix(a, '#000000', .3), X, Y + 11, 10, 1); f(b, X + 1, Y + 4, 8, 6); f(a, X + 5, Y + 3, 1, 8); } }
    else if (e.row === 'bed') { const X = e.x, base = e.y + 26;
      /* the sleeper first, then the basket's front rim over its feet */
      /* the sleeper and the basket's front rim are drawn on the beasts' layer at their real size (bedRim, petPaint);
         the "+N" basket keeps its blanket here */
      if (e.more) { ell('#c8b0d0', X + 15, base - 6, 11, 3); ell('#e0cce8', X + 13, base - 7, 6, 2); bedRim(P, X, base); } } }
  /* what the world remembers (polish stage 7, js/remember.js): the tool rack, the finished guide pages, the done goals'
     slips on the board and the boots */
  if (Q.hearthKeepDraw) await Q.hearthKeepDraw(x, P, list, load); };
const bedRim = ({ f, ell, K = 1, q: Q0 = 1 }, X, base) => { ell('#7a5230', X + 15, base - 3, 15, 4); ell('#a87a4a', X + 15, base - 4, 14, 3); for (let q = X + 3; q < X + 28; q += 3) f('#7a5230', q, base - 6, 1, 4); f('#c89a62', X + 2, base - 7, 26, 1); f('#5e3e24', X + 4, base, 22, 1);
  if (K > 1) { /* the wicker woven on the fine grid: a lit strand over each upright, a shadow under, the rim's top edge catching the fire */
    for (let r = 0; r < 3; r++) for (let qx = X + 4 + (r % 2) * 1.5; qx < X + 27; qx += 3) { f('#c8945a', qx, base - 5.5 + r * 1.2, 1.5, Q0); f('#5e3e24', qx + .3, base - 5.5 + r * 1.2 + Q0, 1.2, Q0); }
    f('#f0c88a', X + 3, base - 7, 22, Q0); f('#3e2818', X + 4, base + 1 - Q0, 22, Q0); } };

/* ---------- the house cat asleep on the rug (in room pixels, inside the translated room) ----------
   base: curled on its side, head up; 'up': it lifts its head with its eyes open (a pat); 'curl': nose tucked into its
   tail, settling back to sleep */
const catArt = (x, frame = 'base') => { const K = (x.canvas && x.canvas.fineK) || Math.round(x.getTransform ? x.getTransform().a : 1) || 1, P = fineP(x, A.fineK ? A.fineK(K) : 1), { f, ell } = P, q = P.q, fine = P.K > 1, cat = '#6a6470', INK = '#120a08', X = PET.x, Y = PET.y;
  const lit = c2 => mix(c2, '#fff2c8', .28), dk = mix(cat, '#000000', .3);
  if (fine) { ell(INK, X + 14, Y - 4, 9 + q, 4 + q); ell(cat, X + 14, Y - 4, 9, 4); ell(mix(cat, '#1a1838', .25), X + 15, Y - 3, 8, 2.5); ell(cat, X + 13.5, Y - 4.5, 7.5, 3); f(lit(cat), X + 9, Y - 7, 6, q); f(mix(cat, '#fff2c8', .45), X + 10, Y - 7, 3, q);
    for (let i = 0; i < 4; i++) f(mix(cat, '#1a1838', .35), X + 12 + i * 2.5, Y - 7 + q, q, 1.5); } /* a tabby's stripes across its back */
  else { ell(INK, X + 14, Y - 4, 10, 5); ell(cat, X + 14, Y - 4, 9, 4); f(lit(cat), X + 9, Y - 7, 6, 1); }
  if (frame === 'curl') { if (fine) { ell(INK, X + 8, Y - 6, 3.5 + q, 2.5 + q); ell(cat, X + 8, Y - 6, 3.5, 2.5); f(cat, X + 5, Y - 9 + q, 1, 1); f(cat, X + 9, Y - 9 + q, 1, 1); f(INK, X + 5, Y - 9, 1, q); f(INK, X + 9, Y - 9, 1, q); ell(dk, X + 13, Y - 2.5, 8, 1); f(mix(cat, '#fff2c8', .3), X + 6, Y - 7, 2, q); f(INK, X + 6, Y - 5, 1.5, q); f(INK, X + 8.5, Y - 5, 1.5, q); return; }
    f(INK, X + 4, Y - 9, 8, 6); f(cat, X + 5, Y - 8, 6, 4); f(cat, X + 5, Y - 9, 1, 1); f(cat, X + 9, Y - 9, 1, 1); f(dk, X + 5, Y - 2, 16, 2); f(dk, X + 4, Y - 4, 2, 2); return; }
  const up = frame === 'up' ? 2 : 0;
  if (fine) { /* the head round on the fine grid, ears with a pink inside, closed eyes as fine lids or open ones with a slit */
    ell(INK, X + 7, Y - 7.5 - up, 3 + q, 2.5 + q); ell(cat, X + 7, Y - 7.5 - up, 3, 2.5); P.tri(INK, X + 5, Y - 12 - up, 1 + q, Y - 9 - up); P.tri(INK, X + 9, Y - 12 - up, 1 + q, Y - 9 - up); P.tri(cat, X + 5, Y - 11.5 - up, 1, Y - 9 - up); P.tri(cat, X + 9, Y - 11.5 - up, 1, Y - 9 - up);
    f('#c8848a', X + 5 + q, Y - 10.5 - up, q, 1); f('#c8848a', X + 9 + q, Y - 10.5 - up, q, 1); f(mix(cat, '#fff2c8', .35), X + 5, Y - 9.5 - up, 2, q); f('#e8b4b0', X + 7, Y - 6 - up, 2 * q, q);
    if (up) { for (const ex of [5, 8]) { f('#e8d060', X + ex, Y - 8 - up, 1.34, 1); f(INK, X + ex + .34 + q, Y - 8 - up, q, 1); f('#fffbe0', X + ex, Y - 8 - up, q, q); } f(INK, X + 4, Y - 7, 6, q); }
    else for (const ex of [4.67, 7.67]) f(INK, X + ex, Y - 7.33, 1.67, q);
    ell(dk, X + 22, Y - 2.5, 4, 1); f(mix(cat, '#fff2c8', .2), X + 20, Y - 3, 3, q); return; }
  f(INK, X + 3, Y - 12 - up, 8, 7); f(cat, X + 4, Y - 9 - up, 6, 5); f(cat, X + 4, Y - 11 - up, 2, 2); f(cat, X + 8, Y - 11 - up, 2, 2);
  if (up) { f('#e8d060', X + 5, Y - 8 - up, 1, 1); f('#e8d060', X + 8, Y - 8 - up, 1, 1); f(INK, X + 4, Y - 7, 6, 1); }
  f(dk, X + 18, Y - 3, 8, 2); };

/* ---------- the room itself (redrawn when the quarter hour, weather, season or companion changes) ---------- */
const load = src => new Promise(r => { if (!src) return r(null); const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; });
const room = async (town, light, weather, season, petId, keep = [], letters = 0, o = {}) => {
  const t0 = performance.now(), K = A.fineK ? A.fineK(o.k || 1) : 1, c = K > 1 ? A.fineCanvas(RW, RH, K) : document.createElement('canvas'); if (K === 1) { c.width = RW; c.height = RH; }
  const x = c.getContext('2d'), P = fineP(x, K), { f, ell } = P, q = P.q, fine = K > 1;
  /* the darker house palette (28 Nov 2026): warm lights, cool shadows, and an outline round every piece of furniture */
  const plaster = '#6e5a44', beam = '#3a2618', beamLt = '#5a3e28', stone = '#5a5660', stoneDk = '#3a3640', stoneLt = '#7a7682', wood = '#6a4630', woodDk = '#3e2818', woodLt = '#8a6040', INK = '#120a08';
  const lit = c2 => mix(c2, '#fff2c8', .28), shade = c2 => mix(c2, '#1a1838', .34);
  /* a piece with its outline and a bevel: lit along the top and left, shaded along the bottom and right */
  /* (fine: the outline is one fine pixel, the bevel keeps its room-pixel band with a brighter and a darker fine edge,
     and the face carries its grain) */
  const box = (X, Y, w, h, col, o = {}) => { if (!o.noRim) f(INK, X - q, Y - q, w + 2 * q, h + 2 * q); f(col, X, Y, w, h); if (fine && o.grain !== false) grain(P, X + 1, Y + 1, w - 2, h - 2, col, { wood: o.grain || (h > w ? 'v' : 'h'), n: .6, seed: 'b' + X + ',' + Y });
    f(lit(col), X, Y, w, 1); f(lit(col), X, Y, 1, h); f(shade(col), X, Y + h - 1, w, 1); f(shade(col), X + w - 1, Y, 1, h);
    if (fine) { f(lit(lit(col)), X, Y, w - q, q); f(lit(lit(col)), X, Y, q, h - q); f(shade(shade(col)), X + q, Y + h - q, w - q, q); f(shade(shade(col)), X + w - q, Y + q, q, h - q); } };
  /* the upper wall and the rafters, with a lantern on a chain */
  f(mix(plaster, '#1a1838', .3), 0, 0, RW, OY); grain(P, 0, 0, RW, OY, mix(plaster, '#1a1838', .3), { n: .4, lt: .08, dk: .14, seed: 'upper' }); for (const bx of [0, 96, 192, 288]) box(bx, 0, 10, OY, beam); box(-1, 6, RW + 2, 6, beam);
  f(INK, 250, 12, 1, 22); box(245, 34, 11, 2, '#2a2228'); f('#f6c860', 247, 36, 7, 8); f('#fff0c0', 248, 37, 2, 2); f(INK, 246, 36, 1, 8); f(INK, 254, 36, 1, 8); box(245, 44, 11, 2, '#2a2228');
  x.save(); x.translate(0, OY);
  /* wall: plaster between timber, a ceiling beam, a skirting board */
  f(plaster, 0, 0, RW, 176); for (let i = 0; i < 320; i++) f(mix(plaster, i % 2 ? '#fff2c8' : '#1a1838', .14), (i * 97) % RW, (i * 53) % 172, 2, 1);
  grain(P, 0, 0, RW, 176, plaster, { n: .45, lt: .1, dk: .14, seed: 'plaster' });
  box(-1, 0, RW + 2, 12, beam); f(mix(beam, '#000000', .3), 0, 12, RW, 2);
  for (const bx of [0, 48, 148, 200, 304]) { box(bx, 14, 8, 158, beam); f('rgba(10,8,20,.18)', bx + 8, 14, 3, 158); }
  box(-1, 172, RW + 2, 4, woodDk);
  /* floor: planks catching the firelight */
  for (let y = 176, k = 0; y < RH; y += 8, k++) { f(k % 2 ? '#4e3222' : '#462c1e', 0, y, RW, 8); f(INK, 0, y + 7, RW, 1); f(mix('#4e3222', '#fff2c8', .14), 0, y, RW, 1); grain(P, 0, y + 1, RW, 6, k % 2 ? '#4e3222' : '#462c1e', { wood: 'h', n: .7, seed: 'plank' + k }); if (fine) f(mix('#4e3222', '#fff2c8', .3), 0, y, RW, q);
    for (let qq = (k * 37) % 60; qq < RW; qq += 60 + (k % 3) * 10) { f(INK, qq, y, fine ? 2 * q : 1, 7); f(mix('#4e3222', '#fff2c8', .2), qq + 1, y + 1, 1, 6); if (fine) f(mix('#4e3222', '#fff2c8', .34), qq + 1, y + 1, q, 6); } }
  /* the window onto the town: the scene's own pixels, in the hour's light and weather */
  const W = SPOTS.window, scene = await load(Q.sceneUrl(town));
  box(W.x - 4, W.y - 4, W.w + 8, W.h + 8, woodDk);
  const sk = scene && scene.naturalWidth ? scene.naturalWidth / ((A.natOf ? A.natOf(scene)[0] : 0) || A.SCENE_W || 640) : 1; /* a fine town is drawn at sk x the detail of its 640 x 360 grid */
  /* on a fine room the town's own 2x drawing is shown one art pixel to a fine pixel (cropped round the same homes,
     never stretched or shrunk): a K-times room shows K / sk as much of the street as its pixels */
  if (scene && fine && K >= sk) { const sw = W.w * K, sh = W.h * K, cx = (WINDOW_VIEW[0] + W.w / 2) * sk, cy = (WINDOW_VIEW[1] + W.h / 2) * sk;
    const sx = Math.max(0, Math.min(scene.naturalWidth - sw, Math.round(cx - sw / 2))), sy = Math.max(0, Math.min(scene.naturalHeight - sh, Math.round(cy - sh / 2)));
    x.drawImage(scene, sx, sy, sw, sh, W.x, W.y, W.w, W.h); }
  else if (scene) x.drawImage(scene, WINDOW_VIEW[0] * sk, WINDOW_VIEW[1] * sk, W.w * sk, W.h * sk, W.x, W.y, W.w, W.h); else f('#2a3a4a', W.x, W.y, W.w, W.h);
  if (light) { x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${light.tint.join(',')})`; x.fillRect(W.x, W.y, W.w, W.h); x.restore(); }
  if (weather === 'rain') for (let i = 0; i < 26 * (fine ? 2 : 1); i++) f('rgba(210,224,244,.6)', W.x + (i * 29) % W.w + (i >= 26 ? .5 : 0), W.y + (i * 17) % (W.h - 3), fine ? q : 1, 3);
  if (weather === 'snow' || season === 'winter') { for (let i = 0; i < 22 * (fine ? 2 : 1); i++) f('rgba(255,255,255,.85)', W.x + (i * 23) % W.w + (i >= 22 ? .5 : 0), W.y + (i * 31) % W.h, fine ? 2 * q : 1, fine ? 2 * q : 1); f('#c8d4e8', W.x, W.y + W.h - 3, W.w, 3); }
  f('rgba(200,220,255,.10)', W.x + 4, W.y + 2, 10, W.h - 4); /* a cold glint on the glass */
  box(W.x + W.w / 2 - 1, W.y, 3, W.h, woodDk, { noRim: true }); box(W.x, W.y + W.h / 2 - 1, W.w, 3, woodDk, { noRim: true });
  for (const cx of [W.x - 10, W.x + W.w + 1]) { box(cx, W.y - 6, 9, W.h + 14, '#7a2a26'); for (let q = 2; q < 9; q += 3) f(mix('#7a2a26', '#1a1838', .4), cx + q, W.y - 5, 1, W.h + 12); }
  box(W.x - 6, W.y + W.h + 2, W.w + 12, 4, woodLt);
  /* fireplace: a stone surround, the chimney breast, the mantel, the hearth stone */
  box(52, 70, 96, 106, stone, { grain: false }); grain(P, 53, 71, 94, 104, stone, { n: .5, seed: 'stone' }); for (let y = 72; y < 174; y += 6) for (let q = 52 + ((y / 6) % 2) * 6; q < 146; q += 12) { f(stoneLt, q + 1, y, 10, 1); f(stoneDk, q + 11, y, 1, 6); f(stoneDk, q, y + 5, 12, 1); }
  box(54, 14, 92, 56, stoneDk, { grain: false }); grain(P, 55, 15, 90, 54, stoneDk, { n: .5, seed: 'breast' }); for (let y = 16; y < 70; y += 6) for (let q = 54 + ((y / 6) % 2) * 6; q < 144; q += 12) { f(mix(stoneDk, '#000000', .3), q + 11, y, 1, 6); f(mix(stoneDk, '#fff2c8', .1), q + 1, y, 9, 1); }
  f(INK, FIRE.x - 1, FIRE.y - 1, FIRE.w + 2, FIRE.h + 1); f('#1c120e', FIRE.x, FIRE.y, FIRE.w, FIRE.h); f('#120a08', FIRE.x + 4, FIRE.y + 4, FIRE.w - 8, FIRE.h - 8);
  box(46, 98, 108, 8, woodDk); f(mix(woodDk, '#000000', .3), 46, 106, 108, 1);
  box(44, 172, 112, 6, '#4e4e5a');
  box(FIRE.x + 8, FIRE.y + FIRE.h - 8, 40, 5, '#3e2418'); box(FIRE.x + 12, FIRE.y + FIRE.h - 12, 32, 5, '#5a3622');
  /* on the mantel: a candle, a jar, a little clock; the season's own touch */
  box(60, 88, 4, 10, '#e0d8c4'); f('#e8b048', 61, 85, 2, 3); box(120, 90, 8, 8, '#4a6a88'); f('#8ab0d0', 121, 90, 2, 4); box(96, 88, 10, 10, '#b08a40'); f('#e8e0cc', 98, 90, 6, 6);
  if (fine) { /* the clock's face and its hands at half past three, one fine pixel wide; brass studs at the quarters */ f(mix('#e8e0cc', '#1a1838', .2), 98, 95, 6, q); f(mix('#e8e0cc', '#1a1838', .2), 103, 90, q, 6); for (const [a, b] of [[101, 90.33], [103.33, 93], [101, 95.33], [98.33, 93]]) f('#8a6a2a', a - q / 2, b - q / 2, q, q);
    f(INK, 101 - q / 2, 93, q, 2.2); for (let i = 0; i <= 5; i++) f('#5a3a20', 101 + i * .3, 93 + i * .12, q, q); f(INK, 101 - q, 93 - q / 2, 2 * q, 2 * q); }
  else { f(INK, 100, 92, 1, 3); f(INK, 101, 93, 2, 1); }
  if (season === 'winter') { for (let q = 48; q < 152; q += 4) { f('#1e4a2a', q, 96, 4, 3); f('#2f6a3a', q, 96, 3, 2); if (q % 12 === 0) f('#c8382e', q + 1, 97, 2, 2); } }
  if (season === 'autumn') { ell(INK, 36, 170, 8, 6); ell('#c06a26', 36, 170, 7, 5); ell('#e8923a', 34, 168, 3, 2); f('#4a6a34', 36, 164, 1, 2); } /* one pumpkin by the hearth; the gourd that sat at the hero's feet is gone */
  if (season === 'spring' || season === 'summer') { box(280, 136, 6, 8, '#4a6a88'); for (const [dx, col] of [[-2, '#e0607a'], [3, '#f0d060'], [7, '#f4f0f4'], [1, season === 'summer' ? '#f0a030' : '#a07ae0']]) { f('#4a7a3a', 282 + dx / 2, 130, 1, 6); f(INK, 279 + dx, 126, 5, 5); f(col, 280 + dx, 127, 3, 3); } }
  /* map on the wall, rolled at the edges */
  const M = SPOTS.map; box(M.x + 2, M.y + 2, M.w - 4, M.h - 4, '#c8b48a'); box(M.x, M.y, 3, M.h, '#a08860'); box(M.x + M.w - 3, M.y, 3, M.h, '#a08860');
  f('#5a8a4a', M.x + 6, M.y + 8, 14, 10); f('#3e78a8', M.x + 22, M.y + 6, 10, 20); f('#6a6e7a', M.x + 8, M.y + 20, 8, 8); f('#b8382e', M.x + 12, M.y + 12, 2, 2); f('#6a4a2c', M.x + 14, M.y + 14, 10, 1);
  /* bookshelf */
  const B = SPOTS.shelf; box(B.x, B.y, B.w, B.h, woodDk); f(mix(woodDk, '#000000', .35), B.x + 2, B.y + 2, B.w - 4, B.h - 4);
  const books = ['#7a2e24', '#2e4a6a', '#3e6a34', '#8a6a2a', '#4e305e', '#2a4a4a', '#9a4a30'];
  for (let s = 0; s < 4; s++) { const sy = B.y + 6 + s * 27; box(B.x + 2, sy + 22, B.w - 4, 3, wood, { noRim: true }); for (let q = B.x + 4, k = s; q < B.x + B.w - 6; k++) { const bw = 3 + (k % 3), bh = 14 + ((k * 5) % 7), col = books[k % books.length]; f(INK, q - 1, sy + 21 - bh, bw + 1, bh + 1); f(col, q, sy + 22 - bh, bw - 1, bh); f(lit(col), q, sy + 22 - bh, 1, bh); f('#d8b050', q, sy + 25 - bh, bw - 1, 1); q += bw + 1; } }
  /* notice board with pins (the goal note itself is a card laid over it) */
  const N = SPOTS.board; box(N.x, N.y, N.w, N.h, woodDk); f('#8a6a44', N.x + 3, N.y + 3, N.w - 6, N.h - 6); for (let i = 0; i < 40; i++) f('#6e5236', N.x + 4 + (i * 13) % (N.w - 8), N.y + 4 + (i * 7) % (N.h - 8), 1, 1);
  /* two blank slips, until the goals you have finished take their place (js/remember.js) */
  if (!keep.some(e => e.row === 'slips')) { box(N.x + 6, N.y + 40, 14, 12, '#d8ccb0'); box(N.x + 26, N.y + 44, 12, 10, '#c8b890'); f('#c8382e', N.x + 12, N.y + 40, 1, 1); f('#3a6ac8', N.x + 31, N.y + 44, 1, 1); }
  /* desk under the window: candle, inkpot and quill, an open book */
  const DK = SPOTS.desk; box(DK.x, DK.y + 4, DK.w, 5, wood); box(DK.x + 4, DK.y + 9, 4, 28, woodDk); box(DK.x + DK.w - 8, DK.y + 9, 4, 28, woodDk);
  box(DK.x + 30, DK.y - 2, 22, 6, '#e0d6bc'); f('#b0a488', DK.x + 41, DK.y - 2, 1, 6); box(DK.x + 60, DK.y, 5, 4, '#2a2a3a'); f('#e8e8e8', DK.x + 63, DK.y - 8, 1, 8); box(DK.x + 10, DK.y - 8, 4, 12, '#e0d8c4');
  /* chest */
  const C2 = SPOTS.chest; box(C2.x, C2.y + 6, C2.w, C2.h - 6, wood); box(C2.x - 1, C2.y, C2.w + 2, 8, woodLt); f('#c8a050', C2.x + C2.w / 2 - 2, C2.y + 8, 4, 5); f('#f0d080', C2.x + C2.w / 2 - 2, C2.y + 8, 2, 1); for (const bx of [C2.x + 4, C2.x + C2.w - 7]) { f('#5a5e6a', bx, C2.y, 3, C2.h); f('#8a8e9a', bx, C2.y, 1, C2.h); }
  /* rug in front of the fire */
  ell(INK, 100, 214, 63, 15); ell('#5a2420', 100, 214, 62, 14); ell('#8a3430', 100, 214, 56, 11); ell('#b8843a', 100, 214, 44, 7); ell('#8a3430', 100, 214, 38, 5); for (let q = 44; q < 158; q += 6) f('#d8b060', q, 214 + Math.round(Math.sin(q) * 1), 2, 1);
  /* the hero by the fire, the companion (or the house cat) asleep on the rug; Home draws the sleeper on its own layer
     (o.noPet), so a pat can move it (js/pokes.js) */
  const hero = o.noHero ? null : await load(Q.heroFigureUrl && Q.heroFigureUrl(S().look)); if (hero) { x.imageSmoothingEnabled = false; x.drawImage(hero, HERO.x, HERO.y - 32 * HERO_K, 24 * HERO_K, 32 * HERO_K); }
  const pet = o.noPet ? null : await load(petId ? petArt(petId) : null);
  if (pet) x.drawImage(pet, PET.x, PET.y - 32 + 6, 32, 32);
  else if (!o.noPet) catArt(x, 'base');
  /* what you have gathered over time, and any letters waiting on the desk (envelopes with a red seal, a little stacked) */
  await drawKeep(x, P, keep);
  for (let i = 0; i < Math.min(3, letters); i++) { const ex = LETTER.x + 2 + i * 2, ey = LETTER.y + 5 - i * 2; f(INK, ex - 1, ey - 1, 14, 10); f('#c8b890', ex, ey, 13, 8); f('#e8dcc0', ex, ey, 12, 7); f('#b8ac90', ex, ey, 6, 1); f('#b8ac90', ex + 6, ey, 6, 1); f('#b8ac90', ex + 1, ey + 1, 1, 1); f('#b8ac90', ex + 10, ey + 1, 1, 1); f('#b8ac90', ex + 2, ey + 2, 1, 1); f('#b8ac90', ex + 9, ey + 2, 1, 1); f('#b8302a', ex + 5, ey + 2, 3, 3); f('#e86050', ex + 5, ey + 2, 1, 1); }
  x.restore();
  /* the fine finish (pixel_bosses.js A.fineSmooth): what is still painted in whole room pixels (the keepsakes' little
     shapes, the boots, the letters) steps along the fine grid instead of in room-pixel stairs */
  if (fine && A.fineSmooth) { const id = x.getImageData(0, 0, c.width, c.height), u32 = new Uint32Array(id.data.buffer), sm = A.fineSmooth(u32, c.width, c.height, K); u32.set(sm); x.putImageData(id, 0, 0); }
  const u = c.toDataURL(); if (fine) { if (A.setLogical) A.setLogical(u, RW, RH); if (A.fineNote) A.fineNote({ what: 'hearth-room', key: (o.noHero ? 'room:' : 'home:') + town, k: K, w: c.width, h: c.height, ms: +(performance.now() - t0).toFixed(1) }, c); }
  return u;
};

/* ---------- the living parts: fire, firelight, embers, candle, sleeping breaths ---------- */
/* home: the Home card's own room, where the things to poke live (js/pokes.js sets Q.hearthPokeFx: how stoked the fire
   is, the mantel candle's level, and what it draws under and over the light); the opening's lodging passes none */
const lights = (x, t, dark, moving, home = false) => { const K = Math.max(1, Math.round(x.canvas.width / RW)), q = 1 / K, sn = v => Math.round(v * K) / K; /* the layer is at the room's detail (one art pixel per design px) */
  x.setTransform(K, 0, 0, K, 0, 0); x.clearRect(0, 0, RW, RH); x.save(); x.translate(0, OY); const fl = moving ? .5 + .5 * Math.sin(t * 9) * Math.sin(t * 5.3 + 1) : .6;
  const fx = home ? Q.hearthPokeFx : null, boost = fx ? fx.fire() : 0, lamp = fx ? fx.lamp() : 1;
  if (fx) fx.under(x, t, dark, moving);
  const glow = (cx, cy, rx, ry, a) => { for (let k = 6; k >= 1; k--) { x.fillStyle = `rgba(255,170,80,${(a / k * .5).toFixed(3)})`; const w = rx * k / 6, h = ry * k / 6; x.beginPath(); x.ellipse(cx, cy, w, h, 0, 0, 6.283); x.fill(); } };
  /* flames: three tongues and a bed of coals, a frame every ~70 ms so they flicker like pixel flame; a stoked fire
     burns taller */
  const fr = moving ? Math.floor(t * 14) : 0, base = FIRE.y + FIRE.h - 10;
  for (let i = 0; i < 7; i++) { const cx = FIRE.x + 12 + i * 5.5, h = Math.round((8 + ((fr * 7 + i * 13) % 9) + (i === 3 ? 6 : 0)) * (1 + .75 * boost)); 
    if (K > 1) { for (let J = 0; J < h * K; J++) { const j = J / K, w = Math.max(q, sn(3.2 - j * 2.9 / h)); x.fillStyle = j < h * .3 ? '#ffe08a' : j < h * .38 ? '#ffc060' : j < h * .66 ? '#ff9a3a' : j < h * .74 ? '#f0702e' : '#d8482a'; x.fillRect(sn(cx - w / 2 + Math.sin(j * .6 + fr + i) * .8), base + 1 - q - j, w, q);
        if (j < h * .3 && w > 3 * q) { x.fillStyle = '#fff6d0'; x.fillRect(sn(cx - w / 2 + Math.sin(j * .6 + fr + i) * .8) + q, base + 1 - q - j, q, q); } } continue; } /* a white-hot core on the fine grid */
    for (let j = 0; j < h; j++) { const w = Math.max(1, Math.round(3 - j * 2.6 / h)); x.fillStyle = j < h * .35 ? '#ffe08a' : j < h * .7 ? '#ff9a3a' : '#d8482a'; x.fillRect(Math.round(cx - w / 2 + Math.sin(j * .6 + fr + i) * .8), base - j, w, 1); } }
  x.fillStyle = '#ffb04a'; for (let i = 0; i < 10; i++) x.fillRect(FIRE.x + 10 + ((i * 7 + fr) % 36), base + 2 + (i % 2), 2, 1);
  if (K > 1) { x.fillStyle = '#fff0b0'; for (let i = 0; i < 14; i++) x.fillRect(FIRE.x + 10 + ((i * 11 + fr * 3) % 36) + q, base + 2 + (i % 2) + (i % 3) * q, q * (1 + (i % 2)), q); } /* the coals' glowing cracks */
  if (moving) for (let i = 0; i < 4; i++) { const k = ((t * .35 + i * .27) % 1); x.fillStyle = `rgba(255,${180 - k * 80 | 0},80,${(1 - k).toFixed(2)})`; x.fillRect(sn(FIRE.x + 24 + Math.sin(t * 2 + i) * 6), sn(base - 12 - k * 40), K > 1 ? 2 * q : 1, K > 1 ? 2 * q : 1); }
  /* a big beast lying in front of the hearth hides the flames behind it (the light layer is over the beasts' layer) */
  const R1 = home && st.petRect; if (R1 && pl.cv && R1.y < FIRE.y + FIRE.h && R1.x < FIRE.x + FIRE.w && R1.x + R1.w > FIRE.x) { x.save(); x.globalCompositeOperation = 'destination-out'; x.imageSmoothingEnabled = false; x.drawImage(pl.cv, 0, -OY, RW, RH); x.restore(); }
  /* the hero in front of the fire stays in front of it (owner, 29 Nov 2026: "Player walks behind the fire"): when the
     hero's layer drops under the beasts' layer (a companion on the rug nearer the viewer, js/hearth_walk.js) it is also
     under this one, so their figure is cut out of the flames as a beast's is */
  const hh = home && st.place && document.querySelector('.home-scene .hearth img.hearth-hero[data-behind="1"]');
  if (hh && hh.complete && hh.naturalWidth) { const P0 = st.place, k = P0.k, W = parseFloat(hh.style.width) / k, Hh = parseFloat(hh.style.height) / k, rx = (parseFloat(hh.style.left) - P0.left) / k, ry = (parseFloat(hh.style.top) - P0.top) / k - OY;
    if (rx < FIRE.x + FIRE.w && rx + W > FIRE.x && ry < FIRE.y + FIRE.h) { x.save(); x.globalCompositeOperation = 'destination-out'; x.imageSmoothingEnabled = false;
      if (/-1/.test(hh.style.transform)) { x.translate(rx + W, ry); x.scale(-1, 1); x.drawImage(hh, 0, 0, W, Hh); } else x.drawImage(hh, rx, ry, W, Hh); x.restore(); } }
  glow(100, 176, 150, 50, .16 + .1 * dark + .05 * fl + .12 * boost); glow(100, 150, 90, 70, .08 + .08 * dark + .08 * boost);
  /* candles on the mantel and the desk */
  /* the mantel candle can be turned up or down (js/pokes.js): its pool and its flame follow */
  for (const [cx, cy, k] of [[61, 84, lamp], [SPOTS.desk.x + 11, SPOTS.desk.y - 11, 1]]) { glow(cx + 1, cy + 1, 16 * Math.sqrt(k), 12 * Math.sqrt(k), (.1 + .1 * dark) * k); const fh = k > 1.3 ? 5 : k < .7 ? 2 : 3;
    const lift = moving && Math.sin(t * 11 + cx) > .6 ? 1 : 0;
    if (K > 1) { /* a teardrop flame on the fine grid: a blue foot, a white heart, a gold tip */ const top = cy + 3 - fh - lift, H = fh + lift;
      for (let J = 0; J < H * K; J++) { const j = J / K, u = j / H, w = Math.max(q, sn(2.2 * Math.sin(Math.PI * Math.min(1, (u * .85 + .1))) * (u < .7 ? 1 : 1.2 - u * .6))); x.fillStyle = u > .86 ? '#6a8ad8' : u > .4 && k > 1.3 ? '#fff8e0' : u > .3 ? '#ffe9a8' : '#ffd060'; x.fillRect(sn(cx + 1 - w / 2), top + j, w, q); } }
    else { x.fillStyle = '#ffe08a'; x.fillRect(cx, cy + 3 - fh - lift, 2, fh); if (k > 1.3) { x.fillStyle = '#fff8e0'; x.fillRect(cx, cy + 3 - fh + 1, 1, 2); } } }
  /* the companion breathing in its sleep, and a slow z now and then */
  if (moving) { const z = (t * .4) % 1; if (z < .7) { x.fillStyle = `rgba(250,246,236,${(.9 - z).toFixed(2)})`; const R0 = home && st.petRect, zx = (R0 ? R0.x + R0.w - 4 : PET.x + 28) + z * 10, zy = (R0 ? R0.y - 2 : PET.y - 22) - z * 18; x.fillRect(zx, zy, 4, 1); x.fillRect(zx + 2, zy + 1, 1, 1); x.fillRect(zx + 1, zy + 2, 1, 1); x.fillRect(zx, zy + 3, 4, 1); } }
  /* the lantern's warm pool on the rafters */
  glow(250.5, 40 - OY, 26, 18, .1 + .14 * dark);
  if (fx) fx.over(x, t, dark, moving);
  x.restore(); };

/* the opening (js/intro.js) borrows the room for the hero's lodgings far down the road: drawn without the hero (who
   stands in it as a living figure), its window onto another town, and the fire's own living light on the same clock */
Q.hearthPlaceNow = () => st.place || null;
Q.HEARTH_ROOM = { w: RW, h: RH, oy: OY, hero: HERO, heroK: HERO_K, fire: FIRE, pet: PET, window: SPOTS.window, spots: SPOTS, rows: ROWS, letter: LETTER, rug: RUG };
Q.hearthRoomUrl = (town, hour = 9, weather = 'clear', k = 1) => { const L = Q.townLight ? Q.townLight(hour) : { dark: 0, warm: 0 }, tint = Q.townTint ? Q.townTint(hour) : [255, 255, 255];
  return room(town, { dark: L.dark, warm: L.warm, tint }, weather, Q.season(), null, [], 0, { noHero: true, k }); };
Q.hearthLightsDraw = lights;

/* ---------- the Home card ---------- */
const st = { key: '', url: '', busy: false, raf: 0, last: 0, t: 0 };
const lightNow = () => { const town = S().town, h = Q.townHour ? Q.townHour() : 13, L = Q.townLight ? Q.townLight(h) : { dark: 0, warm: 0 };
  const night = [46, 58, 120], sun = [255, 168, 104], tint = [255, 255, 255].map((v, i) => Math.round(v + (sun[i] - v) * L.warm * .62)).map((v, i) => Math.round(v + (night[i] - v) * L.dark * .45 * (1 - L.warm * .45)));
  return { town, dark: L.dark, warm: L.warm, tint, weather: Q.townWeather ? Q.townWeather(town) : 'clear', quarter: Math.floor(h * 4) }; };
const noteTip = keep => { const done = keep.filter(e => e.row === 'slips' && !e.more).map(e => e.name); return "Today's goal · open Quests" + (done.length ? ' · done before: ' + done.join(', ') : ''); };
const goalNote = () => { const g = Q.homeGoalNow; return g ? `<b>${esc(g.name)}</b><span>${esc(g.label)} ${g.have} / ${g.need}</span>` : '<b>Your next step</b><span>See Quests</span>'; };
/* the keepsakes and the letters have their own hotspots, placed like the furniture's (st.extra holds this render's) */
const keepSpot = e => e.noSpot ? '' : `<button class="hearth-spot hearth-keep" data-spot="${esc(e.key)}" data-row="${e.row}" data-do="${e.act[0]}" data-a="${esc(e.act[1])}" aria-label="${esc(e.label)}" data-tip="text:${esc(e.label)}">${e.more ? `<b class="hearth-more">+${e.more}</b>` : ''}</button>`;
const letterSpot = () => { const n = Q.lettersWaiting ? Q.lettersWaiting().length : 0; if (!n) return ''; const L = Q.lettersWaiting()[0], f = D.FOLK.find(x => x.id === L.from);
  const tip = n > 1 ? `${n} letters on your desk · the first is from ${f ? f.n : 'a friend'}` : `A letter from ${f ? f.n : 'a friend'} · open it`;
  return `<button class="hearth-spot hearth-letter" data-spot="letter" data-do="letteropen" data-a="${esc(L.id)}" aria-label="${esc(tip)}" data-tip="text:${esc(tip)}"></button>`; };
/* the things to poke (js/pokes.js: the fire, the clock, the mantel candle, a pat for the sleeper on the rug) have their own
   hotspots beside the ways in; with a companion on the rug its body keeps the way to its pen and its head takes the pat */
const pokeSpot = e => `<button class="hearth-spot lw-poke" data-spot="${esc(e.key)}" data-poke="${e.poke}" data-do="poke" data-a="${e.poke}" aria-label="${esc(e.label)}" data-tip="text:${esc(e.label)}"></button>`;
UI.hearth = () => { const keep = Q.hearthKeep(), pokes = Q.hearthPokeSpots ? Q.hearthPokeSpots() : []; st.extra = { letter: LETTER }; for (const e of keep) st.extra[e.key] = e;
  for (const e of pokes) st.extra[e.key] = e; if (pokes.some(e => e.poke === 'pet') && Q.POKE && S().pets && S().pets.active) st.extra.pet = Q.POKE.HEARTH.pen;
  return `<div class="hearth" data-hearth><img class="hearth-room" alt="Your room by the fire" draggable="false"><canvas class="hearth-pet" width="${RW}" height="${RH}" aria-hidden="true"></canvas><canvas class="hearth-lights" width="${RW}" height="${RH}" aria-hidden="true"></canvas><div class="hearth-dim" aria-hidden="true"></div>
  <button class="hearth-note" data-do="go" data-a="quests" data-tip="text:${esc(noteTip(keep))}">${goalNote()}</button>
  ${Object.entries(SPOTS).filter(([k]) => k !== 'board' && (k !== 'pet' || (S().pets && S().pets.active))).map(([k, s]) => `<button class="hearth-spot" data-spot="${k}" data-do="${s.act[0]}" data-a="${s.act[1]}" aria-label="${esc(s.label)}" data-tip="text:${esc(s.label)}"></button>`).join('')}
  ${keep.map(keepSpot).join('')}${letterSpot()}${pokes.map(pokeSpot).join('')}</div>`; };
const place = () => { const box = document.querySelector('.home-scene'), H = box && box.querySelector('.hearth'); if (!H) return;
  const img = H.querySelector('.hearth-room'), bw = H.clientWidth, bh = H.clientHeight; /* the room's own box: on phones the buttons get a strip below it */ if (!bw || !bh) return;
  /* the largest whole-number scale that fills the box, stepped down until the room's height fits with at most a sliver
     cropped (owner, 29 Nov 2026: on a very wide window the room took its scale from the width and lost its top half) */
  let k = Math.max(1, Math.floor(Math.max(bw / RW, bh / RH))); while (k > 1 && RH * k > bh * 1.08) k--;
  const w = RW * k, h = RH * k, left = Math.round((bw - w) / 2), top = bh - h;
  /* with priority: the page's sprite snapper and scene rules size pictures with !important */
  for (const el of [img, H.querySelector('.hearth-pet'), H.querySelector('.hearth-lights'), H.querySelector('.hearth-dim')]) if (el) for (const [k2, v] of Object.entries({ left: left + 'px', top: top + 'px', width: w + 'px', height: h + 'px' })) el.style.setProperty(k2, v, 'important');
  H.dataset.scale = k; st.place = { left, top, k }; if (Q.hearthWalk) Q.hearthWalk.wake(); /* the hero about the room (js/hearth_walk.js) */
  /* the beasts' layer draws at page resolution (a pixel of a small beast is finer than a room pixel) */
  const cv = H.querySelector('.hearth-pet'); if (cv && cv.width !== RW * k) { cv.width = RW * k; cv.height = RH * k; if (cv === pl.cv) petPaint(null); }
  /* the light layer and the room itself at the room's detail too (one art pixel per design px) */
  const kf = A.fineK ? A.fineK(k) : 1, li = H.querySelector('.hearth-lights'); if (li && li.width !== RW * kf) { li.width = RW * kf; li.height = RH * kf; }
  if (st.roomK !== undefined && st.roomK !== kf) refresh();
  /* the companion's hotspots follow its drawing: its body keeps the way to its pen, its head (the right part) the pat */
  const pr = st.petRect = petRect(); if (pr && st.extra) { const bw = Math.max(8, Math.round(pr.w * .55)); st.extra.pet = { x: pr.x, y: pr.y, w: bw, h: pr.h }; st.extra['poke:pet'] = Object.assign({}, st.extra['poke:pet'] || {}, { x: pr.x + bw, y: pr.y, w: Math.max(6, pr.w - bw), h: pr.h }); }
  /* a big beast lying in front of the hearth hides the lower flames (lights()): the fire's target keeps the part above it */
  const fire0 = Q.POKE && Q.POKE.HEARTH.fire; if (st.extra && fire0) { const fr = Object.assign({}, st.extra['poke:fire'] || fire0, { y: fire0.y, h: fire0.h });
    /* (one that hides the whole opening leaves the fire's target on the stone over it, where its light spills out) */
    if (pr && pr.y < fr.y + fr.h && pr.x < fr.x + fr.w && pr.x + pr.w > fr.x) { if (pr.y - fr.y >= 10) fr.h = pr.y - fr.y; else { fr.y = 108; fr.h = Math.max(6, pr.y - 108); } }
    if (st.extra['poke:fire']) st.extra['poke:fire'] = fr; }
  /* a small keepsake on a phone gets the 48 px touch target, centred on it rather than hanging off its corner; a thing to
     poke shares the gap with its neighbours so no two targets overlap (DQ.POKE.fitTargets) */
  const spots = [...H.querySelectorAll('.hearth-spot')].map(b => ({ b, s: (st.extra || {})[b.dataset.spot] || SPOTS[b.dataset.spot] })).filter(e => e.s);
  /* every target shares the gap with its neighbours (polish stage 7: no two hotspots overlap at any scale) and every
     target stays inside the room's picture (tests/hearth-overlap.cjs) */
  const pxr = s => ({ x: left + s.x * k, y: top + (s.y + OY) * k, w: s.w * k, h: s.h * k });
  /* the hero walks about the room on a layer that takes no clicks (js/hearth_walk.js), so they hold no share of the
     targets (owner, 29 Nov 2026: the hero 1.5x as tall; the fire behind them still takes its poke) */
  const rects = spots.map(({ b, s }) => Object.assign({ key: b.dataset.spot, poke: true }, pxr(s)));
  const fit = Q.POKE ? Q.POKE.fitTargets(rects, 48) : Object.fromEntries(rects.map(r => { const sw = Math.max(48, r.w), sh = Math.max(48, r.h); return [r.key, { x: r.x - (sw - r.w) / 2, y: r.y - (sh - r.h) / 2, w: sw, h: sh }]; }));
  for (const { b } of spots) { const r = fit[b.dataset.spot], x0 = Math.max(left, r.x), y0 = Math.max(top, r.y), x1 = Math.min(left + w, r.x + r.w), y1 = Math.min(top + h, r.y + r.h);
    Object.assign(b.style, { left: x0 + 'px', top: y0 + 'px', width: Math.max(0, x1 - x0) + 'px', height: Math.max(0, y1 - y0) + 'px' }); }
  const n = H.querySelector('.hearth-note'), N = SPOTS.board; Object.assign(n.style, { left: left + (N.x + 2) * k + 'px', top: top + (N.y + OY + 3) * k + 'px', width: Math.max(150, (N.w - 2) * k) + 'px' }); };
const refresh = async (force) => { const H = st.H && st.H.isConnected ? st.H : document.querySelector('.home-scene .hearth'); if (!H) return; const L = lightNow(), season = Q.season(), pet = S().pets && S().pets.active;
  const keep = Q.hearthKeep(), letters = Q.lettersWaiting ? Q.lettersWaiting().length : 0;
  const kf = A.fineK ? A.fineK(st.place ? st.place.k : 1) : 1;
  const key = [kf, L.town, L.quarter, L.weather, season, pet, JSON.stringify(S().look || {}), S().equip && S().equip.weapon, keep.map(e => e.key + (e.more || '') + (e.row === 'tools' && e.id ? '=' + e.id : '')).join(','), letters].join('|');
  const dim = H.querySelector('.hearth-dim'); dim.style.backgroundColor = `rgb(${[255, 255, 255].map((v, i) => Math.round(v + ([150, 112, 84][i] - v) * L.dark * .55)).join(',')})`;
  /* the hero has a layer of their own (js/hearth_walk.js), walking about the room or, under Reduce effects, standing by
     the fire: the room is drawn without them */
  const walking = !!(Q.hearthWalk && Q.hearthWalk.active());
  if (key + walking !== st.key || force) { if (st.busy) { st.again = true; return; } st.busy = true; try { st.url = await room(L.town, L, L.weather, season, pet, keep, letters, { noPet: true, noHero: true, k: kf }); st.key = key + walking; st.roomK = kf; } finally { st.busy = false; } if (st.again) { st.again = false; return refresh(); } }
  const img = H.querySelector('.hearth-room'); if (img.isConnected && img.getAttribute('src') !== st.url) img.src = st.url; st.dark = L.dark;
  /* the sleeper on the rug, on its own layer */
  const cv = H.querySelector('.hearth-pet'), beds = keep.filter(e => e.row === 'bed' && !e.more), bedKey = beds.map(e => e.key).join(',');
  if (cv && (cv !== pl.cv || pet !== pl.id || bedKey !== pl.bedKey)) { const id = pet || null; pl.cv = cv; pl.id = id; pl.bedKey = bedKey;
    const [im, ...ims] = await Promise.all([id ? load(petArt(id)) : null, ...beds.map(e => load(petArt(e.id)))]);
    if (pl.id === id && pl.bedKey === bedKey) { pl.im = im; pl.fineIm = null; pl.fineKey = ''; pl.beds = beds.map((e, i) => ({ e, im: ims[i] })); petPaint(null); place(); fineImage(); } } };
/* the companion (or the house cat) on the rug, on a layer of its own under the room's light, so a pat can lift or curl it
   (js/pokes.js). frame: null (asleep as usual), an image (one of the companion's own frames, js/personality.js) or, for
   the cat, 'up' or 'curl' */
const pl = { cv: null, id: undefined, im: null, beds: [], bedKey: '' };
/* a beast's drawing at its real size beside the hero (the hero is HERO_K x the room's scale k): { s, b, r } where b is
   its drawn box; maxH/maxW (room px) keep it inside the rug's corner of the room or its basket */
const boxOfIm = im => { if (!im) return null; const u = im.getAttribute && im.getAttribute('src'), b = u && A.boxOf && A.boxOf(u); if (b) return b; if (im._box !== undefined) return im._box;
  if (Q.spriteBox && im.getAttribute && im.complete) { const r = Q.spriteBox(im); if (r) return (im._box = r); } /* js/real_scale.js: in logical pixels for fine drawings */
  const c = document.createElement('canvas'); c.width = im.naturalWidth || 32; c.height = im.naturalHeight || 32; c.getContext('2d').drawImage(im, 0, 0); return (im._box = A.boxOfCanvas ? A.boxOfCanvas(c) : null); };
const fitBeast = (id, im, k, maxH, maxW) => { const b = boxOfIm(im); if (!b || !Q.realScale) return null;
  const r = Q.realScale({ kind: 'beast', id, drawn: b.h, drawnW: b.w, heroK: HERO_K * k, maxPx: maxH * k, maxW: maxW * k }); return { s: r.s, b, r }; };
/* where the companion lies on the rug, in room px (for its hotspots); null for the cat */
const petRect = () => { if (!pl.id || !pl.im || !st.place) return null; const k = st.place.k, f = fitBeast(pl.id, pl.im, k, RUG.maxH, RUG.maxW); if (!f) return null;
  const w = f.b.w * f.s / k, h = f.b.h * f.s / k; return { x: Math.round(RUG.cx - w / 2), y: Math.round(RUG.ground - h), w: Math.max(6, Math.round(w)), h: Math.max(6, Math.round(h)) }; };
/* a drawing at scale s (page px) with the middle of its feet at room point (cx, ground) */
const drawAt = (x, im, b, s, k, cx, ground, id) => { x.imageSmoothingEnabled = false; const n = A.natOf ? A.natOf(im) : [im.naturalWidth, im.naturalHeight];
  /* one pixel size (owner, 5 Dec 2026): the beast at s x is its drawing painted at s times the detail (pixel_views.js
     A.creatureFineCanvas), one art pixel per page px; the same logical size, so the same box and ground */
  const fc = id && s > 1 && A.creatureFineCanvas ? A.creatureFineCanvas(Q.petArtKey ? Q.petArtKey(id) : id, s, n) : null;
  x.drawImage(fc || im, Math.round(cx * k - (b.x0 + b.w / 2) * s), Math.round((ground + OY) * k - (b.y1 + 1) * s), (n[0] || 32) * s, (n[1] || 32) * s); }; /* the logical size: a fine drawing lands on the same box */
const petPaint = frame => { const cv = pl.cv; if (!cv || !cv.isConnected) return false; const k = Math.max(1, Math.round(cv.width / RW)), x = cv.getContext('2d'); x.clearRect(0, 0, cv.width, cv.height);
  /* the beasts in their baskets, then each basket's front rim over its sleeper */
  for (const { e, im } of pl.beds || []) { const base = e.y + 26, f = im && fitBeast(e.id, im, k, 24, 28); if (f) drawAt(x, im, f.b, f.s, k, e.x + 15, base - 2, e.id);
    x.save(); x.scale(k, k); x.translate(0, OY); bedRim(fineP(x, A.fineK ? A.fineK(k) : 1), e.x, base); x.restore(); }
  const im = pl.id && pl.im ? (frame && typeof frame === 'object' ? frame : pl.im) : null;
  if (im) { const f = fitBeast(pl.id, pl.im, k, RUG.maxH, RUG.maxW); if (f) drawAt(x, im, f.b, f.s, k, RUG.cx, RUG.ground, im === pl.im ? pl.id : null); }
  else { x.save(); x.scale(k, k); x.translate(0, OY); catArt(x, typeof frame === 'string' ? frame : 'base'); x.restore(); } /* the house cat (or a companion with no drawing yet, as before) */
  return true; };
/* the companion's scale on the rug, for tests/real-scale.cjs */
Q.hearthBeastScale = () => { const k = st.place ? st.place.k : 1, f = pl.id && pl.im ? fitBeast(pl.id, pl.im, k, RUG.maxH, RUG.maxW) : null; return f ? { s: f.s, heroK: HERO_K * k, want: f.r.want, capped: f.r.capped, h: f.b.h * f.s } : null; };
/* the companion's drawing at the detail it lies on the rug at (A.creatureFineCanvas: s page px per logical px, one art
   pixel per design px), as a picture of its own: the pat's frames (js/personality.js framesOf) are cut from it, so an
   ear flick or a curl is drawn at the same detail as the sleeper, not the 1x drawing enlarged */
const fineImage = () => { if (!pl.id || !pl.im || !st.place || !A.creatureFineCanvas) return pl.im; const k = st.place.k, f = fitBeast(pl.id, pl.im, k, RUG.maxH, RUG.maxW); if (!f || f.s < 2) return pl.im;
  const key = pl.id + '@' + f.s; if (pl.fineKey === key && pl.fineIm) return pl.fineIm.complete ? pl.fineIm : pl.im;
  const n = A.natOf ? A.natOf(pl.im) : [pl.im.naturalWidth, pl.im.naturalHeight], fc = A.creatureFineCanvas(Q.petArtKey ? Q.petArtKey(pl.id) : pl.id, f.s, n); if (!fc) return pl.im;
  const u = fc.toDataURL(); if (A.setLogical) A.setLogical(u, n[0], n[1]); const im = new Image(); im.src = u; pl.fineKey = key; pl.fineIm = im; return im.complete ? im : pl.im; };
Q.hearthPet = { paint: petPaint, layer: () => (pl.cv && pl.cv.isConnected ? pl.cv : null), id: () => pl.id || null, image: fineImage, url: () => (pl.id ? petArt(pl.id) : null), scale: () => (st.place ? st.place.k : 1), rect: petRect,
  /* what stands on the beasts' layer and where its feet are (room px), so the walking hero can pass behind it */
  depths: () => [...(pl.beds || []).map(({ e }) => ({ x0: e.x, x1: e.x + ROWS.bed.w, ground: e.y + 26 })), ...((r => r ? [{ x0: r.x, x1: r.x + r.w, ground: RUG.ground }] : [])(petRect()))] };
/* one subscriber on the shared clock (DQ.frame, js/util.js): elapsed time at native refresh, paused while hidden */
const tick = (dt, now) => { const H = st.H && st.H.isConnected ? st.H : (st.H = document.querySelector('.home-scene .hearth')); if (!H) { st.on = false; return false; } const moving = !still(); if (moving) st.t += dt;
  if (st.cxH !== H) { st.cxH = H; st.cx = H.querySelector('.hearth-lights').getContext('2d'); } lights(st.cx, st.t, st.dark || 0, moving, true);
  const n = now || performance.now(); if (Math.floor(n / 30000) !== st.minute) { st.minute = Math.floor(n / 30000); refresh(); } };
const start = () => { st.H = document.querySelector('.home-scene .hearth'); place(); refresh(); if (!st.on) { st.on = true; if (Q.frame) Q.frame.add(tick); else { const loop = n => { if (tick(1 / 60, n) !== false) requestAnimationFrame(loop); }; requestAnimationFrame(loop); } } };
Q.hearthRoomKey = () => st.key || ''; /* what the room on screen was drawn with (cheap: remember.js reads it each frame) */
Q.hearthLive = () => { const H = document.querySelector('.home-scene .hearth'); return H ? { scale: +H.dataset.scale, spots: [...H.querySelectorAll('.hearth-spot')].map(b => b.dataset.spot), key: st.key, note: H.querySelector('.hearth-note').innerText, src: !!H.querySelector('.hearth-room').getAttribute('src'), t: st.t } : null; };

UI.DO.homeview = v => { if (!['hearth', 'town'].includes(v)) return; S().settings.homeView = v; Q.save && Q.save(); UI.render(true); };
/* Home's scene card: the hearth or the town, with a way to the other */
const swap = () => { const box = document.querySelector('#view .home-scene'); if (!box || box.dataset.hearthDone === Q.homeView()) return;
  box.dataset.hearthDone = Q.homeView();
  if (Q.homeView() === 'hearth') { box.querySelector('img.scene')?.remove(); box.querySelectorAll('canvas.town-walkers,canvas.town-life,.town-tint,.town-glow').forEach(e => e.remove()); box.insertAdjacentHTML('afterbegin', UI.hearth()); box.classList.add('is-hearth'); box.style.removeProperty('background-color');
    box.insertAdjacentHTML('beforeend', `<button class="btn home-viewswap" data-do="homeview" data-a="town">${ico('map')}Step outside</button>`); }
  else box.insertAdjacentHTML('beforeend', `<button class="btn home-viewswap" data-do="homeview" data-a="hearth">${ico('house')}Go inside</button>`); };
const render0 = UI.render;
UI.render = (...a) => { const r = render0(...a); try { if (UI.view === 'overview') { swap(); if (document.querySelector('#view .hearth')) start(); } } catch (e) { console.error('hearth', e); } return r; };
let fitRaf = 0; addEventListener('resize', () => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(place); });
})();
