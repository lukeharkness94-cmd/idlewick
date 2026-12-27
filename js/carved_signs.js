/* Idlewick: carved village signs (owner, 4 Dec 2026: docs/handoff-archive.md (carpentry-core-proposal) approved as written). In the
   Carpentry workshop you choose a restored building and a motif that suits what happens there; the carved sign then
   hangs outside it in the town scene (js/town_scene.js draws `extras.signs`, js/pixel_runtime.js keys the scene on
   them). Appearance only: no bonus, no XP. A carving takes two planks; carving again replaces the sign. Saved in
   S.signs = { projectId: motifId }; the spend and the save happen together or not at all. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui || (DQ.ui = {}), S = () => DQ.S, A = DQ.pixelArt;
const esc = DQ.esc || (s => String(s));
/* 7 x 7 motifs, cut into the board: '#' the carved line, 'o' its painted accent */
const M = (name, col, rows, fits) => ({ name, col, rows, fits });
D.SIGN_MOTIFS = {
  fish:    M('Fish', '#7ab0d0', ['.......', '.##...#', '#o###.#', '#######', '#####.#', '.##...#', '.......'], /jetty|nets|weir|smoke|pond|salt|boat|cistern|baths/),
  hammer:  M('Hammer', '#b8bcc8', ['.#####.', '.#ooo#.', '.#####.', '...#...', '...#...', '...#...', '...#...'], /forge|smelter|armoury|assay|lift|gate|kiln|tannery/),
  loaf:    M('Loaf', '#e0b060', ['.......', '..###..', '.#o#o#.', '#######', '#######', '.#####.', '.......'], /inn|hearth|granary|market|hall|camp|refuge|windmill/),
  tankard: M('Tankard', '#d8c890', ['.......', '.####..', '.#oo###', '.#oo#.#', '.#oo###', '.####..', '.......'], /inn|hall|refuge|camp|baths|market/),
  book:    M('Book', '#c86a5a', ['.......', '###.###', '#o###o#', '#o###o#', '#o###o#', '###.###', '.......'], /library|archive|scriptorium|assay|shrine|herbary/),
  leaf:    M('Leaf', '#7ab860', ['....##.', '..####.', '.##o##.', '.#o###.', '.####..', '.##....', '#......'], /garden|herbary|terraces|pond|windmill|granary|boardwalk/),
  anchor:  M('Anchor', '#9aa8b8', ['..#o#..', '..###..', '...#...', '.#####.', '#..#..#', '#..#..#', '.#####.'], /jetty|boat|beacon|nets|salt|weir/),
  lantern: M('Lantern', '#f0c050', ['..###..', '.#####.', '.#ooo#.', '.#ooo#.', '.#ooo#.', '.#####.', '..###..'], /lantern|lamps|beacon|watch|ward|shrine|tower|well/),
  bell:    M('Bell', '#e0b040', ['...#...', '..###..', '.#ooo#.', '.#ooo#.', '#######', '...#...', '.......'], /bell|chimes|tower|gate|throne|bridge|eyrie/),
  star:    M('Star', '#f0e0a0', ['...#...', '...#...', '.#####.', '###o###', '.#####.', '..#.#..', '.#...#.'], /./)
};
const ORDER = Object.keys(D.SIGN_MOTIFS);
D.SIGN_COST = { plank_normal: 2 };
/* the motifs offered for a building: the ones that suit its work, then the star, three at least */
DQ.signMotifsFor = id => { const p = (D.PROJECTS || {})[id]; if (!p) return []; const key = id + ' ' + (p.art || '');
  const fit = ORDER.filter(m => m !== 'star' && D.SIGN_MOTIFS[m].fits.test(key));
  for (const m of ['lantern', 'leaf', 'loaf']) if (fit.length < 2 && !fit.includes(m)) fit.push(m);
  return [...fit.slice(0, 4), 'star']; };
/* the sign: a small oak board on an iron bracket (11 x 12), the motif cut in and painted */
const boards = {};
A.signBoard = m => { const mo = D.SIGN_MOTIFS[m]; if (!mo) return null; if (boards[m]) return boards[m]; if (A.HANDMADE && A.HANDMADE.HANGERS && A.HANDMADE.HANGERS[m]) return (boards[m] = A.signHung(m, 1));
  const c = document.createElement('canvas'); c.width = 11; c.height = 12; const x = c.getContext('2d'), f = (col, X, Y, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };
  f('#2f323b', 0, 0, 11, 1); f('#7c8085', 1, 0, 9, 1); f('#2f323b', 2, 1, 1, 2); f('#2f323b', 8, 1, 1, 2);   /* bracket and two hooks */
  f('#1a1008', 0, 2, 11, 10); f('#8a6038', 1, 3, 9, 8); f('#a67a48', 1, 3, 9, 1); f('#6e4a2a', 1, 10, 9, 1);     /* the board, lit from the top left */
  mo.rows.forEach((row, r) => [...row].forEach((ch, q) => { if (ch === '#') f('#2e1c0e', 2 + q, 3 + r); else if (ch === 'o') f(mo.col, 2 + q, 3 + r); }));
  return (boards[m] = c); };
