/* Idlewick: the Exploration page as a map you fill in, and what the walks add to the world map (programme step 7; owner,
   24 Dec 2026: "A map you fill in", "Help the towns beside it", "Three long walks"; the rules are js/charts.js and
   js/ruins.js, the data js/chart_data.js, the drawings js/hand_landmarks_1.js and _2.js).

   Read left to right: where to walk (a row a town, then the long walks), the place itself with the hero out on the road
   beside that town's own piece of the map, and what walks there are looking for. A town's row is its survey until the
   chart is made and its walks from then on. Under the map on the right stands what turned up: the ruin and what to make of
   it, or the places found so far. Nothing here starts a walk but the gold button. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, C = D.CHART, A = Q.pixelArt, S = () => Q.S, { esc, ico } = Q;
if (!C || !Q.placeHas || !UI || !UI.V || !UI.V.recipes) return;
const SK = 'exploration', low = t => t.replace(/^The /, 'the '), townName = t => low(D.TOWN[t].name), item = id => D.ITEMS[id];
const tip = t => `data-tip="text:${esc(t)}"`, calm = () => S().settings.reduceFx || matchMedia('(prefers-reduced-motion: reduce)').matches;
const count = (n, id) => `${n} ${Q.countName ? Q.countName(n, Q.lowItem(item(id).name)) : Q.lowItem(item(id).name)}`;
const list = L => L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} and ${L[L.length - 1]}`;

/* ---------- pictures: each drawing once, as a canvas and as a url ---------- */
const HM = () => A && A.HANDMADE, cans = {}, urls = {};
const can = key => { if (cans[key]) return cans[key]; const m = HM(), f = m && m.MARK && m.MARK[key], g = key.startsWith('town:') ? m && m.MAP && m.MAP.town(key.slice(5)) : f && f(); return g && UI.mapPicture ? (cans[key] = UI.mapPicture(g)) : null; };
const url = key => urls[key] || (can(key) ? (urls[key] = can(key).toDataURL()) : '');
const img = Q.markImg = (key, k, cls = '') => { const c = can(key); return c ? `<img class="px ${cls}" src="${url(key)}" width="${c.width * k}" height="${c.height * k}" alt="" draggable="false">` : ''; };
/* a place's picture on the map; `big` is the ruin's own portrait */
const markOf = (town, kind, big) => { if (kind !== 'ruin') return `${town}:${kind}`; const use = Q.ruinUse(town); return big ? `${town}:${use || 'ruin'}` : `${town}:spot${use ? ':' + use : ''}`; };

/* ---------- what's been found, for this page and the world map ---------- */
UI.mapMarks = () => { if (!S()) return []; const out = [];
  for (const t of D.TOWNS) for (const k of C.kinds) if (C.towns[t.id] && Q.placeHas(t.id, k)) { const p = C.towns[t.id][k], use = k === 'ruin' && Q.ruinUse(t.id); out.push({ key: markOf(t.id, k), town: t.id, kind: k, x: p.at[0], y: p.at[1], name: p.name, say: use ? `${C.uses[use].name}. ${Q.ruinSays(t.id, use)}` : p.line }); }
  for (const w of C.long) if (Q.longFound(w.id)) out.push({ key: w.id, walk: w.id, x: w.mark.at[0], y: w.mark.at[1], name: w.mark.name, say: w.mark.line });
  if (Q.shipOpen && Q.shipOpen()) out.push({ key: 'ship:card', walk: 'ship', x: 196, y: 108, name: 'The Good Intentions', say: D.TOWN_EVENTS.town.saltmere.line });
  return out.filter(m => can(m.key)).map(m => ({ ...m, w: can(m.key).width, h: can(m.key).height, url: url(m.key) })).sort((a, b) => a.y - b.y); };

/* ---------- a long walk's line on the map: red dashes, two pixels wide, drawn pixel by pixel like the rest of it ---------- */
const lines = {};
const lineOf = w => { if (lines[w.id]) return lines[w.id]; const P = w.path, pts = [];
  for (let i = 0; i < P.length - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
    for (let s = 0; s < 24; s++) { const t = s / 24, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); pts.push([f(0), f(1)]); } }
  pts.push(P[P.length - 1]); let len = 0; const at = [0]; for (let i = 1; i < pts.length; i++) at.push(len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return (lines[w.id] = { pts, at, len }); };
