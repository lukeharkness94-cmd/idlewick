/* Idlewick: the hearth (owner, 27 Nov 2026: "cosy, logical and like a warm dashboard we can feel at home in"; the Home
   view of your own room). Home opens inside: your hero by the fire, your companion asleep on the rug, a notice board
   with today's goal pinned to it, a desk, a bookshelf, a chest, the map on the wall and a window onto the town as it is
   right now (the hour's light and weather from js/town_life.js). Every object is a way into its page: the note opens
   Quests, the chest your backpack, the bookshelf the Guide, the map the World, the window (and the Step outside
   button) Town projects, the companion its pen. Home is only the room (owner, 13 Dec 2026: "Step outside = Town
   projects"); the town scene with its walking townsfolk lives on the Village.
   The room, the fire's frames and the keepsakes are painted by hand in js/hand_rooms_1.js (A.ROOMS.hearth), two art
   pixels to a room pixel, and shown at a whole-number scale, cropped by the card; this file knows where things stand
   and what is in the room. The fire, the firelight and the candle move with elapsed time at native refresh; under
   Reduce effects and prefers-reduced-motion they hold still and the room keeps its light. tests/hearth.cjs.
   The room fills up as you play (owner, 27 Nov 2026): boss trophies over the fire, named weapons on a rack, museum
   pieces on a shelf, a basket per beast and letters on the desk (js/hearth_letters.js), each with its own hotspot.
   tests/hearth-life.cjs.
   28 Nov 2026: its window looks onto the top-down town.
   28 Nov 2026 (real sizes; owner: "consider scaling with the animals and also character in the home room - presume the
   main character is around 6 ft tall"): the hero stands at three times the room's scale (HERO_K; owner, 29 Nov 2026: "at least 1.5x as tall"), so the six-foot hero
   stands over the desk and the chest and the fire's opening comes to their chin (1 room px is about 3 cm); the
   companion on the rug and the beasts in their baskets are drawn on their own layer at page resolution, each at its
   real size beside the hero (DQ.realScale, js/real_size.js): a brownie or a sprite at the hero's shin, a chimera
   dog-sized, a golem to the waist, a griffin as tall as the hero. A basket holds what fits in it. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, A = Q.pixelArt, S = () => Q.S, esc = Q.esc;
if (!A || !A.townPainter) return;
const RW = 540, RH = 280, OY = 40; /* 540 wide (owner, 18 Dec 2026: the room spans Home's full width): the kitchen corner, the coat pegs and the bed nook right of the desk */ /* the room is drawn 240 tall, OY below a strip of upper wall and a hanging lantern */
/* automated browsers see the room held still, as under calm, unless a test asks for the living hearth
   (localStorage['idlewick.hearth'] = '1'): the suite measures Home without the fire and the hero moving */
const automated = () => { try { return !!navigator.webdriver && localStorage.getItem('idlewick.hearth') !== '1'; } catch (e) { return !!navigator.webdriver; } };
Q.hearthStill = () => document.documentElement.classList.contains('calm') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || automated();
const still = Q.hearthStill;
Q.season = (d = new Date()) => (Q.seasonOverride || ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][d.getMonth()]);

