/* Idlewick: the pixel-art runtime. Installed last, it routes every art request in the game to the code-drawn sprites
   in pixelart.js, pixel_items.js, pixel_creatures.js and pixel_world.js. There are no image files and no fallback to
   painted art: DQ.pixelArt.coverage() lists any id without a finished design (it is empty). */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, A = Q.pixelArt; if (!A) return;
const esc = Q.esc || (s => String(s));
const img = (u, w, h, box, cls = '', alt = '') => A.img(u, w, h, box, cls, alt);

/* ---------- items and equipment ---------- */
Q.itemIco = it => { const u = it && A.itemUrl(it.id); return u ? img(u, 16, 16, 48, 'item-art', it.name || '').replace('<img ', `<img data-item="${it.id}" `) : ''; }; /* data-item: the snapper redraws it at the detail it is shown */
Q.gearIconUrl = id => A.itemUrl(id);
Q.gearIco = (id, cls = '') => { const u = A.itemUrl(id); return u ? img(u, 16, 16, 48, 'gico ' + cls, (D.ITEMS[id] || {}).name || '').replace('<img ', `<img data-item="${id}" `) : ''; };
/* the shared entry point for larger art: items, creatures, gathering spots, trees, rocks, skills, plants */
/* Creature views (owner, 28 Nov 2026: "each boss, creature, monster etc needs a side view and a front view - front
   view for when we're viewing them in menus and guides and such and a side view for when they're fighting, being
   caught, being hunted"). A creature's front and side drawings register in A.VIEWS.front / A.VIEWS.side (32 x 32) and
   A.BIG_VIEWS.front / A.BIG_VIEWS.side (64 x 64). Pictures default to the front view; the fight stage and the
   activity scene's target (hunting, capture) ask for 'side'. A creature with no drawing for a view falls back to its
   one existing drawing. Side views face right; the stage mirrors foes to face the hero. */
A.VIEWS = A.VIEWS || { front: {}, side: {} }; A.BIG_VIEWS = A.BIG_VIEWS || { front: {}, side: {} };
A.creatureViewUrl = (id, view) => { const f = view && A.VIEWS[view] && A.VIEWS[view][id]; return f ? A.url('creature:' + view + ':' + id, f) : null; };
A.creatureBigViewUrl = (id, view) => { const f = view && A.BIG_VIEWS[view] && A.BIG_VIEWS[view][id]; return f ? A.url('creaturebig:' + view + ':' + id, f) : null; };
A.hasCreatureView = (id, view) => !!(A.VIEWS[view] && A.VIEWS[view][id]) || !!(A.BIG_VIEWS[view] && A.BIG_VIEWS[view][id]);
Q.artImage = (kind, id, size = 96, cls = '', alt = '', view = 'front') => {
  const item = D.ITEMS[id];
  /* a gathering subject's 64 x 64 drawing (js/pixel_items_big.js A.NODE_BIG) wherever its box is 64 px or more */
  if (size >= 64 && A.nodeBigUrl && ['wood', 'tree', 'mine', 'rock', 'thieve'].includes(kind)) { const u = A.nodeBigUrl(kind, id); if (u) return img(u, 64, 64, size, cls + ' px-big', alt || id); }
  /* an item's 64 x 64 drawing where its box shows it at 1x or more (js/pixel_items_big.js); the 16 x 16 sprite elsewhere */
  if (kind === 'item') { if (!item) return ''; const big = size >= 64 && A.itemBigUrl ? A.itemBigUrl(id) : null; return big ? img(big, 64, 64, size, cls + ' px-big', alt || item.name) : (() => { const fk = size >= 32 && size % 16 === 0 && A.FINE ? size / 16 : 1; return img(fk > 1 && Q.itemFineUrl ? Q.itemFineUrl(id, fk) : A.itemUrl(id), 16, 16, size, cls, alt || item.name).replace('<img ', `<img data-item="${id}"${fk > 1 ? ` data-fk="${fk}"` : ''} `); })(); }
  if (kind === 'creature' || kind === 'thieve') { const k = String(id).replace(/^wild_/, '');
    /* bosses, mini-bosses and tower bosses have a 64 x 64 drawing for boxes that show it at 2x or more (the combat
       stage, big field-guide pictures); everywhere else the 32 x 32 one (pixel_bosses.js) */
    /* one pixel size (owner, 5 Dec 2026): a creature shown at k x (the field guide's plate, cards, pens) is its drawing
       painted at k times the detail (A.creatureFineUrl, pixel_bosses.js), one art pixel per design px */
    const hb = size >= 128 && !!((A.BIG_VIEWS[view] && A.BIG_VIEWS[view][k]) || (A.hasBig && A.hasBig(k))), fk = Math.floor(size / (hb ? 64 : 32));
    if (fk > 1 && A.FINE && A.creatureFineUrl) { const fu = A.creatureFineUrl(k, view, fk, hb); if (fu) { const lg = A.logicalOf(fu) || [32, 32]; return img(fu, lg[0], lg[1], size, cls + (lg[0] > 32 ? ' px-big' : ''), alt || k).replace('<img ', `<img data-cre="${k}" data-view="${view}" `); } }
    const big = size >= 128 ? (A.creatureBigViewUrl(k, view) || (A.creatureBigUrl ? A.creatureBigUrl(k) : null)) : null; if (big) return img(big, 64, 64, size, cls + ' px-big', alt || k);
    const u = A.creatureViewUrl(k, view) || (A.hasCreature(k) ? A.creatureUrl(k) : null); return u ? img(u, 32, 32, size, cls, alt || k).replace('<img ', `<img data-cre="${k}" data-view="${view}" `) : ''; }
  if (kind === 'island') { const u = A.islandUrl && A.islandUrl(id); return u ? img(u, 32, 32, size, cls, alt || id) : ''; }
  if (kind === 'fish') { const s = A.url('fishnode:' + id, () => A.fishPortrait(id)); return s ? img(s, 64, 64, size, cls, alt || id) : ''; }
  if (kind === 'wood' || kind === 'tree') return img(A.treeUrl(id), 32, 48, size * 1.1, cls, alt || id);
  if (kind === 'mine' || kind === 'rock') return img(A.rockUrl(id), 32, 32, size, cls, alt || id);
  /* icons and emblems at the detail they are shown at (pixel_icons.js A.iconUrlAt / A.emblemUrlAt) */
  if (kind === 'skill' && size >= 32 && A.emblemUrl && A.emblemUrl(id)) return img(A.emblemUrlAt ? A.emblemUrlAt(id, Math.floor(size / 32)) : A.emblemUrl(id), 32, 32, size, cls, alt || id);
  if (kind === 'skill' || kind === 'icon') { const u = A.iconUrlAt ? A.iconUrlAt(id, Math.floor(size / 16)) : A.iconUrl(id); return u ? img(u, 16, 16, size, cls, alt || id) : ''; }
  if (kind === 'plant') { const [stage, col] = String(id).split('|'), c = D.CROPS.find(x => x.col === col); return img(A.plantUrl(+stage, c ? c.id : null), 16, 16, size, cls, alt); }
  return '';
};
/* a silhouette never names the creature, not even in its alt text (AGENTS.md section 4: locked content is never named) */
Q.monSprite = (m, size = 96, cls = '') => Q.artImage('creature', m.id, size, cls, /(^|\s)sil(\s|$)/.test(cls) ? 'Unknown creature' : m.name);
Q.petSprite = (p, size = 48, cls = '') => { const id = A.hasCreature(p.id) ? p.id : p.mon || p.id; return Q.artImage('creature', id, size, cls, p.name); };
Q.animalSprite = (a, size = 96, cls = '') => Q.artImage('creature', a.id, size, cls, a.name);
/* crop plots: soil, sprout, young plant, mature (the live binder in ui_extra.js re-renders through this) */
Q.plantSprite = (stage, col, size = 96, cls = '') => { const c = D.CROPS.find(x => x.col === col); const alt = !c ? 'Empty soil' : c.name + (stage >= 3 ? ' ready to harvest' : stage === 0 ? ' just sown' : ' growing'); const big = size >= 64 && A.plantBigUrl && A.plantBigUrl(c ? stage : stage < 0 ? -1 : 0, c ? c.id : null); return big ? img(big, 64, 64, size, cls, alt) : img(A.plantUrl(c ? stage : 0, c ? c.id : null), 16, 16, size, cls, alt); };
Q.trophyArt = (id, size = 88, cls = '') => { const g = !!(Q.understood && Q.understood(id)), tk = Math.floor(Math.min(size / 40, size / 44)), u = tk > 1 && A.trophyFineUrl ? A.trophyFineUrl(id, g, tk) : A.trophyUrl(id, g); /* at the detail it is shown at */ return u ? img(u, 40, 44, size, 'trophy-art ' + cls, (D.MON[id] ? D.MON[id].name : id) + ' trophy') : ''; };
/* a fitting's card: its 16 x 16 drawing at 3x in a 48 px box, drawn at that detail (the room picture's fitUrl, js/decor.js);
   data-furn lets the snapper redraw it at the scale the box ends up */