/* where along it the hero is, 0 to 1 */
const along = (w, f) => { const L = lineOf(w), d = Math.max(0, Math.min(1, f)) * L.len; let i = L.at.findIndex(v => v >= d); if (i <= 0) return L.pts[i < 0 ? L.pts.length - 1 : 0]; const a = L.pts[i - 1], b = L.pts[i], t = (d - L.at[i - 1]) / (L.at[i] - L.at[i - 1] || 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
const dashes = (x, w, ox, oy) => { const L = lineOf(w); for (const [col, off] of [['#5a2a24', 1], ['#b8433a', 0]]) { x.fillStyle = col; for (let d = 0; d < L.len; d += .5) if (d % 9 < 5.5) { const p = along(w, d / L.len); x.fillRect(Math.round(p[0] - ox), Math.round(p[1] - oy) + off, 2, 2); } } };
/* walked at least once, or being walked now */
const walked = w => !!((S().mast || {})['recipe:' + w.id] || Q.longCount(w.id) || (Q.act && Q.act.id === w.id));
let routesPic = {};
UI.mapRoutes = () => { const L = S() ? C.long.filter(walked) : []; if (!L.length) return ''; const key = L.map(w => w.id).join(); if (routesPic[key]) return routesPic[key];
  const c = document.createElement('canvas'); c.width = 490; c.height = 250; const x = c.getContext('2d'); for (const w of L) dashes(x, w, 0, 0); return (routesPic = { [key]: c.toDataURL() })[key]; };

/* ---------- a town's own piece of the map ---------- */
const BOX = [130, 90], LONG = [260, 180];
/* a narrower window shows less of a long walk's map (css/chart.css, .walk-far) */
const narrow = () => document.documentElement.classList.contains('lw-1800'), longBox = () => narrow() ? [215, 170] : LONG;
const boxOf = (t, k) => { const p = C.towns[t][k], c = can(k === 'ruin' ? `${t}:spot:lookout` : `${t}:${k}`), w = c ? c.width : 24, h = c ? c.height : 22; return [p.at[0] - w / 2, p.at[1] - h, p.at[0] + w / 2, p.at[1]]; };
/* centred on its places, and never past the paper's edge */
const hold = (v, half, most) => Math.max(half - 8, Math.min(most + 8 - half, v));
const middle = (L, [w, h]) => [Math.round(hold((Math.min(...L.map(b => b[0])) + Math.max(...L.map(b => b[2]))) / 2, w / 2, 490)), Math.round(hold((Math.min(...L.map(b => b[1])) + Math.max(...L.map(b => b[3])) + 6) / 2, h / 2, 250))];
const townBox = t => [D.TOWN[t].x / 2 - 16, D.TOWN[t].y / 2 - 19, D.TOWN[t].x / 2 + 16, D.TOWN[t].y / 2 + 7];
const chartArt = {};
const pieceUrl = (key, [cx, cy], [w, h], walk, look) => { const sig = [key, w, Q.sheetKey ? Q.sheetKey() : '', look || '', UI.mapMarks().map(m => m.key).join()].join('|'); if (chartArt[key] && chartArt[key].sig === sig) return chartArt[key].url;
  const sheet = UI.mapSheet && UI.mapSheet(), M = HM().MAP; if (!sheet) return ''; const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'), x0 = cx - w / 2, y0 = cy - h / 2;
  x.drawImage(sheet, -(x0 + M.ox), -(y0 + M.oy)); if (walk) dashes(x, walk, x0, y0);
  const put = (k, px, py) => { const p = can(k); if (p) x.drawImage(p, Math.round(px - x0), Math.round(py - y0)); };
  if (look) { const [lx, ly, rx, ry] = boxOf(key, look), r = can('ring'); if (r) put('ring', (lx + rx) / 2 - r.width / 2, (ly + ry) / 2 - r.height / 2); }
  for (const m of UI.mapMarks()) put(m.key, m.x - m.w / 2, m.y - m.h);
  for (const t of D.TOWNS) if (Q.townUnlocked(t.id)) put('town:' + t.id, t.x / 2 - 16, t.y / 2 - 19);
  return (chartArt[key] = { sig, url: c.toDataURL() }).url; };
/* names go where they cover the fewest pictures and no other name: under the place, else over it or beside it */
const labels = (things, [cx, cy], [w, h], k) => { const px = 8.6 / k, th = 20 / k, taken = things.map(t => t.box), out = [];
  for (const t of things) { const [a, b, c, d] = t.box, tw = t.name.length * px, mx = (a + c) / 2, cand = [[mx, d + th / 2 + 1], [mx, b - th / 2 - 1], [c + tw / 2 + 2, (b + d) / 2], [a - tw / 2 - 2, (b + d) / 2]];
    const best = cand.map(([x, y], i) => { const X = Math.max(cx - w / 2 + tw / 2 + 2, Math.min(cx + w / 2 - tw / 2 - 2, x)), Y = Math.max(cy - h / 2 + th / 2 + 1, Math.min(cy + h / 2 - th / 2 - 1, y)), R = [X - tw / 2, Y - th / 2, X + tw / 2, Y + th / 2];
      return { X, Y, R, cost: i * 12 + taken.reduce((n, B) => n + Math.max(0, Math.min(R[2], B[2]) - Math.max(R[0], B[0])) * Math.max(0, Math.min(R[3], B[3]) - Math.max(R[1], B[1])) * (B.txt ? 6 : 1), 0) }; }).sort((p, q) => p.cost - q.cost)[0];
    best.R.txt = true; taken.push(best.R); out.push({ name: t.name, dx: best.X - cx, dy: best.Y - cy, cls: t.cls || '' }); }
  return out; };
const mapHtml = (key, mid, box, k, things, extra) => { const art = pieceUrl(key, mid, box, extra.walk, extra.look), M = `var(--ck${k})`;
  return `<div class="ch-map" role="img" aria-label="${esc(extra.say)}"><span class="ch-sheet" style="background-image:url(${art});width:calc(${box[0]}px*${M});height:calc(${box[1]}px*${M})"></span>${labels(things, mid, box, k === 'l' ? 2 : narrow() ? 3 : 4).map(l => `<span class="ch-name ${l.cls}" style="left:calc(50% + ${l.dx.toFixed(1)}px*${M});top:calc(50% + ${l.dy.toFixed(1)}px*${M})">${esc(l.name)}</span>`).join('')}${extra.html || ''}</div>`; };
const townMap = t => { const mid = middle([townBox(t), ...C.kinds.map(k => boxOf(t, k))], BOX), charted = Q.surveyKnown(t), got = C.kinds.filter(k => Q.placeHas(t, k));
  const things = [{ name: Q.townUnlocked(t) ? D.TOWN[t].name : '???', box: townBox(t), cls: 'town' }, ...got.map(k => ({ name: C.towns[t][k].name, box: boxOf(t, k) }))];
  return mapHtml(t, mid, BOX, 's', things, { look: charted ? Q.placeLook(t) : null, say: `The map round ${townName(t)}${got.length ? `, with ${list(got.map(k => Q.lowPlace(C.towns[t][k].name)))}` : ''}` }); };
const longMap = w => { const L = lineOf(w).pts, LB = longBox(), mid = middle([...L.map(p => [p[0], p[1], p[0], p[1]]), ...w.towns.map(townBox)], LB), found = Q.longFound(w.id), c = can(w.id);
  const things = w.towns.map(t => ({ name: Q.townUnlocked(t) ? D.TOWN[t].name : '???', box: townBox(t), cls: 'town' })); if (found && c) things.push({ name: w.mark.name, box: [w.mark.at[0] - c.width / 2, w.mark.at[1] - c.height, w.mark.at[0] + c.width / 2, w.mark.at[1]] });
  const on = Q.act && Q.act.id === w.id, p = along(w, on ? frac(w) : 0);
  return mapHtml(w.id, mid, LB, 'l', things, { walk: w, say: `${w.name}, from ${townName(w.towns[0])} to ${townName(w.towns[w.towns.length - 1])}`, html: on ? `<img class="px ch-hero" src="${heroPic()}" width="48" height="48" alt="" draggable="false" data-mx="${mid[0]}" data-my="${mid[1]}" style="${spot(p, mid)}">` : '' }); };
const heroPic = () => { const eq = S().equip, I = D.ITEMS, L = S().look; return Q.heroUrl(L, eq.body ? I[eq.body].col : L.tunic, eq.head ? I[eq.head].col : undefined); };
const spot = (p, mid) => `left:calc(50% + ${(p[0] - mid[0]).toFixed(2)}px*var(--ckl));top:calc(50% + ${(p[1] - mid[1]).toFixed(2)}px*var(--ckl))`;
/* out one way, back the other */
const frac = w => { const a = Q.act, f = a && a.dur ? Math.max(0, Math.min(1, (Date.now() - a.t0) / a.dur)) : 0; return ((S().mast || {})['recipe:' + w.id] || 0) % 2 ? 1 - f : f; };

/* the hero moves along a long walk, here and on the world map, on the one clock; held still under calm */
let pin = null, going = false;
const follow = () => { const w = Q.act && C.walk[Q.act.id]; if (!w || !pin || !pin.isConnected || calm()) return (going = false); const p = along(w, frac(w));
  if (pin.id === 'hero-pin') pin.setAttribute('transform', `translate(${(p[0] * 2).toFixed(1)} ${(p[1] * 2 + 6).toFixed(1)})`); else { const mid = [+pin.dataset.mx, +pin.dataset.my]; pin.style.left = `calc(50% + ${(p[0] - mid[0]).toFixed(2)}px*var(--ckl))`; pin.style.top = `calc(50% + ${(p[1] - mid[1]).toFixed(2)}px*var(--ckl))`; }
  return true; };
{ const r0 = UI.render; UI.render = function (...a) { const r = r0.apply(this, a); const w = Q.act && C.walk[Q.act.id];
  pin = w && (UI.view === SK || UI.view === 'map') ? document.querySelector(UI.view === 'map' ? '#hero-pin' : '#view .ch-hero') : null;
  if (pin && calm() && pin.id === 'hero-pin') { const p = along(w, 0); pin.setAttribute('transform', `translate(${p[0] * 2} ${p[1] * 2 + 6})`); }
  if (pin && !going && !calm() && Q.frame && Q.frame.add) { going = true; Q.frame.add(follow); }
  return r; }; }

/* ---------- where to walk ---------- */
const rowId = t => (Q.surveyKnown(t) ? 'observe_' : 'survey_') + t;
/* a route may name a town's survey or its walks: either way it's that town's row */
const rowOf = id => { const r = D.RECIPES[id]; return r && r.skill === SK ? r.long ? id : r.walk || r.town ? rowId(r.walk || r.town) : id : id; };
const rows = () => [...D.TOWNS.filter(t => D.RECIPES['survey_' + t.id]).map(t => rowId(t.id)), ...(Q.shipOpen && Q.shipOpen() ? ['search_ship'] : []), ...C.long.map(w => w.id)];
const missing = r => Object.entries(Q.recipeIn(r)).filter(([id, n]) => Q.have(id) < n).map(([id, n]) => count(n - Q.have(id), id));
const brings = t => { const b = Q.walkBrings(t); return count(b.n, b.id); };
const choiceOf = id => { const r = D.RECIPES[id], t = r.ship ? 'saltmere' : r.walk || (r.long ? null : r.town), find = Q.recipeDiscovery(r), gate = Q.recipeGate(r) || '', level = !Q.recipeLvlOk(r), locked = level || !!gate, miss = locked ? [] : missing(r);
  const short = level ? `Level ${r.lvl}` : gate ? gate.replace(/ first$/, '') : undefined, n = t && r.walk ? Q.placesFound(t) : 0;
  /* a town the hero hasn't reached is ??? here as it is on the map; the row says how to get there */
  return { id, name: r.long || r.ship ? r.name : Q.townUnlocked(t) ? D.TOWN[t].name : '???', act: r.ship ? 'Search the ship' : r.long ? `Walk ${low(r.name)}` : r.walk ? `Walk round ${townName(t)}` : Q.townUnlocked(t) ? `Chart ${townName(t)}` : 'Chart this town', artKind: 'item', artId: 'chart_' + (t || C.walk[r.long].towns[1]), land: [t || C.walk[r.long].towns[1]].find(x => Q.townUnlocked(x)), revealed: true, locked, blocked: locked || !!find || miss.length > 0, missing: miss.length > 0, short,
    reason: level ? `Needs Exploration ${r.lvl}` : gate || (find ? find.reason : miss.length ? `Missing ${miss.join(', ')}` : ''), caption: r.ship ? Q.shipAt().done ? 'All five decks searched' : Q.shipAt().deck.name : r.long ? Q.longFound(id) ? 'Landmark found' : 'Long walk' : r.walk ? n === 3 ? 'All three found' : n ? `${n} of 3 found` : 'Nothing found yet' : 'No chart yet',
    stateText: '', info: '' }; };

/* ---------- what are you looking for? ---------- */
const PITCH = { way: 'Walks here take a quarter less time', goods: 'A second thing to bring home', ruin: 'A ruin you can rebuild to help two towns' };
const gives = (t, k) => k === 'way' ? 'Walks here are 25% quicker' : k === 'goods' ? `You can bring back ${Q.lowItem(item(Q.walkChoices(t)[1].id).name)}` : Q.ruinUse(t) ? `It’s a ${C.uses[Q.ruinUse(t)].name.toLowerCase()} now` : Q.lvl(SK) < C.buildLvl ? `Rebuild this ruin at Exploration ${C.buildLvl}` : 'Ready to rebuild';
const left = (t, k) => { const n = Q.placeNeed(t, k) - Q.placeCount(t, k); return `${n} more walk${n === 1 ? '' : 's'}`; };
UI.B = UI.B || {};
UI.B.walkleft = (el, t, k) => { const s = left(t, k); if (el.textContent !== s) el.textContent = s; };
UI.B.walkbar = (el, t, k) => { const v = `scaleX(${(Q.placeCount(t, k) / Q.placeNeed(t, k)).toFixed(4)})`; if (el.style.transform !== v) el.style.transform = v; };
UI.B.longleft = (el, id) => { const n = C.walk[id].need - Q.longCount(id), s = `${n} more walk${n === 1 ? '' : 's'}`; if (el.textContent !== s) el.textContent = s; };
UI.B.longbar = (el, id) => { const v = `scaleX(${(Q.longCount(id) / C.walk[id].need).toFixed(4)})`; if (el.style.transform !== v) el.style.transform = v; };
const lookCard = (t, k) => { const got = Q.placeHas(t, k), on = Q.placeLook(t) === k, p = C.towns[t][k];
  const inner = `<span class="ch-pic">${img(got ? markOf(t, k) : 'ring', 2)}</span><span class="ch-words"><b>${esc(got ? p.name : C.words[k])}</b>${got ? `<small class="ch-got">${ico('check')}<span>${esc(gives(t, k))}</span></small>` : `<small>${esc(PITCH[k])}</small><small class="ch-left" data-b="walkleft:${t}:${k}">${left(t, k)}</small>`}${on ? `<span class="bar ch-bar" aria-hidden="true"><i data-b="walkbar:${t}:${k}" style="width:100%;transform-origin:left;transform:scaleX(${(Q.placeCount(t, k) / Q.placeNeed(t, k)).toFixed(4)})"></i></span>` : ''}</span>`;
  return got ? `<div class="ch-look got" ${tip(p.line)}>${inner}</div>` : `<button type="button" class="ch-look" data-do="walklook" data-a="${t}" data-b="${k}" aria-pressed="${on}">${inner}</button>`; };
const bringRow = t => { const L = Q.walkChoices(t); if (L.length < 2) return ''; const now = Q.walkGoods(t);
  return `<div class="ch-bring" role="group" aria-label="What to bring home"><span class="ch-k">Bring home</span>${L.map(x => `<button type="button" class="btn ch-good" data-do="walkcarry" data-a="${t}" data-b="${x.id}" aria-pressed="${x.id === now}">${Q.itemIco(item(x.id))}<span>${esc(count(x.n, x.id))}</span></button>`).join('')}</div>`; };
const longCard = w => { const got = Q.longFound(w.id); return `<div class="ch-look ch-long ${got ? 'got' : ''}"><span class="ch-pic">${img(got ? w.id : 'ring', 2)}</span><span class="ch-words"><b>${esc(got ? w.mark.name : 'A great landmark')}</b><small>${esc(got ? w.mark.line : 'It’s somewhere along here, and it leaves you something for the shelf at home.')}</small>${got ? `<small class="ch-got">${ico('check')} Found</small>` : `<small class="ch-left" data-b="longleft:${w.id}"></small><span class="bar ch-bar" aria-hidden="true"><i data-b="longbar:${w.id}" style="width:100%;transform-origin:left;transform:scaleX(${(Q.longCount(w.id) / w.need).toFixed(4)})"></i></span>`}</span></div>`; };

/* ---------- under the map: the ruin, or what's turned up so far ---------- */
const pickOf = t => { const v = UI.tab['ruin:' + t]; return Object.hasOwn(C.uses, v || '') ? v : Q.ruinUse(t) || 'lookout'; };
const ruinCard = t => { const p = C.towns[t].ruin, now = Q.ruinUse(t), pick = pickOf(t), cost = C.towns[t].cost, why = now ? '' : Q.ruinWhy(t), [a, b] = Q.ruinTowns(t);
  const opt = u => { const on = u === pick; return `<button type="button" class="ch-use" data-do="ruinpick" data-a="${t}" data-b="${u}" aria-pressed="${on}"><span class="ch-pic">${img(`${t}:spot:${u}`, 2)}</span><span class="ch-words"><b>${esc(C.uses[u].name)}${u === now ? ' <i class="ch-now">In use</i>' : ''}</b><small>${esc(Q.ruinSays(t, u))}</small></span></button>`; };
  const name = C.uses[pick].name.toLowerCase(), short = why && !/^Needs Exploration/.test(why);
  const foot = now ? pick === now ? '' : `<div class="ch-foot"><button type="button" class="btn primary ch-build" data-do="ruinset" data-a="${t}" data-b="${pick}">Make the ruin a ${esc(name)}</button></div>` : `<div class="ch-foot"><div class="recipe-ingredients">${UI.buildMats ? UI.buildMats(cost) : ''}</div><button type="button" class="btn primary ch-build" data-do="ruinset" data-a="${t}" data-b="${pick}" ${why ? 'disabled' : ''}>${why && !short ? esc(why) : `Build a ${esc(name)} ${UI.money(cost.coins)}`}</button></div>`;
  return `<section class="ch-card ch-ruin"><div class="ch-top"><span class="ch-portrait" aria-hidden="true">${img(`${t}:${now && pick === now ? now : pick === now || !UI.tab['ruin:' + t] ? now || 'ruin' : pick}`, 2)}</span><div><h3>${esc(p.name)}</h3><p class="ch-story">${esc(p.line)}</p><p>${esc(now ? `This ruin helps ${townName(a)} and ${townName(b)}. Changing it is free.` : `Rebuild this ruin to help ${townName(a)} and ${townName(b)}. What should the ruin become?`)}</p></div></div><div class="ch-uses" role="group" aria-label="What the ruin is for">${Object.keys(C.uses).map(opt).join('')}</div>${foot}</section>`; };
const foundCard = t => { const got = C.kinds.filter(k => Q.placeHas(t, k)); return got.length ? `<section class="ch-card"><h3>Found so far</h3>${got.map(k => `<div class="ch-find"><span class="ch-pic">${img(markOf(t, k), 2)}</span><span class="ch-words"><b>${esc(C.towns[t][k].name)}</b><small>${esc(C.towns[t][k].line)}</small></span></div>`).join('')}</section>` : UI.emptyState ? `<section class="ch-card ch-none">${UI.emptyState('map', 'There’s a smudge here. It could be a hill.', Q.surveyKnown(t) ? 'What your walks find goes on this map.' : 'Make the chart first, then go for walks and fill it in.')}</section>` : ''; };
const longSide = w => { const got = Q.longFound(w.id), k = w.keep; return `<section class="ch-card"><h3>On the way</h3>${w.towns.map(t => { const b = Q.walkBrings(t); return `<div class="ch-find"><span class="ch-pic">${img('town:' + t, 2)}</span><span class="ch-words"><b>${esc(D.TOWN[t].name)}</b><small>You bring back ${esc(count(b.n * w.times, b.id))}</small></span></div>`; }).join('')}${got ? `<div class="ch-find"><span class="ch-pic">${Q.pixelArt.decorUrl ? `<img class="px" src="${Q.pixelArt.decorUrl('keep_' + k.id)}" width="48" height="48" alt="" draggable="false">` : ''}</span><span class="ch-words"><b>${esc(k.name)}</b><small>${esc(k.line)} It’s with your decor.</small></span></div>` : ''}</section>`; };

/* ---------- the page ---------- */
UI.LR_LIST && UI.LR_LIST.add(SK + '/recipe');
const secs = ms => `${(ms / 1000).toFixed(1).replace(/\.0$/, '')} s`;
const page = () => { const ids = rows(), choices = ids.map(choiceOf), act = Q.act && Q.act.kind === 'recipe' && D.RECIPES[Q.act.id] && D.RECIPES[Q.act.id].skill === SK ? rowOf(Q.act.id) : null, open = choices.filter(c => !c.locked);
  let pick = rowOf(UI.taskChoice[SK]); if (!ids.includes(pick)) pick = act || rowOf((S().lastPick || {})[SK]); if (!ids.includes(pick)) pick = (open.length ? open : choices).reduce((a, c) => !a || (open.length ? D.RECIPES[c.id].lvl >= D.RECIPES[a.id].lvl : D.RECIPES[c.id].lvl < D.RECIPES[a.id].lvl) ? c : a, null).id;
  UI.taskChoice[SK] = pick; UI.taskToolbar[SK] = '';
  const tpl = document.createElement('template'); tpl.innerHTML = UI.taskPanel(SK, D.SK[SK].name, 'recipe', choices, 'Walk'); const root = tpl.content, id = UI.taskChoice[SK], r = D.RECIPES[id], t = r.ship ? 'saltmere' : r.walk || (r.long ? null : r.town), w = r.long && C.walk[r.long], ship = !!r.ship, $ = s => root.querySelector(s);
  $('.activity-workspace').classList.add('lr-walk', w ? 'walk-far' : 'walk-near'); const grid = $('.illustrated-choices'), h = $('.activity-choices h2'); if (grid) grid.classList.add('walk-list'); if (h) h.textContent = 'Where to go';
  for (const c of root.querySelectorAll('.illustrated-card[data-task-id]')) { const x = D.RECIPES[c.dataset.taskId], a = c.querySelector('.choice-art'), shut = !x.long && !x.ship && !Q.townUnlocked(x.walk || x.town); if (a) a.innerHTML = `<span class="${shut ? 'blackout' : ''}">${img(x.ship ? 'ship:card' : x.long ? x.long + ':card' : 'town:' + (x.walk || x.town), 2)}</span>`; }
  const stage = $('.activity-stage'), scene = $('.activity-scene'), controls = $('.activity-controls'), head = controls && controls.querySelector('.phead'), acts = controls && controls.querySelector('.activity-actions'), sum = $('.task-summary'); if (!stage || !scene || !acts) return tpl.innerHTML;
  const c = choices.find(x => x.id === id), lock = c.locked, put = (el, where, html) => html && el.insertAdjacentHTML(where, html);
  put(scene, 'afterend', ship ? UI.shipMap() : w ? longMap(w) : townMap(t));
  const xp = r.xp * Q.xpMult(SK), facts = `gives ${xp >= 100 ? Q.fmt(Math.round(xp)) : String(+xp.toFixed(1))} XP and takes ${secs(Q.durFor('recipe', id))}`;
  const say = ship ? `A search brings back ${Object.entries(Q.recipeOut(r)).map(([i, n]) => count(n, i)).join(' and ')}, ${facts}.` : w ? `${w.line} This walk ${facts}.` : r.walk ? `A walk ${Q.walkChoices(t).length > 1 ? '' : `brings back ${brings(t)} and a feather, `}${facts}.` : `Make this chart once and you can go for walks here. The chart ${facts}.`;
  put(head, 'beforeend', `<p class="activity-metrics ch-facts">${esc(say)}</p>`);
  const prep = $('.activity-preparation'); if (prep && !lock) head.insertAdjacentElement('afterend', prep); else if (prep) prep.remove();
  if (r.walk && !lock) put(acts, 'beforebegin', `${Q.placeLook(t) ? '<h3 class="ch-k">What are you looking for?</h3>' : ''}<div class="ch-looks" role="group" aria-label="What are you looking for?">${C.kinds.map(k => lookCard(t, k)).join('')}</div>${bringRow(t)}`);
  if (ship && !lock) put(acts, 'beforebegin', `<div class="ch-looks one">${UI.shipCard()}</div>`);
  if (w) put(acts, 'beforebegin', `<div class="ch-looks one">${longCard(w)}</div>`);
  const need = Object.entries(Q.recipeIn(r)).map(([i, n]) => UI.needTile(i, n, { live: true })).join('');
  const row = document.createElement('div'); row.className = 'ch-do'; acts.before(row); row.innerHTML = need ? `<div class="recipe-ingredients">${need}</div>` : `<span class="ch-lunch">${ico('shop')} The stall does lunch</span>`; row.append(acts);
  const bar = controls.querySelector('.activity-progress'); if (bar) row.before(bar);
  if (sum && !sum.textContent.trim()) sum.remove();
  put(stage, 'beforeend', `<aside class="ch-side">${ship ? UI.shipSide() : w ? longSide(w) : Q.placeHas(t, 'ruin') ? ruinCard(t) : foundCard(t)}</aside>`);
  return tpl.innerHTML + `<section data-reference="true" class="panel reference-panel" id="${SK}-progress"><h3>Skill progress</h3>${UI.skillHero(SK)}</section>`; };
const recipes0 = UI.V.recipes; UI.V.recipes = sk => sk === SK ? page() : recipes0(sk);
/* routes name a recipe; the row it's on may have moved on from the survey to the walks */
const focus0 = UI.focusTask; UI.focusTask = (p, id, ...rest) => { if (p === SK && D.RECIPES[id]) { UI.tab['cross:' + SK] = 'surveys'; id = rowOf(id); } return focus0(p, id, ...rest); };
/* a town or a long walk, from a note or the world map */
UI.openChart = key => { const id = key === 'ship' && Q.shipOpen && Q.shipOpen() ? 'search_ship' : C.walk[key] ? key : D.RECIPES['survey_' + key] ? rowId(key) : null; UI.tab['cross:' + SK] = 'surveys'; if (id) UI.taskChoice[SK] = id; if (UI.view === SK) UI.render(false); else Q.go(SK); };

if (UI.DO) Object.assign(UI.DO, {
  walklook: (t, k) => { if (Q.setLook(t, k)) { Q.sfx && Q.sfx('quill'); UI.render(false); } },
  walkcarry: (t, id) => { if (Q.setCarry(t, id)) { Q.sfx && Q.sfx('equip'); UI.render(false); } },
  ruinpick: (t, u) => { UI.tab['ruin:' + t] = u; Q.sfx && Q.sfx('tab'); UI.render(false); },
  ruinset: (t, u) => { if (Q.ruinSet(t, u)) { delete UI.tab['ruin:' + t]; UI.render(false); UI.renderHud && UI.renderHud(); } },
  chartopen: key => UI.openChart(key)
});
})();
