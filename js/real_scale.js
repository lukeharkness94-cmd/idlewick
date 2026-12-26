/* Idlewick: real sizes beside the hero outside combat (owner, 28 Nov 2026: "we need to consider scaling with the
   animals and also character in the home room - presume the main character is around 6 ft tall, a lot of the bosses
   should be larger larger but some of the small creatures should be barely up to his knee for example - consider scale
   in all of the skills to bring in realism").
   The fight stage already draws each fighter at its real height (js/combat_motion.js). This does the same wherever else
   the hero stands beside something, with the one rule in js/real_size.js (DQ.realScale): the hero is 1.83 m at the
   scene's hero scale, and each sprite is drawn at the whole number nearest its real height (or length), standing its
   lowest drawn pixel on the scene's ground line, never fractional, capped by the frame.
   - Hunting and Capture: the quarry or the beast in the activity scene (a chicken at the shin, a moose over the hero);
     a big one steps back so it never stands in the hero.
   - Fishing: the fish in the water, its own drawing at its real length (js/hand_swim_1.js), its mouth at the hook.
   - Woodcutting: the tree as tall as the frame lets it (every full-grown tree is taller than any stage).
   - The companion that keeps you company in a work scene (js/touches.js), standing beside the hero.
   - The beasts' homes: js/beast_homes.js sizes its own (4 to a hero pixel, 6 in the burrows).
   - The farm's livestock in the farm scene (js/farm_scene.js) and the companion on the hearth's rug (js/hearth.js)
     use DQ.realFit / DQ.realScale directly.
   Cards, the field guide, the shop and the collection keep their catalogue sizes. Presentation only: nothing is saved.
   tests/real-scale.cjs, docs/real-scale.md. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, A = Q.pixelArt, S = () => Q.S;
if (!A || !Q.realScale) return;
/* the drawing's own outline: from the art system when it drew it, else read from the loaded picture */
const read = new Map();
const boxOf = img => { const u = img && (img.getAttribute('src') || ''); if (!u) return null; const b = A.boxOf && A.boxOf(u); if (b) return b; if (read.has(u)) return read.get(u);
  if (!img.complete || !img.naturalWidth || !A.boxOfCanvas) return null;
  const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight; c.getContext('2d').drawImage(img, 0, 0); let r = A.boxOfCanvas(c);
  const lg = A.logicalOf && A.logicalOf(u), k = lg ? Math.max(1, Math.round(img.naturalWidth / lg[0])) : 1; /* a fine drawing: its box in logical pixels, the blocks it touches */
  if (r && k > 1) { r = { x0: Math.floor(r.x0 / k), y0: Math.floor(r.y0 / k), x1: Math.floor(r.x1 / k), y1: Math.floor(r.y1 / k), cw: lg[0], ch: lg[1] }; r.w = r.x1 - r.x0 + 1; r.h = r.y1 - r.y0 + 1; }
  read.set(u, r); return r; };
Q.spriteBox = boxOf;
/* size one picture: o = { kind, id, heroK, maxPx, maxW, ground (stand the lowest drawn pixel on the box's bottom) } */
Q.realFit = (img, o) => {
  if (!img) return null; const b = boxOf(img);
  if (!b) { if (!img.dataset.realWait) { img.dataset.realWait = 1; img.addEventListener('load', () => { delete img.dataset.realWait; Q.realFit(img, o); }, { once: true }); } return null; }
  const r = Q.realScale({ kind: o.kind, id: o.id, size: o.size, drawn: b.h, drawnW: b.w, heroK: o.heroK || 3, maxPx: o.maxPx, maxW: o.maxW }), s = r.s, w = b.cw * s, h = b.ch * s;
  if (+img.dataset.realScale !== s || img.getAttribute('width') !== String(w)) {
    img.setAttribute('width', w); img.setAttribute('height', h);
    for (const [p, v] of [['width', w + 'px'], ['height', h + 'px'], ['max-width', 'none'], ['max-height', 'none']]) img.style.setProperty(p, v, 'important');
    img.dataset.snapped = 1; img.dataset.realScale = s; }
  img.dataset.realWant = r.want; if (r.wants64) img.dataset.wants64 = 1; else delete img.dataset.wants64;
  if (o.ground) img.style.marginBottom = -((b.ch - 1 - b.y1) * s) + 'px';
  /* one pixel size (owner, 5 Dec 2026): shown at s x, the creature is its own drawing painted at s times the detail
     (A.creatureFineUrl), one art pixel per design px; the same logical size, so the same box, scale and ground line */
  if (o.art && A.FINE && A.creatureFineUrl) { /* (at 1x, its plain drawing: never a finer one shrunk) */ const big = (A.natOf ? A.natOf(img) : [32])[0] > 32, fu = A.creatureFineUrl(o.art, o.view || 'front', s, big);
    if (fu && img.getAttribute('src') !== fu) img.src = fu; }
  return { ...r, box: b, w: b.w * s, h: b.h * s };
};
/* the hero's page scale in the activity scenes (the 72 x 96 figure, ui_core.js) */
const HERO_K = 3, GROUND = 12;
const sceneH = sc => Math.max(96, (sc.offsetHeight || 160) - GROUND);
/* hunting, capture, fishing and woodcutting: the scene's target */
const KINDS = { hunt: 'creature', capture: 'myth', fish: 'fish', wood: 'tree' };
/* a fish in the water (owner, 26 Dec 2026): drawn at its real length, so shown at 1x. The rig (js/work_rig.js)
   puts its mouth at the hook from these: how long it is (reach), how much lower a deep one swims so its back stays under
   the surface (deep, let go as the rod lifts it), how much higher a small one hangs from the line (up) and how far it can come up from without leaving the picture (dive). */