Q.furnFineUrl = (id, ic, K) => { K = A.fineK ? A.fineK(K) : 1; if (!(K > 1) || !A.fineUrl) return A.furnUrl(id, ic);
  return A.fineUrl('furn2:' + id, K, () => { const sp = A.furnSprite(id, ic); if (sp && sp.big && sp.fine > 1 && A.fineFinish) A.fineFinish(sp.big, sp.fine); return sp; }); };
Q.furnIco = (id, ic) => img(Q.furnFineUrl(id, ic, 3), 16, 16, 48, 'furn-art', id).replace('<img ', `<img data-furn="${id}" data-furn-ic="${ic || ''}" data-fk="3" `);
// The cottage is shown 192 x 160, or 96 x 80 on short windows: painted by hand (js/hand_places_4.js), one art pixel a design px.
Q.cottageArt = (k0) => { const k = k0 || (document.documentElement.classList.contains('short') ? 2 : 4); const u = A.fineUrl ? A.fineUrl('cottage', k, () => { const H = A.HANDMADE; return H && H.COTTAGE ? H.sprOf(H.COTTAGE(k < 3), 48, 40) : A.sprites.cottage(); }) : A.cottageUrl(); return `<img class="pxa cottage-art" data-fk="${k}" src="${u}" width="${48 * k}" height="${40 * k}" alt="A cottage on the hill" draggable="false">`; };
Q.workerArt = skill => img(A.workerUrl(skill), 32, 32, 64, 'worker-art', skill + ' worker');

/* ---------- town scenes, with every restoration project in its current state ---------- */
const scenes = {};
/* k: the detail to draw at (2 for Home, Village and the cards; the page's backdrop asks for the whole scale it shows the
   town at, js/backdrop.js). The big ones (3x and up, a few MB each as pictures) are kept for the last two towns only. */