/* the same sign as it hangs in a town, at the detail the town is painted at (js/hand_places_4.js; the sheet's board from 3 up) */
const hung = {};
A.signHung = (m, k = 1) => { const H = A.HANDMADE, f = H && ((k > 2 && H.SIGNS && H.SIGNS[m]) || (H.HANGERS && H.HANGERS[m])), key = m + '@' + k; if (!f || !A.atScale) return A.signBoard(m); if (hung[key]) return hung[key];
  const c = A.toCanvas(A.atScale(k, () => H.sprOf(f(), 11, 12))); c.lw = 11; c.lh = 12; c.fineK = k; return (hung[key] = c); };
/* on the sheet it is the hand-drawn board, 44 x 48 (js/hand_places_3.js), at 4 to a logical pixel or a whole multiple of that */
A.signUrl = (m, k = 4) => { const H = A.HANDMADE, f = H && H.SIGNS && H.SIGNS[m], c = f && k % 4 === 0 ? A.toCanvas(H.sprOf(f())) : A.signBoard(m); if (!c) return ''; const o = document.createElement('canvas'); o.width = 11 * k; o.height = 12 * k; const x = o.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, o.width, o.height); return o.toDataURL(); };
/* state */
const Z = () => { const s = S(); if (!s.signs || typeof s.signs !== 'object' || Array.isArray(s.signs)) s.signs = {}; return s.signs; };
(DQ.saveChecks = DQ.saveChecks || []).push(st => { const z = st.signs; if (!z || typeof z !== 'object' || Array.isArray(z)) { st.signs = {}; return; }
  for (const k of Object.keys(z)) if (!(D.PROJECTS || {})[k] || !D.SIGN_MOTIFS[z[k]]) delete z[k]; });
DQ.signOf = id => (S() && Z()[id]) || null;
/* buildings that can carry a sign: restored, not a hidden relic's plot */
DQ.signSites = () => Object.keys(D.PROJECTS || {}).filter(id => S().projects[id]);
DQ.signsShown = town => { const out = {}; if (!S()) return out; const z = Z(); for (const id of Object.keys(z)) if (D.PROJECTS[id] && D.PROJECTS[id].town === town && S().projects[id] && !(S().damaged || {})[id]) out[id] = z[id]; return out; };
const placeName = id => { const p = D.PROJECTS[id]; return (p.place || p.name || id).replace(/^(Restore|Reopen|Rekindle|Plant|Raise|Repair|Rebuild|Relight|Mend|Clear|Light|Rake|Fire|Stock|Rehang|Lay|Restock|Hang|Replant|Pitch|Dig out|Tend) /, '').replace(/^the /, '').replace(/^./, c => c.toUpperCase()); };
DQ.signPlace = placeName;
DQ.signWhy = (id, m) => { if (DQ.forecasting) return 'Not in a forecast.'; if (!DQ.skillUnlocked || !DQ.skillUnlocked('carpentry')) return 'Learn Carpentry first.';
  if (!D.PROJECTS[id] || !S().projects[id]) return 'Restore the building first.'; if (!DQ.signMotifsFor(id).includes(m)) return 'That motif does not suit this building.';
  if (Z()[id] === m) return 'That sign already hangs there.'; if ((DQ.have ? DQ.have('plank_normal') : 0) < D.SIGN_COST.plank_normal) return `You need ${D.SIGN_COST.plank_normal} planks.`; return ''; };
DQ.carveSign = (id, m) => { if (DQ.signWhy(id, m)) return false; const before = JSON.parse(JSON.stringify(S()));
  DQ.take('plank_normal', D.SIGN_COST.plank_normal); Z()[id] = m;
  if (DQ.save && DQ.save() === false) { DQ.S = before; DQ.fxDirty && DQ.fxDirty(); DQ.invDirty = true; DQ.toast && DQ.toast('Could not save, so the board stays uncarved.', true); return false; }
  if (!(DQ.sim && DQ.sim.on)) { DQ.log && DQ.log(`You carve a ${D.SIGN_MOTIFS[m].name.toLowerCase()} sign for the ${placeName(id).toLowerCase()}. It hangs outside now.`, 'good'); DQ.sfx && DQ.sfx('craft'); }
  return true; };