const fitSwim = (sc, tgt, img, id) => { const z = A.SWIM[id], u = A.swimUrl(id); if (img.getAttribute('src') !== u) img.src = u;
  if (img.getAttribute('width') !== String(z.w)) { img.setAttribute('width', z.w); img.setAttribute('height', z.h);
    for (const [p, v] of [['width', z.w + 'px'], ['height', z.h + 'px'], ['max-width', 'none'], ['max-height', 'none']]) img.style.setProperty(p, v, 'important'); }
  img.dataset.snapped = 1; img.dataset.realScale = 1; const deep = Math.max(0, Math.round(z.h / 2) - 8);
  tgt.dataset.reach = Math.round(z.w / 2) - 2; tgt.dataset.deep = deep; tgt.dataset.up = Math.max(0, 14 - Math.round(z.h / 2)); tgt.dataset.dive = Math.max(1, Math.min(10, Math.round((50 - deep - z.h / 2) / HERO_K))); };
const fitScene = sc => {
  const kind = sc.dataset.kind, k = KINDS[kind]; if (!k) return;
  const tgt = sc.querySelector(':scope > .scene-target'), img = tgt && tgt.querySelector('img'); if (!img || tgt.classList.contains('on-station')) return;
  const id = sc.dataset.task, W = sc.offsetWidth || 450;
  if (kind === 'fish' && A.swimUrl && A.SWIM[id]) return fitSwim(sc, tgt, img, id);
  /* a big creature with a 64 x 64 side drawing (js/pixel_big_beasts.js) stands in it, at half the scale, so its pixels
     match the hero's (owner, 29 Nov 2026) */
  /* a tree as tall as the stage (js/pixel_nodes.js A.treeTallUrl): trunk and lower crown at the scene's own 3x */
  if (kind === 'wood' && A.treeTallUrl) { const tall = A.treeTallUrl(id); if (tall) { if (img.getAttribute('src') !== tall) img.src = tall;
    /* at the hero's own 3x, standing on the ground line; the stage's frame crops the crown (a tree is taller than any stage) */
    const w = 64 * HERO_K, h = 100 * HERO_K; if (img.getAttribute('width') !== String(w)) { img.setAttribute('width', w); img.setAttribute('height', h);
      for (const [p, v] of [['width', w + 'px'], ['height', h + 'px'], ['max-width', 'none'], ['max-height', 'none']]) img.style.setProperty(p, v, 'important'); }
    img.dataset.snapped = 1; img.dataset.realScale = HERO_K; const tb = boxOf(img); if (tb) img.style.marginBottom = -((tb.ch - 1 - tb.y1) * HERO_K) + 'px'; else img.addEventListener('load', () => { const b2 = boxOf(img); if (b2) img.style.marginBottom = -((b2.ch - 1 - b2.y1) * HERO_K) + 'px'; }, { once: true }); return; } }
  if ((kind === 'hunt' || kind === 'capture') && A.creatureBigViewUrl) { const big = A.creatureBigViewUrl(String(id).replace(/^wild_/, ''), 'side'); if (big && img.getAttribute('src') !== big && (A.natOf ? A.natOf(img)[0] : 0) < 64) { img.src = big; delete img.dataset.realScale; } } /* (or its fine drawing, realFit) */
  /* no creature's pixels bigger than the hero's (owner, 29 Nov and 5 Dec 2026: one pixel size): the quarry or beast is
     drawn at the detail of the scale it stands at (realFit's art), so a moose at 6x has as fine a pixel as a hen */
  const beast = kind === 'hunt' || kind === 'capture', fitIt = () => Q.realFit(img, { kind: k, id, heroK: HERO_K, maxPx: kind === 'fish' ? 54 : sceneH(sc), maxW: kind === 'fish' ? W * .6 : W * .62, ground: beast, art: beast ? String(id).replace(/^wild_/, '') : null, view: 'side' });
  const r = fitIt();
  if (!r) return;
  /* a big beast stands back from the hero rather than in them: the hero stands `stand` district px left of the middle
     (js/work_rig.js SPEC), their front about 19 of their 24 px across; the beast's own left edge keeps a step clear,
     and its right edge stays in the scene. A flex item's left margin moves it by half. */
  /* a long fish swims out past the end of the jetty (about 10 district px left of the middle), not under it */
  if (kind === 'hunt' || kind === 'capture' || kind === 'fish') { const spec = Q.workRig && Q.workRig.SPEC[kind], stand = (spec && spec.stand) || 56, b = r.box, s = r.s;
    const clear = kind === 'fish' ? -10 * HERO_K : -stand * HERO_K + 19 * HERO_K + 8;
    const need = clear + b.cw * s / 2 - b.x0 * s, room = W / 2 - (b.x1 + 1) * s + b.cw * s / 2 - 4, shift = Math.round(Math.max(0, Math.min(need, room)));
    tgt.style.marginLeft = shift ? 2 * shift + 'px' : ''; }
};
/* the companion beside the hero in a work scene (js/touches.js) */
/* the drawing a beast is shown with (Q.petSprite): its own, else the creature it is drawn as */
const petArtKey = id => { const p = D.PET && D.PET[id], own = S().pets && S().pets.owned && S().pets.owned[id];
  if (own && own.evolved && A.hasCreature && A.hasCreature('evolved:' + id)) return 'evolved:' + id; /* fully bonded: with its gift, wherever it stands */
  return p ? (A.hasCreature && A.hasCreature(p.id) ? p.id : p.mon || p.id) : id; };