const bigScenes = [];
Q.sceneUrl = (id, k = 2, peek = false) => { const ids = Object.keys(D.PROJECTS || {}).filter(k => D.PROJECTS[k].town === id), stages = {};
  for (const k of ids) stages[k] = Q.projectStage ? Q.projectStage(k) : ((Q.S && Q.S.projects && Q.S.projects[k]) ? 4 : 0);
  /* what else belongs in the town at its own scale: your boats at Saltmere, traps where you lay them, your crops */
  const S = Q.S || {}, un = S.unlocked || {}, extras = { crews: ids.filter(k => S.projectLabour?.[k] && !S.projects[k]), boats: id === 'saltmere' ? (D.BOATS || []).filter(([b]) => Q.have && Q.have(b) > 0).map(r => r[2]) : [],
    traps: !!((Q.fieldAccessLevel?un.hunting:un.beastmastery) && Q.lvl && Q.lureLvl && (Q.fieldAccessLevel?Q.fieldAccessLevel():Q.lvl('beastmastery')) >= Q.lureLvl(id)), farm: id === 'willowbrook' && !!un.farming, signs: Q.signsShown ? Q.signsShown(id) : {}, house: Q.houseOwned && Q.houseOwned(id) ? 'own' : 'sale', imp: Q.townImps ? Q.townImps(id) : [], join: Q.joineryShown ? Q.joineryShown(id) : {}, spec: Q.townSpecShown ? Q.townSpecShown(id) || '' : '', made: A.MADE ? A.MADE.list(id) : [], event: Q.townEventShown ? Q.townEventShown(id) || '' : '' };
  const key = id + '@' + k + ':' + ids.map(k => stages[k]).join('') + ':' + extras.boats.join('') + (extras.traps ? 't' : '') + (extras.farm ? 'f' : '') + ':' + extras.crews.join(',') + ':' + Object.entries(extras.signs).map(e => e.join('=')).join(',') + ':' + extras.house + ':' + extras.imp.join(',') + ':' + Object.entries(extras.join).map(e => e.join('=')).join(',') + ':' + extras.spec + ':' + extras.made.join(',') + ':' + extras.event;
  if (!scenes[key] && peek) return null; /* peek: only what is drawn already (the backdrop draws a big one when idle) */
  if (!scenes[key]) { const c = A.sceneFor(id, stages, extras, k); scenes[key] = (A.scale2x ? A.scale2x(c) : c).toDataURL(); if (c.lw && A.setLogical) A.setLogical(scenes[key], c.lw, c.lh);
    if (k > 2) { bigScenes.push(key); while (bigScenes.length > 2) delete scenes[bigScenes.shift()]; } } return scenes[key]; };
/* a fine town keeps its 640 x 360 logical size */
/* the part of town where a skill happens, at the hero's scale (towns.js districtFor) */
const districts = {};
Q.districtUrl = (town, kind, key, choice) => { if (!A.districtFor) return Q.sceneUrl(town);
  const o = kind === 'sail' ? { island: choice && !choice.locked && !choice.blackout ? choice.id : null, tier: Q.boatTier ? Q.boatTier() : 0, yard: !!(choice && choice.yard) } : {};
  const k = [town, kind, key, o.island || '', o.tier || '', o.yard ? 'yard' : ''].join('|');
  if (!districts[k]) { const fk = A.fineK ? A.fineK(3) : 1, t0 = performance.now(); /* fine detail: the district at its 3x display scale */
    const raw = fk > 1 ? A.atScale(fk, () => { const c = A.districtFor(town, kind, key, o); return { big: c }; }) : A.districtFor(town, kind, key, o);
    const c = A.dusk ? A.dusk(raw) : raw; districts[k] = (fk === 1 && A.scale2x ? A.scale2x(c) : c).toDataURL(); if (fk > 1 && A.setLogical) A.setLogical(districts[k], Math.round(c.width / fk), Math.round(c.height / fk));
    try { /* the sky (or ceiling) colour along its top row, most common first: a frame taller than the district continues it upward */
      const row = c.getContext('2d').getImageData(0, 0, c.width, 1).data, n = {}; let best = '', bn = 0;
      for (let i = 0; i < row.length; i += 4) { const key = row[i] + ',' + row[i + 1] + ',' + row[i + 2]; if ((n[key] = (n[key] || 0) + 1) > bn) { bn = n[key]; best = key; } }
      if (best) skyOf[districts[k]] = 'rgb(' + best + ')'; } catch (e) { /* the frame keeps its own colour */ }
    A.fineNote({ what: 'district', key: k, k: fk, w: c.width, h: c.height, ms: +(performance.now() - t0).toFixed(1) }, c); } return districts[k]; };
const skyOf = {}; Q.districtSky = url => skyOf[url] || '';
/* town scenes are not snapped to whole multiples (they would drop to 1x on most screens): the 640 x 360 drawing is
   doubled with Scale2x and fills its panel */
/* k: the detail to draw at; Home and the Village pass the whole scale their picture was last fitted at (js/town_walkers.js
   Q.sceneK), so a redraw keeps one art pixel per design px without swapping pictures */
UI.scene = (id, cls = '', k = 2) => `<img class="scene pxscene ${cls}" data-town="${id}" src="${Q.sceneUrl(id, k)}" alt="" draggable="false">`;