/* the workshop's sheet: buildings as buttons, the motifs that suit the chosen one, a large preview */
let pick = null, motif = null;
const sheet = () => { const sites = DQ.signSites(); if (!sites.includes(pick)) pick = sites.find(id => D.PROJECTS[id].town === S().town) || sites[0] || null;
  if (!sites.length) return UI.emptyState ? UI.emptyState('bench', 'Nothing to hang a sign on yet.', 'Restore a building in Town, then carve its sign here.') : '<p>Restore a building in Town, then carve its sign here.</p>';
  const ms = DQ.signMotifsFor(pick), cur = DQ.signOf(pick); if (!ms.includes(motif)) motif = cur && ms.includes(cur) ? cur : ms[0];
  const towns = [...new Set(sites.map(id => D.PROJECTS[id].town))];
  const siteBtns = towns.map(t => `<div class="sg-town"><small class="k">${esc(D.TOWN[t].name)}</small><div class="sg-row">${sites.filter(id => D.PROJECTS[id].town === t).map(id => `<button class="btn sm ${id === pick ? 'on' : ''}" data-do="signpick" data-a="${id}" aria-pressed="${id === pick}">${esc(placeName(id))}${DQ.signOf(id) ? ' ✓' : ''}</button>`).join('')}</div></div>`).join('');
  const motifBtns = ms.map(m => `<button class="btn sg-motif ${m === motif ? 'on' : ''}" data-do="signmotif" data-a="${m}" aria-pressed="${m === motif}"><img class="px" src="${A.signUrl(m, 4)}" width="44" height="48" alt=""><span>${esc(D.SIGN_MOTIFS[m].name)}</span></button>`).join('');
  const why = DQ.signWhy(pick, motif), held = DQ.have ? DQ.have('plank_normal') : 0;
  return `<div class="sg-sheet"><div class="sg-sites">${siteBtns}</div>
    <div class="sg-work"><div class="sg-preview"><img class="px" src="${A.signUrl(motif, 8)}" width="88" height="96" alt="${esc(D.SIGN_MOTIFS[motif].name)} sign"></div>
      <div class="sg-side"><b>${esc(placeName(pick))}</b><small>${cur ? `Hangs there now: ${esc(D.SIGN_MOTIFS[cur].name.toLowerCase())}. A new carving replaces it.` : 'No sign yet. Yours will hang outside in the town.'}</small>
        <div class="sg-row sg-motifs" role="group" aria-label="Motif">${motifBtns}</div>
        <div class="sg-row">${UI.needTiles ? UI.needTiles(D.SIGN_COST) : `Planks ${held} / ${D.SIGN_COST.plank_normal}`}<button class="btn primary" data-do="signcarve" ${why ? 'disabled' : ''}>Carve sign</button></div>
        ${why ? `<small class="warn">${esc(why)}</small>` : ''}</div></div></div>`; };
const open = () => DQ.modal({ title: 'Carve a sign', wide: true, body: sheet() });
UI.DO = UI.DO || {};
UI.DO.signs = id => { if (id && D.PROJECTS[id] && id !== pick) { pick = id; motif = null; } open(); };
UI.DO.signpick = id => { pick = id; motif = null; open(); };
UI.DO.signmotif = m => { motif = m; open(); };
UI.DO.signcarve = () => { if (DQ.carveSign(pick, motif)) { DQ.sceneDirty && DQ.sceneDirty(); open(); UI.renderHud && UI.renderHud(); } };
/* the way in: Carpentry's Joinery tab has it beside the building's other work (js/joinery.js, 24 Dec 2026); without that
   tab it is a button on the Carpentry page, beside its categories */
if (UI.V && UI.V.carpentry) { const v0 = UI.V.carpentry; UI.V.carpentry = (...a) => { const h = v0(...a); if (UI.joineryPage || typeof h !== 'string' || !DQ.skillUnlocked || !DQ.skillUnlocked('carpentry')) return h;
  /* the left-to-right bench (lr-cats) puts it under the categories; the older toolbar before its filter switch */
  let at = h.indexOf('<span class="lr-push"'); if (at < 0) at = h.indexOf('<span class="filter-sep"'); if (at < 0) return h;
  return h.slice(0, at) + `<button class="btn sm sg-open" data-do="signs" data-tip="text:Carve a sign for a building you have restored. It hangs outside in the town.">${DQ.ico ? DQ.ico('carpentry') : ''}Carve a sign</button>` + h.slice(at); }; }
})();