Q.petArtKey = petArtKey;
const fitPet = sc => { const box = sc.querySelector(':scope > .scene-pet'), img = box && box.querySelector('img'), id = S().pets && S().pets.active; if (!img || !id) return;
  const r = Q.realFit(img, { kind: 'beast', id, heroK: HERO_K, maxPx: Math.min(sceneH(sc), 110), maxW: 120, ground: !box.classList.contains('floats'), art: petArtKey(id) });
  if (r) box.style.setProperty('--pet-w', Math.max(12, (r.box.x1 + 1) * r.s - 6) + 'px'); };
/* the farm's livestock in the pasture (js/farm_scene.js), standing a little up the scene, behind the plot */
const fitStock = sc => sc.querySelectorAll('.farm-animal').forEach(img => Q.realFit(img, { kind: 'livestock', id: img.dataset.id, heroK: HERO_K, maxPx: sceneH(sc) - 36, maxW: 140, ground: true, art: (img.dataset.art || img.dataset.id) === 'hen' ? 'chicken' : img.dataset.art || img.dataset.id, view: 'side' }));
const apply = () => { const v = document.getElementById('view'); if (!v) return;
  v.querySelectorAll('.activity-scene[data-kind]').forEach(sc => { fitScene(sc); fitPet(sc); if (sc.dataset.kind === 'farm') fitStock(sc); }); };
Q.realScaleApply = apply;
const render0 = UI.render;
UI.render = (...a) => { const r = render0(...a); try { apply(); } catch (e) { console.error('real scale', e); } return r; };
addEventListener('resize', () => { try { requestAnimationFrame(apply); } catch (e) { /* the next render sizes them */ } });
/* what wants a bigger drawing, for docs/real-scale.md and the test: every hunting animal, mythical beast, companion and
   farm animal, at the activity scenes' hero scale, measured from its own drawing (the side view, as the scenes show) */
Q.realScaleReport = (maxPx = 148, maxW = 279) => { const out = [];
  const one = (group, kind, id, u, name) => { if (!u) return; const b = A.boxOf && A.boxOf(u); if (!b) return; const r = Q.realScale({ kind, id, drawn: b.h, drawnW: b.w, heroK: HERO_K, maxPx, maxW }); out.push({ group, id, name, h: r.size.h, l: r.size.l, drawn: b.h, drawnW: b.w, s: r.s, want: r.want, wants64: r.wants64 }); };
  const side = id => (A.creatureViewUrl && A.creatureViewUrl(id, 'side')) || (A.hasCreature && A.hasCreature(id) ? A.creatureUrl(id) : null);
  for (const id of D.HUNT_GROUND || []) one('hunting', 'creature', id, side(id), D.MON[id] && D.MON[id].name);
  for (const m of D.MYTHS || []) one('myth', 'myth', m.id, side(m.id), m.name);
  for (const p of D.PETS || []) if (!/^wild_/.test(p.id)) { const k = A.hasCreature && A.hasCreature(p.id) ? p.id : p.mon || p.id; one('companion', 'beast', p.id, A.hasCreature && A.hasCreature(k) ? A.creatureUrl(k) : null, p.name + ' (' + p.kind + ')'); }
  for (const a of D.ANIMALS || []) one('livestock', 'livestock', a.id, side(a.id === 'hen' ? 'chicken' : a.id), a.name);
  return out; };
})();