/* ---------- the hero ---------- */
const nearest = (list, hex) => { if (!hex) return 0; const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const a = h(hex); let best = 0, bd = 1e9; list.forEach((c, i) => { const b = h(c), d = a.reduce((s, v, k) => s + (v - b[k]) ** 2, 0); if (d < bd) { bd = d; best = i; } }); return best; };
const slotSpec = (slot, id) => { const it = id && D.ITEMS[id]; if (!it) return null; const col = it.col || '#999999';
  if (slot === 'head') return { type: /_crown$/.test(id) ? 'crown' : /tricorn/.test(id) ? 'tricorn' : /_hood$/.test(id) ? 'hood' : id === 'chief_helm' ? 'horned' : /robe_/.test(id) ? 'hood' : (it.lth || /coif/.test(id)) ? 'coif' : 'helm', col };
  if (slot === 'body') return { type: /robe_/.test(id) ? 'robe' : (it.lth || /vest/.test(id)) ? 'vest' : 'plate', col };
  if (slot === 'legs') return { type: /robe_/.test(id) ? 'robe' : (it.lth || /chaps/.test(id)) ? 'chaps' : 'plate', col };
  if (slot === 'shield') return { col };
  if (slot === 'weapon') { const type = D.NEW_WKINDS && D.NEW_WKINDS.includes(it.wtype) ? it.wtype : it.style === 'ranged' ? 'bow' : it.style === 'magic' ? 'staff' : id === 'barnacle_cutlass' ? 'cutlass' : id === 'greenwood_blade' ? 'axe' : (it.wtype === 'dagger' || /dagger/.test(id)) ? 'dagger' : (it.wtype === 'hammer' || /hammer/.test(id)) ? 'hammer' : 'sword'; /* by weapon type, not the id: named daggers and hammers (Leechfang, Avalanche...) were held as swords */ return { type, col, orb: type === 'staff' || type === 'wand' ? (id === 'witch_staff' ? '#b79cff' : '#8fc0ff') : null }; }
  return null; };
/* the tailor's clothes (js/wardrobe.js; S.look.wear = { hat, tunic, cloak }): a hat shows where no helm is worn, a tunic
   where no body armour is, a cloak always (in place of the skill cape); with Show clothes over armour
   (settings.clothesOver) the hat and tunic show over the armour too. extra.unarmoured: the hero in clothes alone (the
   tailor's cards) */
const dressed = (L, helm, body, unarmoured) => { const W = L && L.wear && typeof L.wear === 'object' ? L.wear : {}, C = A.HERO_CLOTHES || {};
  const over = unarmoured || !!(Q.S && Q.S.settings && Q.S.settings.clothesOver), is = (id, k) => (typeof id === 'string' && C[id] === k ? id : null);
  const hat = is(W.hat, 'hat'), garb = is(W.tunic, 'tunic'), cloak = is(W.cloak, 'cloak');
  return { hat: hat && (over || !helm) ? hat : null, garb: garb && (over || !body) ? garb : null, cloak }; };
const heroOpts = (look, extra = {}) => {
  const o = Q.heroLook ? Q.heroLook(look || (Q.S && Q.S.look) || {}) : { eq: {} }, L = look || (Q.S && Q.S.look) || {}, bareA = !!extra.unarmoured, eq = bareA ? {} : o.eq || {};
  let helm = slotSpec('head', eq.head), body = slotSpec('body', eq.body); const w = dressed(L, helm, body, bareA);
  if (w.hat) helm = null; if (w.garb) body = null; const x = Object.assign({}, extra); delete x.unarmoured;
  const g = w.garb && D.WARDROBE_PIECE && D.WARDROBE_PIECE[w.garb], tunic = (g && g.sleeve) || o.tunic || '#3f7fbf';
  return Object.assign({ face: L.face || 'bright', style: L.style || 'tousled', gender: L.gender || 'n', skin: nearest(D.LOOKS.skin, o.skin), hair: nearest(D.LOOKS.hair.concat(D.LOOKS.dyes || []), o.hair), tunic,
    helm, body, legs: slotSpec('legs', eq.legs), shield: slotSpec('shield', eq.shield), weapon: slotSpec('weapon', eq.weapon), cape: !w.cloak && o.cape ? o.cape.col : null, hat: w.hat, garb: w.garb, cloak: w.cloak }, x);
};
/* the dress a picture is keyed by (the side views list their fields) */
const dress = o => (o.hat || o.garb || o.cloak ? { hat: o.hat, garb: o.garb, cloak: o.cloak } : {});
Q.heroOpts = heroOpts; /* js/hand_gauntlet_1.js draws the hero climbing and swinging */
const heroUrl = (look, extra) => A.heroUrl(heroOpts(look, extra));
Q.heroFigureUrl = look => heroUrl(look);
/* at work the hero turns side-on to the job, armless: js/work_rig.js draws the arms and the tool (skill realism, 27 Nov
   2026). posture: stand (default), crouch, kneel or sit */
const sideUrl = (look, extra = {}) => { const o = heroOpts(look, { shield: null, weapon: null }), p = extra.posture && extra.posture !== 'stand' ? extra.posture : null;
  const k = { face: o.face, style: o.style, gender: o.gender, skin: o.skin, hair: o.hair, tunic: o.tunic, helm: o.helm, body: o.body, legs: o.legs, cape: o.cape, ...dress(o) }; if (p) k.posture = p; if (extra.expr) k.expr = extra.expr; return A.heroSideUrl(k); };
Q.heroWorkFigureUrl = (look, posture) => sideUrl(look, { posture });
/* the hero where it is shown large (the house, the title card): since 5 Dec 2026 the one hand-drawn 72 x 96 hero
   (js/pixel_hero_fine.js), the same drawing as everywhere else; view 'front', 'side' (standing, facing right, the near
   arm at the side) or 'walk' with frame 0-3. `detail` is kept for callers: the drawing has one detail. */
Q.heroFineUrl = (look, view = 'front', frame = 0, expr = null, m = 1) => { if (!A.heroFineUrl) return null; const o = heroOpts(look, expr ? { expr } : {}); /* m: drawn at m times the detail (the house) */
  if (view === 'front') return A.heroFineUrl(o, m);
  const k = { face: o.face, style: o.style, gender: o.gender, skin: o.skin, hair: o.hair, tunic: o.tunic, helm: o.helm, body: o.body, legs: o.legs, cape: o.cape, ...dress(o) }; if (expr) k.expr = expr;
  return A.heroSideFineUrl(view === 'walk' ? Object.assign(k, { walk: ((frame % 4) + 4) % 4, sling: o.weapon || null }) : Object.assign(k, { arm: true }), m); };