/* where things stand in the room (room pixels); hotspots and the note use the same numbers */
const SPOTS = {
  window: { x: 206, y: 46, w: 96, h: 72, label: 'Step outside', act: ['hub', 'town'] },
  board: { x: 152, y: 52, w: 46, h: 62, label: 'Notice board', act: ['go', 'noticeboard'] },
  shelf: { x: 6, y: 62, w: 40, h: 114, label: 'Bookshelf: Field guide', act: ['go', 'bestiary'] },
  map: { x: 6, y: 20, w: 40, h: 36, label: 'Map', act: ['go', 'map'] },
  chest: { x: 162, y: 182, w: 38, h: 26, label: 'Chest: your backpack', act: ['go', 'character'] },
  desk: { x: 208, y: 146, w: 92, h: 40, label: 'Desk: Activity', act: ['go', 'activity'] },
  pet: { x: 92, y: 196, w: 40, h: 26, label: 'Your companion: Beastmastery', act: ['go', 'beastmastery'] },
  kitchen: { x: 326, y: 104, w: 88, h: 72, label: 'Kitchen: Cooking', act: ['go', 'cooking'] }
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
const petArt = id => { const p = D.PET[id]; if (!p || !A.creatureUrl) return null; const full = Q.petArtKey && Q.petArtKey(id); if (full && full.startsWith('evolved:')) return A.creatureUrl(full); const k = String(A.hasCreature && A.hasCreature(p.id) ? p.id : p.mon || p.id).replace(/^wild_/, ''); return A.hasCreature && !A.hasCreature(k) ? null : A.creatureUrl(k); };

/* ---------- the paintings (js/hand_rooms_1.js) ----------
   Each is a sheet with two art pixels to a room pixel. It is enlarged once for the scale k the room is shown at, by the
   kit's one corner rule, and laid at a room point. Without that file the room is bare: its hotspots still work. */
const RM = () => (A.ROOMS && A.ROOMS.hearth && A.ROOMS.hearth.back ? A.ROOMS.hearth : null);
const sheets = new WeakMap(); /* the last scale only: a window seldom has two */
const lay = (x, k, g, X, Y) => { if (!g) return; let e = sheets.get(g); if (!e || e.k !== k) sheets.set(g, e = { k, c: A.ROOMS.canvas(g, Math.round(g.w * k / 2), Math.round(g.h * k / 2)) });
  x.imageSmoothingEnabled = false; x.drawImage(e.c, X, Y, g.w / 2, g.h / 2); };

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
Q.hearthKeep = () => { const st = S(), out = [];
  /* a trophy or keepsake hanging in a town house is not here as well (js/house_use.js) */
  const put = (row, list) => { list = Q.hearthAway ? list.filter(e => !Q.hearthAway(e.key)) : list; const R = ROWS[row], n = R.slots.length, over = list.length > n;
    list.slice(0, over ? n - 1 : n).forEach((e, i) => out.push(Object.assign({ row, x: R.slots[i][0], y: R.slots[i][1], w: R.w, h: R.h }, e)));
    if (over) { const rest = list.slice(n - 1), [x, y] = R.slots[n - 1]; out.push({ row, key: row + ':more', more: rest.length, x, y, w: R.w, h: R.h, label: `${rest.length} more: ${rest.map(e => e.name).join(', ')}`, act: rest[0].act }); } };
  /* trophies: the main bosses, in the order of the road */
  put('trophy', D.TOWNS.filter(t => st.towns[t.id] && st.towns[t.id].boss && D.MON[t.boss]).map(t => { const m = D.MON[t.boss], nm = (m.boss && m.boss.short) || m.name, at = (st.trophies || {})[m.id];
    return { key: 'trophy:' + m.id, id: m.id, name: nm, label: `${possess(nm)} ${TROPHY[m.id] || 'trophy'}, beaten${at ? ' ' + dayOf(at) : ''}`, act: ['hearthgo', 'museum:trophies'] }; })); /* one home for boss wins: the Museum's Trophy Hall (owner, 29 Nov 2026) */
  /* the named weapons you own, wherever they are kept */
  put('rack', (D.RARE_WEAPONS || []).filter(id => D.ITEMS[id] && ownedAnywhere(id)).map(id => ({ key: 'rack:' + id, id, name: D.ITEMS[id].name, label: `${D.ITEMS[id].name}: ${Object.values(st.equip || {}).includes(id) ? 'in your hand' : (Q.have && Q.have(id)) ? 'in your pack' : 'in the bank'}`, act: ['hearthgo', 'gear:' + id] })));
  /* museum pieces: a medal for each finished wing, then the relics and curiosities you have found */
  const mu = st.museum || {}, got = mu.got || {};
  if (Q.shelfNow) for (const e of Q.shelfNow()) out.push(Object.assign({ row: 'shelf', x: ROWS.shelf.slots[e.slot][0], y: ROWS.shelf.slots[e.slot][1], w: ROWS.shelf.w, h: ROWS.shelf.h }, e)); /* the four things you put there (js/on_show.js); without it the shelf fills itself */
  else put('shelf', [].concat((D.WINGS || []).filter(w => (mu.wings || {})[w.id]).map(w => ({ key: 'wing:' + w.id, id: w.id, medal: true, name: w.name, label: `${w.name} complete. ${w.gives}`, act: ['hearthgo', 'museum:'] })),
    Object.values(D.ITEMS).filter(it => it.type === 'relic' && got['r:' + it.id]).map(it => ({ key: 'relic:' + it.id, id: it.id, name: it.name, label: `${it.name}, in the museum since ${dayOf(got['r:' + it.id])}`, act: ['hearthgo', 'museum:r:' + it.id] })),
    (D.CURIOS || []).filter(c => got['x:' + c.id]).map(c => ({ key: 'curio:' + c.id, id: c.id, curio: true, name: c.name, label: `${c.name}: ${c.text}`, act: ['hearthgo', 'museum:x:' + c.id] })),
    /* what quests leave in the house (js/quest_story.js): the last bloom, the Questmaster's cup */
    (Q.questFittings ? Q.questFittings() : []).map(c => ({ key: 'fitting:' + c.id, id: c.id, curio: true, name: c.name, label: `${c.name}: ${c.text}`, act: ['hearthgo', 'quests:'] })),
    /* what champions leave you (js/champions.js): their keepsakes, drawn from their own 16 x 16 pictures */
    Q.champKeeps ? Q.champKeeps() : []));
  /* a basket for each beast you keep; the companion with you is on the rug. The rug holds one, so a second companion
     (Beastmastery 75) has the first basket, by the rug, never in the "+N" (13 Dec 2026) */
  const pets = st.pets || {}, two = Q.secondPet ? Q.secondPet() : null;
  put('bed', Object.keys(pets.owned || {}).filter(id => D.PET[id] && id !== pets.active).sort((a, b) => (b === two) - (a === two)).map(id => ({ key: 'bed:' + id, id, name: D.PET[id].name, label: `${D.PET[id].name} the ${String(D.PET[id].kind || 'beast').toLowerCase()}, ${id === two ? 'your second companion, by the rug' : 'asleep in its basket'}`, act: ['hearthgo', 'beast:' + id] })));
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
const drawKeep = async (x, K, list) => { const H = RM(); if (!H) return; const at = (g, X, Y) => lay(x, K, g, X, Y), set = s => at(s.g(), s.x, s.y);
  /* the rack and the shelf under the rafters, there whenever they hold something */
  if (list.some(e => e.row === 'rack')) set(H.rack); if (list.some(e => e.row === 'shelf')) set(H.shelf);
  for (const e of list) {
    if (e.row === 'trophy') { at(H.plaque(ROWS.trophy.slots.findIndex(([X, Y]) => X === e.x && Y === e.y)), e.x, e.y); if (e.more) { at(H.tag(16, 12), e.x + 6, e.y + 6); continue; }
      /* the boss's head at the room's own detail */
      const im = await load(K > 1 && A.creatureFineUrl ? A.creatureFineUrl(e.id, 'front', K, false) : A.creatureUrl ? A.creatureUrl(e.id) : null), h = im && head(im);
      if (h) x.drawImage(h.c, h.sx, h.sy, 16 * h.kk, 13 * h.kk, e.x + 2, e.y + 3, 16, 13); }
    else if (e.row === 'rack' || (e.row === 'shelf' && !e.medal && !e.curio && !e.exhibit)) { if (e.more) { at(H.tag(16, 12), e.x + 4, e.y + 7); continue; }
      const im = await load(itemArt(e.id, K)); if (im) x.drawImage(im, e.x, e.y, 16, 16); }
    else if (e.medal) at(H.medal(Math.max(0, (D.WINGS || []).findIndex(w => w.id === e.id))), e.x, e.y);
    else if (e.curio) at(H.curio(e.id), e.x, e.y);
    else if (e.exhibit) { const im = Q.showUrl && await load(Q.showUrl({ kind: 'exhibit', key: e.key, id: e.id }, K)); if (im) x.drawImage(im, e.x, e.y, 16, 16); }
    /* a basket's back and its blanket; the sleeper and the woven front are on the beasts' layer (petPaint), but the
       "+N" basket has nobody in it */
    else if (e.row === 'bed') { const base = e.y + 26, n = bedOf(e); at(H.basketBack(n), e.x - 1, base - 13); if (e.more) at(H.basketFront(n), e.x - 1, base - 9); } }
  /* what the world remembers (polish stage 7, js/remember.js): the tool rack, the finished guide pages, the done goals'
     slips on the board and the boots */
  if (Q.hearthKeepDraw) await Q.hearthKeepDraw(x, { K, at }, list, load); };
const bedOf = e => Math.max(0, ROWS.bed.slots.findIndex(([X]) => X === e.x));
/* the house cat asleep on the rug. base: curled, one ear up; 'up': it lifts its head and opens its eyes (a pat);
   'curl': its nose under its tail, settling back to sleep */
const catArt = (x, k, frame = 'base') => { const H = RM(); if (H) lay(x, k, H.cat(frame), H.CAT.x, H.CAT.y); };

/* ---------- the room itself (redrawn when the quarter hour, weather, season or companion changes) ---------- */
const load = src => new Promise(r => { if (!src) return r(null); const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; });
const room = async (town, light, weather, season, petId, keep = [], letters = 0, o = {}) => {
  const t0 = performance.now(), K = A.fineK ? A.fineK(o.k || 1) : 1, c = K > 1 ? A.fineCanvas(RW, RH, K) : document.createElement('canvas'); if (K === 1) { c.width = RW; c.height = RH; }
  const x = c.getContext('2d'), fine = K > 1, q = 1 / K, H = RM(), at = (g, X, Y) => lay(x, K, g, X, Y), f = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  if (H) at(H.back(), 0, 0); else { f('#6e5a44', 0, 0, RW, 176 + OY); f('#4e3222', 0, 176 + OY, RW, RH); }
  x.save(); x.translate(0, OY);
  /* the window onto the town: the scene's own pixels, in the hour's light and weather */
  const W = SPOTS.window, scene = await load(Q.sceneUrl(town));
  const sk = scene && scene.naturalWidth ? scene.naturalWidth / ((A.natOf ? A.natOf(scene)[0] : 0) || A.SCENE_W || 640) : 1; /* a fine town is drawn at sk x the detail of its 640 x 360 grid */
  /* on a fine room the town's own 2x drawing is shown one art pixel to a fine pixel (cropped round the same homes,
     never stretched or shrunk): a K-times room shows K / sk as much of the street as its pixels */
  if (scene && fine && K >= sk) { const sw = W.w * K, sh = W.h * K, cx = (WINDOW_VIEW[0] + W.w / 2) * sk, cy = (WINDOW_VIEW[1] + W.h / 2) * sk;
    const sx = Math.max(0, Math.min(scene.naturalWidth - sw, Math.round(cx - sw / 2))), sy = Math.max(0, Math.min(scene.naturalHeight - sh, Math.round(cy - sh / 2)));
    x.drawImage(scene, sx, sy, sw, sh, W.x, W.y, W.w, W.h); }
  else if (scene) x.drawImage(scene, WINDOW_VIEW[0] * sk, WINDOW_VIEW[1] * sk, W.w * sk, W.h * sk, W.x, W.y, W.w, W.h); else f('#2a3a4a', W.x, W.y, W.w, W.h);
  if (light) { x.save(); x.globalCompositeOperation = 'multiply'; x.fillStyle = `rgb(${light.tint.join(',')})`; x.fillRect(W.x, W.y, W.w, W.h); x.restore(); }
  if (weather === 'rain') for (let i = 0; i < 26 * (fine ? 2 : 1); i++) f('rgba(210,224,244,.6)', W.x + (i * 29) % W.w + (i >= 26 ? .5 : 0), W.y + (i * 17) % (W.h - 3), fine ? q : 1, 3);
  if (weather === 'snow' || season === 'winter') { for (let i = 0; i < 22 * (fine ? 2 : 1); i++) f('rgba(255,255,255,.85)', W.x + (i * 23) % W.w + (i >= 22 ? .5 : 0), W.y + (i * 31) % W.h, fine ? 2 * q : 1, fine ? 2 * q : 1); if (H) at(H.snowSill(), W.x, W.y + W.h - 8); }
  if (H) { /* its frame, bars and curtains hang before the view; then the season's own touch (holly along the mantel, a
       pumpkin by the hearth, field flowers in the milk jug) and, until the goals you have finished take their place
       (js/remember.js), two blank notes on the board */
    at(H.front(), H.FRONT.x, H.FRONT.y); const T = H[season]; if (T) at(T.g(), T.x, T.y);
    if (!keep.some(e => e.row === 'slips')) { at(H.page('lines', true), 160, 92); at(H.page('lines', true), 177, 95); } }
  /* the hero by the fire, the companion (or the house cat) asleep on the rug; Home draws the sleeper on its own layer
     (o.noPet), so a pat can move it (js/pokes.js) */
  const hero = o.noHero ? null : await load(Q.heroFigureUrl && Q.heroFigureUrl(S().look)); if (hero) { x.imageSmoothingEnabled = false; x.drawImage(hero, HERO.x, HERO.y - 32 * HERO_K, 24 * HERO_K, 32 * HERO_K); }
  const pet = o.noPet ? null : await load(petId ? petArt(petId) : null);
  if (pet) x.drawImage(pet, PET.x, PET.y - 32 + 6, 32, 32);
  else if (!o.noPet) catArt(x, K);
  /* what you have gathered over time, and any letters waiting on the desk (envelopes with a red seal, a little stacked) */
  await drawKeep(x, K, keep);
  if (H) for (let i = 0; i < Math.min(3, letters); i++) at(H.letter(), LETTER.x + 2 + i * 2, LETTER.y + 5 - i * 2);
  x.restore();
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
  /* the flames: six hand-drawn frames, nine a second and never in a row that reads as a loop; a stoked fire takes the
     taller ones */
  const base = FIRE.y + FIRE.h - 10, H = RM(); if (H) { const n = moving ? [0, 3, 1, 4, 2, 5, 1, 3, 0, 4, 5, 2][Math.floor(t * 9) % 12] : 0; lay(x, K, H.fire(n, boost < .2 ? 0 : boost < .65 ? 1 : 2), H.FIRE.x, H.FIRE.y); }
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

/* ---------- the Home card ---------- */
const st = { key: '', url: '', busy: false, raf: 0, last: 0, t: 0 };
const lightNow = () => { const town = S().town, h = Q.townHour ? Q.townHour() : 13, L = Q.townLight ? Q.townLight(h) : { dark: 0, warm: 0 };
  const night = [46, 58, 120], sun = [255, 168, 104], tint = [255, 255, 255].map((v, i) => Math.round(v + (sun[i] - v) * L.warm * .62)).map((v, i) => Math.round(v + (night[i] - v) * L.dark * .45 * (1 - L.warm * .45)));
  return { town, dark: L.dark, warm: L.warm, tint, weather: Q.townWeather ? Q.townWeather(town) : 'clear', quarter: Math.floor(h * 4) }; };
/* the hero's own treatises stand in the bookcase (js/remember.js): its tooltip counts them */
const shelfTip = keep => { const b = keep.find(e => e.row === 'books'); return SPOTS.shelf.label + (b ? `. ${b.books.length === 1 ? 'You wrote one of the books' : `You wrote ${b.books.length} of the books`}` : ''); };
const noteTip = keep => { const done = keep.filter(e => e.row === 'slips' && !e.more).map(e => e.name); return 'Notice board' + (done.length ? '. Done before: ' + done.join(', ') : ''); };
/* the keepsakes and the letters have their own hotspots, placed like the furniture's (st.extra holds this render's) */
const keepSpot = e => e.noSpot ? '' : `<button class="hearth-spot hearth-keep" data-spot="${esc(e.key)}" data-row="${e.row}" data-do="${e.act[0]}" data-a="${esc(e.act[1])}" aria-label="${esc(e.label)}" data-tip="text:${esc(e.label)}">${e.more ? `<b class="hearth-more">+${e.more}</b>` : ''}</button>`;
const letterSpot = () => { const n = Q.lettersWaiting ? Q.lettersWaiting().length : 0; if (!n) return ''; const L = Q.lettersWaiting()[0], f = D.FOLK.find(x => x.id === L.from);
  const tip = n > 1 ? `${n} letters on your desk, the first is from ${f ? f.n : 'a friend'}` : `A letter from ${f ? f.n : 'a friend'} to open`;
  return `<button class="hearth-spot hearth-letter" data-spot="letter" data-do="letteropen" data-a="${esc(L.id)}" aria-label="${esc(tip)}" data-tip="text:${esc(tip)}"></button>`; };
/* the things to poke (js/pokes.js: the fire, the clock, the mantel candle, a pat for the sleeper on the rug) have their own
   hotspots beside the ways in; with a companion on the rug its body keeps the way to its pen and its head takes the pat */
const pokeSpot = e => `<button class="hearth-spot lw-poke" data-spot="${esc(e.key)}" data-poke="${e.poke}" data-do="poke" data-a="${e.poke}" aria-label="${esc(e.label)}" data-tip="text:${esc(e.label)}"></button>`;
UI.hearth = () => { const keep = Q.hearthKeep(), pokes = Q.hearthPokeSpots ? Q.hearthPokeSpots() : []; st.extra = { letter: LETTER }; for (const e of keep) st.extra[e.key] = e;
  for (const e of pokes) st.extra[e.key] = e; if (pokes.some(e => e.poke === 'pet') && Q.POKE && S().pets && S().pets.active) st.extra.pet = Q.POKE.HEARTH.pen;
  return `<div class="hearth" data-hearth><img class="hearth-room" alt="Your room by the fire" draggable="false"><canvas class="hearth-pet" width="${RW}" height="${RH}" aria-hidden="true"></canvas><canvas class="hearth-lights" width="${RW}" height="${RH}" aria-hidden="true"></canvas><div class="hearth-dim" aria-hidden="true"></div>
  ${Object.entries(SPOTS).filter(([k]) => k !== 'pet' || (S().pets && S().pets.active)).map(([k, s]) => { const lb = k === 'board' ? noteTip(keep) : k === 'shelf' ? shelfTip(keep) : s.label; return `<button class="hearth-spot" data-spot="${k}" data-do="${s.act[0]}" data-a="${s.act[1]}" aria-label="${esc(lb)}" data-tip="text:${esc(lb)}"></button>`; }).join('')}
  ${keep.map(keepSpot).join('')}${letterSpot()}${pokes.map(pokeSpot).join('')}</div>`; };
const place = () => { const box = document.querySelector('.home-scene'), H = box && box.querySelector('.hearth'); if (!H) return;
  const img = H.querySelector('.hearth-room'), bw = H.clientWidth, bh = H.clientHeight; /* the room's own box */ if (!bw || !bh) return;
  /* the largest whole-number scale that fills the box, stepped down until the room's height fits with at most a sliver
     cropped (owner, 29 Nov 2026: on a very wide window the room took its scale from the width and lost its top half) */
  let k = Math.max(1, Math.floor(Math.max(bw / RW, bh / RH))); while (k > 1 && RH * k > bh * 1.08) k--;
  const w = RW * k, h = RH * k, top = bh - h;
  /* centred where it fits; where the window is narrower than the room, the bookshelf side stays and the bed nook is cropped */
  const left = w <= bw ? Math.round((bw - w) / 2) : 0;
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
  /* a small keepsake gets a 48 px target, centred on it rather than hanging off its corner; a thing to
     poke shares the gap with its neighbours so no two targets overlap (DQ.POKE.fitTargets) */
  const spots = [...H.querySelectorAll('.hearth-spot')].map(b => ({ b, s: (st.extra || {})[b.dataset.spot] || SPOTS[b.dataset.spot] })).filter(e => e.s);
  /* every target shares the gap with its neighbours (polish stage 7: no two hotspots overlap at any scale) and every
     target stays inside the room's picture (tests/hearth-overlap.cjs) */
  const pxr = s => ({ x: left + s.x * k, y: top + (s.y + OY) * k, w: s.w * k, h: s.h * k });
  /* the hero walks about the room on a layer that takes no clicks (js/hearth_walk.js), so they hold no share of the
     targets (owner, 29 Nov 2026: the hero 1.5x as tall; the fire behind them still takes its poke) */
  const rects = spots.map(({ b, s }) => Object.assign({ key: b.dataset.spot, poke: true }, pxr(s)));
  /* a note long enough to reach the kitchen (Home's late board on a laptop, js/late_goals.js) leaves its target the part
     below, the cupboard, as a big beast does for the fire (owner's rule: the goal covers no way in) */
  const note = document.querySelector('.home-pins'), kr = rects.find(r => r.key === 'kitchen');
  if (note && kr) { const n = note.getBoundingClientRect(), hb = H.getBoundingClientRect(), z = hb.width / bw || 1, nb = (n.bottom - hb.top) / z + 4, over = n.left < hb.left + (kr.x + kr.w) * z && n.right > hb.left + kr.x * z;
    if (over && nb > kr.y && kr.y + kr.h - nb >= 48) { kr.h -= nb - kr.y; kr.y = nb; } }
  const fit = Q.POKE ? Q.POKE.fitTargets(rects, 48) : Object.fromEntries(rects.map(r => { const sw = Math.max(48, r.w), sh = Math.max(48, r.h); return [r.key, { x: r.x - (sw - r.w) / 2, y: r.y - (sh - r.h) / 2, w: sw, h: sh }]; }));
  for (const { b } of spots) { const r = fit[b.dataset.spot], x0 = Math.max(left, r.x), y0 = Math.max(top, r.y), x1 = Math.min(left + w, bw, r.x + r.w), y1 = Math.min(top + h, r.y + r.h);
    Object.assign(b.style, { left: x0 + 'px', top: y0 + 'px', width: Math.max(0, x1 - x0) + 'px', height: Math.max(0, y1 - y0) + 'px' }); }
};
const refresh = async (force) => { const H = st.H && st.H.isConnected ? st.H : document.querySelector('.home-scene .hearth'); if (!H) return; const L = lightNow(), season = Q.season(), pet = S().pets && S().pets.active;
  const keep = Q.hearthKeep(), letters = Q.lettersWaiting ? Q.lettersWaiting().length : 0;
  const kf = A.fineK ? A.fineK(st.place ? st.place.k : 1) : 1;
  const key = [kf, L.town, L.quarter, L.weather, season, pet, JSON.stringify(S().look || {}), S().equip && S().equip.weapon, keep.map(e => e.key + (e.more || '') + (e.row === 'tools' && e.id ? '=' + e.id : '')).join(','), letters].join('|');
  const dim = H.querySelector('.hearth-dim'); dim.style.backgroundColor = `rgb(${[255, 255, 255].map((v, i) => Math.round(v + ([150, 112, 84][i] - v) * L.dark * .55)).join(',')})`;
  /* the hero has a layer of their own (js/hearth_walk.js), walking about the room or, under Reduce effects, standing by
     the fire: the room is drawn without them */
  const walking = !!(Q.hearthWalk && Q.hearthWalk.active());
  if (key + walking !== st.key || force) { if (st.busy) { st.again = true; return; } st.busy = true; try { st.url = await room(L.town, L, L.weather, season, pet, keep, letters, { noPet: true, noHero: true, k: kf }); st.key = key + walking; st.roomK = kf; } finally { st.busy = false; } if (st.again) { st.again = false; return refresh(); } }
  /* the page was drawn again while the room was being painted: carry on with the room that is on it now */
  if (!H.isConnected) { const now = document.querySelector('.home-scene .hearth'); if (now && now !== H) { st.H = now; return refresh(); } return; }
  const img = H.querySelector('.hearth-room'); if (img && img.getAttribute('src') !== st.url) img.src = st.url; st.dark = L.dark;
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
    const H = RM(); if (H) { x.save(); x.scale(k, k); x.translate(0, OY); lay(x, k, H.basketFront(bedOf(e)), e.x - 1, base - 9); x.restore(); } }
  const im = pl.id && pl.im ? (frame && typeof frame === 'object' ? frame : pl.im) : null;
  if (im) { const f = fitBeast(pl.id, pl.im, k, RUG.maxH, RUG.maxW); if (f) drawAt(x, im, f.b, f.s, k, RUG.cx, RUG.ground, im === pl.im ? pl.id : null); }
  else { x.save(); x.scale(k, k); x.translate(0, OY); catArt(x, k, typeof frame === 'string' ? frame : 'base'); x.restore(); } /* the house cat (or a companion with no drawing yet, as before) */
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
  { const li = H.querySelector('.hearth-lights'); if (st.cxC !== li) { st.cxC = li; st.cx = li.getContext('2d'); } } lights(st.cx, st.t, st.dark || 0, moving, true);
  const n = now || performance.now(); if (Math.floor(n / 30000) !== st.minute) { st.minute = Math.floor(n / 30000); refresh(); } };
Q.hearthPlace = place;
const start = () => { st.H = document.querySelector('.home-scene .hearth'); place(); refresh(); if (!st.on) { st.on = true; if (Q.frame) Q.frame.add(tick); else { const loop = n => { if (tick(1 / 60, n) !== false) requestAnimationFrame(loop); }; requestAnimationFrame(loop); } } };
Q.hearthRoomKey = () => st.key || ''; /* what the room on screen was drawn with (cheap: remember.js reads it each frame) */
Q.hearthLive = () => { const H = document.querySelector('.home-scene .hearth'); return H ? { scale: +H.dataset.scale, spots: [...H.querySelectorAll('.hearth-spot')].map(b => b.dataset.spot), key: st.key, note: (document.querySelector('.home-next') || {}).innerText || '', src: !!H.querySelector('.hearth-room').getAttribute('src'), t: st.t } : null; };

/* Home's scene card is the room (js/hearthside.js draws UI.hearth into it); an old save's Home view choice is dropped */
const render0 = UI.render;
UI.render = (...a) => { const r = render0(...a); try { if (S() && S().settings) delete S().settings.homeView; if (UI.view === 'overview' && document.querySelector('#view .hearth')) (UI.afterSteady ? UI.afterSteady(start) : start()); } catch (e) { console.error('hearth', e); } return r; };
let fitRaf = 0; addEventListener('resize', () => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(place); });
})();