/* the fight stage's body (js/combat_motion.js draws the arms and the weapon in hand): the side view without its near
   arm, standing or a step of the stride, blinking or not; the 72 x 96 drawing (24 x 32 logical) */
Q.heroBattleUrl = (look, walk = -1, blink = false, posture = null) => { const o = heroOpts(look);
  const body = { face: o.face, style: o.style, gender: o.gender, skin: o.skin, hair: o.hair, tunic: o.tunic, helm: o.helm, body: o.body, legs: o.legs, cape: o.cape, ...dress(o), noArm: true };
  if (posture && posture !== 'stand') body.posture = posture; else if (walk >= 0) body.walk = walk; /* a crouch or a kneel stands still */
  if (blink) body.expr = 'blink';
  return A.FINE ? A.heroSideUrl(body) : A.url('battle-hero24:' + JSON.stringify(body), () => A.heroSide(body)); /* the debug switch: the small hero */
};
/* walking home in profile (the opening, js/intro.js): frame 0 to 3 of the stride, the weapon slung across the back */
Q.heroWalkUrl = (look, frame = 0) => { const o = heroOpts(look);
  return A.heroSideUrl({ face: o.face, style: o.style, gender: o.gender, skin: o.skin, hair: o.hair, tunic: o.tunic, helm: o.helm, body: o.body, legs: o.legs, cape: o.cape, ...dress(o), walk: ((frame % 4) + 4) % 4, sling: o.weapon || null }); };
/* a step of the stride without the near arm or the slung weapon: the fight stage (js/combat_motion.js) draws the arms
   and the weapon in hand while the feet step in and out */
Q.heroStrideUrl = (look, frame = 0) => { const o = heroOpts(look);
  return A.heroSideUrl({ face: o.face, style: o.style, gender: o.gender, skin: o.skin, hair: o.hair, tunic: o.tunic, helm: o.helm, body: o.body, legs: o.legs, cape: o.cape, ...dress(o), walk: ((frame % 4) + 4) % 4, noArm: true }); };
/* the colours the work rig dresses the arms in: sleeves of the body armour (or the tunic) and the skin */
Q.heroRigLook = look => { const o = heroOpts(look); const b = o.body && o.body.type !== 'vest' ? o.body : null; /* a vest has no sleeves: the tunic's show */ return { skin: o.skin, sleeve: b ? b.col : o.tunic, sleeveType: b ? b.type : 'cloth', cuff: !b && o.garb && !o.body ? 'self' : 'linen' }; };
/* the same figure with an idle-life expression (blink, yawn, stretch, pack, wipe; js/personality.js); no frame is the
   plain figure, so the frame and the figure share one cached drawing. work: true or a posture name for the side view */
Q.heroFrameUrl = (look, frame, work) => work ? sideUrl(look, { posture: typeof work === 'string' ? work : null, expr: frame || null }) : heroUrl(look, frame ? { expr: frame } : {});
/* the figure on a canvas (the share card): the 72 x 96 drawing at the whole-number scale nearest the old 48 x 64 x scale box */
Q.heroCanvas = (look, scale = 1) => { const src = A.hero72 && A.FINE ? A.toCanvas(A.hero72(heroOpts(look))) : A.toCanvas(A.hero(heroOpts(look))), k = Math.max(1, Math.round(48 * scale / src.width));
  const c = document.createElement('canvas'); c.width = src.width * k; c.height = src.height * k; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, c.width, c.height); return c; };
/* the head and shoulders (16 x 16 logical): from the 72 x 96 drawing, 48 x 48 art px */
Q.heroBustUrl = look => { if (A.heroBust72Url) return A.heroBust72Url(heroOpts(look)); const k = 'bust:' + JSON.stringify(heroOpts(look)); return A.url(k, () => { const full = A.hero(heroOpts(look)), s = A.Spr(16, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const p = full.px[y * 24 + x + 4]; if (p) s.px[y * 16 + x] = p; } return s; }); };
Q.heroUrl = Q.heroBustUrl;
/* the face alone (32 x 32 art px of the 72 x 96 drawing, shown 1:1: the face swatches at character creation) */
Q.heroFaceUrl = look => A.heroFace72Url ? A.heroFace72Url(heroOpts(look)) : Q.heroBustUrl(look);
/* the barber's mirror (js/barber.js): the hero bareheaded and empty-handed, so the hair shows; the 72 x 96 drawing
   front or side, and a 64 x 64 head and shoulders for the cut cards */
const bare = look => heroOpts(look, { helm: null, shield: null, weapon: null, hat: null });
Q.heroMirrorUrl = (look, view = 'front') => { const o = bare(look); if (view === 'front') return A.heroFineUrl ? A.heroFineUrl(o) : A.heroUrl(o);
  const k = { face: o.face, style: o.style, gender: o.gender, skin: o.skin, hair: o.hair, tunic: o.tunic, body: o.body, legs: o.legs, cape: o.cape, ...dress(o), arm: true }; return A.heroSideFineUrl ? A.heroSideFineUrl(k) : A.heroSideUrl(k); };
/* the tailor's mirror (js/wardrobe.js): the hero as they will look, armour shown or not by the switch, empty-handed;
   and a 64 x 64 card of one piece on the hero in clothes alone (a hat on the head, a tunic on the body, a cloak from the side) */
Q.heroWardrobeUrl = (look, view = 'front') => { const o = heroOpts(look, { shield: null, weapon: null }); if (view === 'front') return A.heroFineUrl ? A.heroFineUrl(o) : A.heroUrl(o);
  const k = { face: o.face, style: o.style, gender: o.gender, skin: o.skin, hair: o.hair, tunic: o.tunic, helm: o.helm, body: o.body, legs: o.legs, cape: o.cape, ...dress(o), arm: true }; return A.heroSideFineUrl ? A.heroSideFineUrl(k) : A.heroSideUrl(k); };
Q.heroPieceUrl = (look, kind) => { const o = heroOpts(look, { unarmoured: true }); return A.heroCrop64Url ? A.heroCrop64Url(o, kind) : Q.heroBustUrl(look); };
Q.heroHeadUrl = look => (A.heroHead64Url ? A.heroHead64Url(bare(look)) : Q.heroBustUrl(look));
/* the bust in an idle-life frame (blink; polish stage 4, js/life.js: the hero's marker on the map) */
Q.heroBustFrameUrl = (look, frame) => { if (!frame) return Q.heroBustUrl(look); const o = heroOpts(look, { expr: frame }); if (A.heroBust72Url) return A.heroBust72Url(o); const k = 'bust:' + JSON.stringify(o); return A.url(k, () => { const full = A.hero(o), s = A.Spr(16, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const p = full.px[y * 24 + x + 4]; if (p) s.px[y * 16 + x] = p; } return s; }); };
UI.portrait = (size = 48, cls = '') => `<span class="portrait px-portrait ${cls}" style="width:${size}px;height:${size}px"><img class="pxa" src="${Q.heroBustUrl(Q.S && Q.S.look)}" width="${size}" height="${size}" alt="Your hero"></span>`;
/* combat: the hero and foe as whole sprites; attacks move the whole figure, hits flash */
Q.battleHero = () => `<span class="battle-rig hero-rig px-hero encounter-hero" role="img" aria-label="Your equipped hero"><span class="rig-torso"><img class="pxa" src="${Q.heroFigureUrl(Q.S.look)}" width="144" height="192" alt="" draggable="false"></span></span>`;
/* Battle enemies stand on the right. Mirror canonical right-facing art toward the hero;
   explicit artFacing metadata supports any future left-facing drawing. */
// Current code-drawn creatures, including the revised chicken, face right.
Q.creatureFacing=id=>D.MON[id]?.artFacing||'right';
/* the stage's foe box is 192 px, 128 px on laptops, 96 px on short windows (css/hearthside.css): the 64 x 64 boss drawing
   fits the first two at 3x and 2x; on short windows the 32 x 32 one is shown at 3x */
/* the stage always asks for the large drawing so bosses keep their 64 x 64 art; CSS sets the on-screen scale */
const foeBox = () => 192;
Q.battleFoe = (m,known=true) => `<span class="battle-rig foe-rig px-foe" role="img" aria-label="${esc(known?m.name:'Unknown creature')} ready for battle" data-creature="${m.id}"><span class="foe-torso">${Q.creatureFacing(m.id)==='left' ? Q.artImage('creature', m.id, foeBox(), known?'':'sil', known?m.name:'Unknown creature', 'side') : `<span class="foe-face">${Q.artImage('creature', m.id, foeBox(), known?'':'sil', known?m.name:'Unknown creature', 'side')}</span>`}</span></span>`;
/* ---------- icons: every .pxi class gets its pixel icon; ids without one keep the code-drawn line glyph ---------- */
const installIcons = (full) => {
  /* every skill has pixel icon art; register the ones the old line-glyph list lacked (research, melee, hunting,
     exploration, herbalism, enchanting) so ico(skill) draws them instead of the placeholder dot (27 Nov 2026 audit) */
  for (const sk of (Q.data && Q.data.SKILLS) || []) if (Q.ICONS && !(sk.id in Q.ICONS) && A.iconUrl(sk.id)) Q.ICONS[sk.id] = Q.ICONS.bit;
  /* one pixel size (owner, 5 Dec 2026): a .pxi box shows the drawing made for its size at one art pixel per design px:
     under 16 px the 16 x 16 drawing fits the box (as before); 16-31 px the 16 x 16 at 1x; 32-47 the drawing at twice
     the detail; 48-63 three times; 64 and up four times, each centred. Each layer's width is zero outside its band
     (a CSS calculation on the box's own width, so no script measures anything) and an empty layer is not painted. */
  /* the 48 and 64 px drawings are few boxes' worth: drawn when the page is idle (until then such a box shows the 32) */
  const KS = A.iconUrlAt && A.fineK && A.fineK(2) > 1 ? (full === true ? [1, 2, 3, 4] : [1, 2]) : [1];
  const band = k => { const lo = 16 * k, hi = 16 * (k + 1), on = `clamp(0px,(100% - ${lo - .5}px)*999,${lo}px)`, off = `clamp(0px,(${hi - .5}px - 100%)*999,${lo}px)`;
    return k === 1 ? `min(100%,16px,${off}) auto` : k === KS[KS.length - 1] ? `${on} auto` : `min(${on},${off}) auto`; };
  const sizes = KS.length > 1 ? KS.map(band).join(',') : 'contain';
  const rules = `.pxi[class*="pxi-"]{background-color:transparent!important;background-position:center!important;background-repeat:no-repeat!important;background-size:${sizes}!important}` +
    Object.keys(Q.ICONS || {}).map(id => { const us = KS.map(k => (k === 1 ? A.iconUrl(id) : A.iconUrlAt(id, k))); return us[0] ? `.pxi-${id}{background-image:${us.map(u => `url(${u})`).join(',')}!important;-webkit-mask:none!important;mask:none!important;image-rendering:pixelated!important}` : ''; }).join('');
  let st = document.getElementById('pixel-icons'); if (!st) { st = document.createElement('style'); st.id = 'pixel-icons'; document.head.appendChild(st); } st.textContent = rules; st.dataset.layers = KS.length;
};
const installFull = () => { if (KS_FULL) return; KS_FULL = true; const go = () => installIcons(true); typeof requestIdleCallback === 'function' ? requestIdleCallback(go, { timeout: 3000 }) : setTimeout(go, 500); };
let KS_FULL = false;
installIcons(); document.addEventListener('DOMContentLoaded', () => { if (!KS_FULL) installIcons(); installFull(); });

/* ---------- coverage: every id the game can ask for has a finished design ---------- */
A.coverage = () => {
  const miss = [], big = (kind, n) => (A.NODE_BIG || {})[kind + ':' + n.id]; /* what came later is drawn once, at 64 */
  for (const id of Object.keys(D.ITEMS)) if (!A.itemSprite(id)) miss.push('item:' + id);
  for (const m of D.MONLIST) if (!A.hasCreature(m.id)) miss.push('creature:' + m.id);
  for (const p of D.PETS || []) if (!A.hasCreature(p.id) && !A.hasCreature(p.mon)) miss.push('pet:' + p.id);
  for (const n of D.NODES.thieve || []) if (!A.hasCreature(n.id) && !big('thieve', n)) miss.push('townsfolk:' + n.id);
  for (const a of D.ANIMALS || []) if (!A.hasCreature(a.id)) miss.push('animal:' + a.id);
  for (const n of D.NODES.fish || []) if (!A.fishLarge(n.id) && !A.fishPortrait(n.id)) miss.push('fish:' + n.id);
  for (const n of D.NODES.wood || []) if (!A.TREE[n.id] && !big('wood', n)) miss.push('tree:' + n.id);
  for (const n of D.NODES.mine || []) if (!A.ORE[n.id] && !big('mine', n)) miss.push('rock:' + n.id);
  for (const t of D.TOWNS) if (!A.TOWN[t.id]) miss.push('scene:' + t.id);
  for (const s of D.SKILLS) if (!A.iconSprite(s.id)) miss.push('skill-icon:' + s.id);
  for (const c of D.CROPS) for (let st = 0; st <= 3; st++) if (!A.plantStage(st, c.id)) miss.push('plant:' + c.id + ':' + st);
  return miss;
};

/* ---------- whole-number scales everywhere ----------
   CSS sizes boxes for layout; a pixel sprite inside must still be drawn at an exact multiple of its own size, or its
   pixels smear (1.5x) or vanish (0.94x) and it reads as low-res. After any change to the page, each sprite is snapped
   to the nearest whole multiple of its native size (large scenes round down so they never overflow), and kept from
   being squeezed by flex layouts. Reads first, then writes.
   27 Nov 2026 (visual audit: the snapper rescanned the whole page, forcing a layout, on every DOM change, several
   times a second): only the sprites a change touches are measured now, and only once the browser has laid them out.
   The MutationObserver's records name the added subtrees (and sprites whose src or class changed); each such sprite
   is handed to a ResizeObserver, which reports it in the same frame after layout, so reading its size forces nothing
   and it is snapped before it is painted. A sprite with no size yet (inside a hidden tab or panel) stays observed and
   is snapped the moment it gets one; a picture that loads late is observed again when it loads; a resize remeasures
   every sprite. The result is the same as the old full rescan. */
const NAT_ICON = 16, SEL = 'img.pxa, i.ic.pxi';
const listening = new WeakSet(), stats = { flushes: 0, measured: 0, ms: 0 };
let ro = null;
const watch = (el, fresh) => { if (!ro) return; if (fresh) ro.unobserve(el); ro.observe(el); };
/* a picture still loading (or given a new src) is measured once it has its size */
const onLoad = el => { if (listening.has(el)) return; listening.add(el); el.addEventListener('load', () => { listening.delete(el); watch(el, true); }, { once: true }); };
const snapEls = els => {
  const plan = [];
  for (const el of els) {
    const done = () => { if (ro) ro.unobserve(el); };
    if (!el.isConnected) { done(); continue; }
    if (el.closest('.combat-d .avatar')) { done(); continue; } /* the fight sizes its fighters to whole multiples in CSS by the stage's height */
    const lg = el.tagName === 'IMG' && el.naturalWidth && A.logicalOf && A.logicalOf(el.currentSrc || el.src), nat = el.tagName === 'IMG' ? (lg ? lg[0] : el.naturalWidth) : NAT_ICON, natH = el.tagName === 'IMG' ? (lg ? lg[1] : el.naturalHeight) : NAT_ICON;
    if (!nat) { done(); if (el.tagName === 'IMG') { el.dataset.snapWait = 1; onLoad(el); } continue; }
    const pad = el.tagName === 'IMG' && (el.dataset.do || el.getAttribute('role') === 'button') ? getComputedStyle(el) : null, padW = pad ? parseFloat(pad.paddingLeft) + parseFloat(pad.paddingRight) : 0, padH = pad ? parseFloat(pad.paddingTop) + parseFloat(pad.paddingBottom) : 0;
    const w = el.offsetWidth - padW; if (w <= 0) continue; /* stays observed: snapped when it is shown (never kept in a list: a hidden picture leaves with its page and is told nothing, so a list held every old page, its scene and all, for good; 23 Dec 2026); a picture that is a button keeps its margin inside the frame (6 Dec 2026) */
    done();
    const hh = el.offsetHeight - padH, byH = hh && hh / natH < w / nat, ratio = byH ? hh / natH : w / nat, k = nat >= 64 || byH ? Math.max(1, Math.floor(ratio + .001)) : Math.max(1, Math.round(ratio - .01));
    const want = nat * k; if (Math.abs(w - want) < .5 && el.dataset.snapped) continue;
    plan.push([el, want, natH * k, k]);
  }
  for (const [el, w, h, k] of plan) { /* a creature drawn at k times the detail (artImage's data-cre): its drawing at the scale it is shown at */
    if (el.dataset.cre && A.FINE && A.creatureFineUrl) { const u = A.creatureFineUrl(el.dataset.cre, el.dataset.view || 'front', k, w / k > 32); if (u && el.getAttribute('src') !== u) el.src = u; }
    else if (k > 1 && w / k === 16 && A.FINE && el.dataset.furn) { const u = Q.furnFineUrl(el.dataset.furn, el.dataset.furnIc, k); if (u && el.getAttribute('src') !== u) { el.src = u; el.dataset.fk = k; } }
    else if (k > 1 && w / k === 16 && A.FINE && (el.dataset.item || el.dataset.egg || (el.dataset.tip || '').startsWith('item:'))) { /* an item or egg drawn at k times the detail */
      const id = el.dataset.item || (el.dataset.tip || '').slice(5), u = el.dataset.egg ? (Q.eggUrl && Q.eggUrl(el.dataset.egg, k)) : (D.ITEMS[id] && Q.itemFineUrl ? Q.itemFineUrl(id, k) : null);
      if (u && el.getAttribute('src') !== u) { el.src = u; el.dataset.fk = k; } }
    el.style.setProperty('width', w + 'px', 'important'); el.style.setProperty('height', h + 'px', 'important'); el.style.setProperty('flex-shrink', '0'); el.style.setProperty('max-width', 'none', 'important'); el.style.setProperty('max-height', 'none', 'important'); el.dataset.snapped = 1; }
  return els.length;
};
const collect = node => { if (node.nodeType !== 1) return; if (node.matches(SEL)) watch(node); if (node.firstElementChild) for (const el of node.querySelectorAll(SEL)) watch(el); };
const observed = records => { for (const r of records) { if (r.type === 'childList') { for (const n of r.addedNodes) collect(n); }
  else if (r.target.matches && r.target.matches(SEL)) { watch(r.target, true); if (r.attributeName === 'src' && r.target.tagName === 'IMG') onLoad(r.target); } } };
if (typeof MutationObserver === 'function' && typeof ResizeObserver === 'function' && typeof document !== 'undefined' && document.documentElement) {
  ro = new ResizeObserver(entries => { const t0 = performance.now(); stats.flushes++; stats.measured += snapEls(entries.map(e => e.target)); stats.ms += performance.now() - t0; });
  const all = () => document.querySelectorAll(SEL).forEach(el => watch(el, true));
  const start = () => { new MutationObserver(observed).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'class'] }); all(); };
  if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  addEventListener('resize', () => { document.querySelectorAll('[data-snapped]').forEach(el => { el.style.removeProperty('width'); el.style.removeProperty('height'); delete el.dataset.snapped; }); all(); });
}
/* for tests and docs/motion-performance.md: batches measured, sprites measured, time spent, sprites waiting to be shown */
Q.snapStats = () => ({ flushes: stats.flushes, measured: stats.measured, ms: Math.round(stats.ms * 10) / 10, unsized: [...document.querySelectorAll(SEL)].filter(el => !el.offsetWidth).length });
/* a creature whose box the stylesheet makes larger than the size it was asked for (the Where to fight portraits: 40 in
   markup, 64 where the column is tall enough) is given the drawing at the detail it is shown at once the page is laid
   out (A.creatureFineUrl); looked at after each render, never per frame */
const fineCreatures = () => { if (!A.FINE || !A.creatureFineUrl) return; const z = Q.zoom || 1;
  for (const im of document.querySelectorAll('#view img[data-cre]')) { const lg = (A.natOf && A.natOf(im)[0]) || 32; if (lg !== 32 || !im.naturalWidth) continue; const k = Math.round(im.getBoundingClientRect().width / z / lg);
    if (k < 2 || Math.round(im.naturalWidth / lg) === k) continue; const u = A.creatureFineUrl(im.dataset.cre, im.dataset.view || 'front', k, false); if (u && (A.logicalOf(u) || [32])[0] === 32) im.src = u; } };
/* an item's or egg's 16 x 16 drawing shown at k x (a 32 or 48 px box) is drawn at k times the detail (A.fineUrl, finished on
   the fine grid like the hearth's keepsakes), one art pixel per design px; the 1x drawing stays for 16 px boxes */
Q.itemFineUrl = (id, K) => { if (!(K > 1) || !A.fineUrl || !A.itemSprite) return A.itemUrl(id);
  return A.fineUrl('hearthitem:' + id, K, () => { const sp = A.itemSprite(id); if (sp && sp.big && sp.fine > 1 && A.fineFinish) A.fineFinish(sp.big, sp.fine); return sp; }) || A.itemUrl(id); };
const fineSmall = () => { if (!A.FINE || !A.fineUrl) return; const z = Q.zoom || 1;
  for (const im of document.querySelectorAll('#view img[data-item], #view img[data-egg], #view img.pxa[data-tip^="item:"], #view img.sm-item[data-item]')) {
    const lg = A.logicalOf && A.logicalOf(im.src); if (lg ? lg[0] !== 16 : im.naturalWidth && im.naturalWidth !== 16) continue;
    const w = im.getBoundingClientRect().width / z, k = Math.round(w / 16); if (k < 2 || Math.abs(w - 16 * k) > .5 || +(im.dataset.fk || 1) === k) continue;
    const id = im.dataset.item || (im.dataset.tip && im.dataset.tip.startsWith('item:') ? im.dataset.tip.slice(5) : null);
    const u = im.dataset.egg ? (Q.eggUrl && Q.eggUrl(im.dataset.egg, k)) : (id && D.ITEMS[id] ? Q.itemFineUrl(id, k) : null); if (u) { im.src = u; im.dataset.fk = k; } } };
const r0 = UI.render; if (r0) UI.render = (...a) => { const r = r0(...a); try { fineCreatures(); fineSmall(); } catch (e) { /* a picture keeps its plain drawing */ } return r; };
})();