/* On show (owner, 26 Dec 2026, programme step 11: "Shelf and house walls"). Home's shelf holds four things of the
   player's choosing, and each town house has one place on its wall; before this the shelf filled itself in a fixed order
   and the rest was a "+N". What can go on show: everything found for the Museum (lucky finds, relics, curiosities, the
   Bell Room's pieces), champions' keepsakes, a finished wing's medal and what quests leave in the house; a town boss's
   trophy goes on a wall, or hangs over the fire at home. One thing, one place. It is only for looks: no bonus. An empty
   place on the shelf takes the next thing found; nothing already on show is ever moved by the game. Picked on the
   Museum's side card, or on a house's Decor tab (js/house_use.js). Changing it is free.
   Saved in S.show { shelf: [key or null x 4], had: [keepsakes already offered a place] } and, on a wall,
   S.houses[town].trophy. Never in a forecast. People write about what's on show (js/show_letters.js).
   Keys: relic: curio: find: exhibit: (Museum), champ: wing: fitting: (keepsakes), trophy: (town bosses).
   tests/on-show.cjs */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc } = Q;
const N = 4, KIND = /^(relic|curio|find|exhibit|champ|wing|fitting|trophy):./;
const off = () => !S() || Q.forecasting || (Q.sim && Q.sim.on);
const got = () => ((S() && S().museum) || {}).got || {}, houses = () => (S() && S().houses) || {};
/* the Museum's own keys and these are the same thing under two names */
const FROM = { r: 'relic', x: 'curio', d: 'find', bell: 'exhibit' }, TO = { relic: 'r', curio: 'x', find: 'd', exhibit: 'bell' };
const split = k => { const i = String(k).indexOf(':'); return [k.slice(0, i), k.slice(i + 1)]; };
Q.showKeyOf = mkey => { const [a, id] = split(String(mkey || '')); if (a === 't') return D.TOWNS.some(t => t.boss === id) ? 'trophy:' + id : null; return FROM[a] ? `${FROM[a]}:${id}` : KIND.test(String(mkey || '')) ? mkey : null; };
Q.showMuseumKey = key => { const [a, id] = split(String(key || '')); return a === 'trophy' ? 't:' + id : TO[a] ? `${TO[a]}:${id}` : key; };
/* the keepsakes the Museum has no entry for: medals, what quests left, what champions left */
Q.showKeepsakes = () => { if (!S()) return []; const w = ((S().museum || {}).wings) || {};
  return [].concat((D.WINGS || []).filter(x => w[x.id]).map(x => ({ key: 'wing:' + x.id, id: x.id, kind: 'wing', name: `${x.name} medal`, text: `For filling the wing. ${x.gives}.` })),
    (Q.questFittings ? Q.questFittings() : []).map(c => ({ key: 'fitting:' + c.id, id: c.id, kind: 'fitting', name: c.name, text: c.text })),
    (Q.champKeeps ? Q.champKeeps() : []).map(c => ({ key: c.key, id: c.id, kind: 'champ', name: c.name, text: String(c.label || '').replace(c.name + ': ', '') }))); };
/* one thing by its key, or null when it isn't the hero's (yet) */
Q.showThing = key => { if (!S() || !KIND.test(String(key || ''))) return null; const [kind, id] = split(key);
  if (kind === 'trophy') { const t = D.TOWNS.find(x => x.boss === id), m = D.MON[id]; return t && m && S().towns && S().towns[t.id] && S().towns[t.id].boss ? { key, id, kind, boss: true, name: `${(m.boss && m.boss.short) || m.name} trophy`, text: '' } : null; }
  if (TO[kind]) { if (!got()[`${TO[kind]}:${id}`]) return null;
    if (kind === 'curio') { const c = (D.CURIOS || []).find(x => x.id === id); return c ? { key, id, kind, name: c.name, text: c.text } : null; }
    if (kind === 'exhibit') { const e = ((D.RAIDS || {}).exhibits || []).find(x => x.id === id); return e ? { key, id, kind, name: e.name, text: e.text } : null; }
    const it = D.ITEMS[id]; return it ? { key, id, kind, name: it.name, text: it.desc || '' } : null; }
  return Q.showKeepsakes().find(x => x.key === key) || null; };
/* everything found for the Museum that can go on show, the newest first */
Q.showFinds = () => Object.entries(got()).map(([k, at]) => ({ k: Q.showKeyOf(k), at })).filter(x => x.k && !/^trophy:/.test(x.k)).sort((a, b) => b.at - a.at).map(x => Q.showThing(x.k)).filter(Boolean);

/* ---------- where things are ---------- */
const blank = () => ({ shelf: Array(N).fill(null), had: [] });
const onWall = key => Object.keys(houses()).find(t => houses()[t] && houses()[t].trophy === key) || null;
/* 'shelf:2', 'house:saltmere' or null */
Q.showAt = key => { if (!S() || !key) return null; const i = ((S().show || {}).shelf || []).indexOf(key); if (i >= 0) return 'shelf:' + i; const t = onWall(key); return t ? 'house:' + t : null; };
const there = place => { const [a, b] = split(place); return a === 'shelf' ? Q.showShelf()[+b] || null : (houses()[b] || {}).trophy || null; };
const set = (place, key) => { const [a, b] = split(place); if (a === 'shelf') S().show.shelf[+b] = key; else if (key) houses()[b].trophy = key; else delete houses()[b].trophy; };
const fits = (key, place) => !!place && !(/^shelf:/.test(place) && /^trophy:/.test(key));
/* the first look: the shelf as it used to fill itself, then the newest finds, so nothing on show is lost */
const settle = () => { if (off()) return (S() && S().show) || blank(); let z = S().show; const keeps = Q.showKeepsakes().map(x => x.key);
  if (!z) { z = S().show = blank(); const g = got(), list = [].concat(keeps.filter(k => /^wing:/.test(k)), Object.values(D.ITEMS).filter(it => it.type === 'relic' && g['r:' + it.id]).map(it => 'relic:' + it.id), (D.CURIOS || []).filter(c => g['x:' + c.id]).map(c => 'curio:' + c.id), keeps.filter(k => !/^wing:/.test(k)), Q.showFinds().map(x => x.key));
    for (const k of new Set(list)) { const i = z.shelf.indexOf(null); if (i < 0) break; if (!onWall(k)) z.shelf[i] = k; } z.had = keeps; return z; }
  for (const k of keeps) if (!z.had.includes(k)) { z.had.push(k); offer(k); }
  return z; };
const offer = key => { const z = S().show, i = z.shelf.indexOf(null); if (i >= 0 && !Q.showAt(key)) z.shelf[i] = key; };
Q.showShelf = () => (settle().shelf || []).slice(0, N);
/* put a thing somewhere, or put it away (place null). What stood there takes the place this one leaves, if it fits. */
Q.showPut = (key, place) => { if (off() || !Q.showThing(key)) return false; settle();
  if (place && !(/^shelf:[0-3]$/.test(place) || /^house:/.test(place) && Q.houseOwned && Q.houseOwned(place.slice(6)))) return false;
  const was = Q.showAt(key); if (was === (place || null) || place && !fits(key, place)) return false;
  const before = JSON.parse(JSON.stringify(S())), other = place ? there(place) : null;
  if (was) set(was, null); if (place) set(place, key); if (other && was && fits(other, was)) set(was, other);
  if (Q.save && Q.save() === false) { Q.S = before; if (Q.xpAliases) Q.xpAliases(Q.S); if (Q.fxDirty) Q.fxDirty(); Q.invDirty = true; if (Q.toast) Q.toast('That could not be saved, so nothing has moved.', true); return false; }
  if (Q.sfx) Q.sfx('equip'); return true; };
/* a new find takes an empty place on the shelf */
{ const scan0 = Q.museumScan; if (scan0) Q.museumScan = (...a) => { const had = !!(S() && S().show), fresh = scan0(...a) || []; if (off()) return fresh; if (!had) { if (fresh.length) settle(); return fresh; }
  settle(); for (const f of fresh) { const k = Q.showKeyOf(f.entry && f.entry.key); if (k && !/^trophy:/.test(k)) offer(k); } return fresh; }; }

/* ---------- the save ---------- */
(Q.saveChecks = Q.saveChecks || []).push(st => { const z = st.show; if (z === undefined) return; if (!z || typeof z !== 'object' || Array.isArray(z)) { delete st.show; return; }
  const list = L => [...new Set((Array.isArray(L) ? L : []).filter(k => typeof k === 'string' && KIND.test(k)))], walls = new Set(Object.values(st.houses || {}).map(h => h && h.trophy).filter(Boolean)), seen = new Set(), src = Array.isArray(z.shelf) ? z.shelf : [];
  st.show = { shelf: Array.from({ length: N }, (_, i) => { const k = src[i]; if (typeof k !== 'string' || !KIND.test(k) || /^trophy:/.test(k) || seen.has(k) || walls.has(k)) return null; seen.add(k); return k; }), had: list(z.had) }; });

/* ---------- Home's shelf and the houses' walls read it ---------- */
const DAY = t => t > 1e11 ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '';
Q.shelfNow = () => Q.showShelf().map((k, i) => { const x = k && Q.showThing(k); if (!x) return null; const at = DAY(got()[Q.showMuseumKey(k)]);
  return { key: k, id: x.id, slot: i, medal: x.kind === 'wing', curio: x.kind === 'curio' || x.kind === 'fitting', exhibit: x.kind === 'exhibit', name: x.name, label: `${x.name}${at ? `, found ${at}` : ''}`, act: ['hearthgo', 'museum:' + Q.showMuseumKey(k)] }; }).filter(Boolean);
Q.houseHang = (town, key) => { if (off() || !Q.houseOwned || !Q.houseOwned(town)) return false; const cur = houses()[town].trophy || null; return key ? Q.showPut(key, 'house:' + town) : cur ? Q.showPut(cur, null) : false; };
/* what a house's Decor tab offers: trophies and champions' keepsakes, what hangs there now, then the newest finds */
const NEW = 12;
Q.wallChoices = town => { const list = (Q.trophyChoices ? Q.trophyChoices() : []).map(c => Q.showThing(c.key)).filter(Boolean), has = k => list.some(x => x.key === k), cur = Q.showThing((houses()[town] || {}).trophy); if (cur) { const i = list.findIndex(x => x.key === cur.key); if (i >= 0) list.splice(i, 1); list.unshift(cur); } /* what hangs there leads */
  let n = 0; for (const x of Q.showFinds()) { if (n >= NEW) break; if (!has(x.key)) { list.push(x); n++; } } return list; };
Q.showWhere = key => { const at = Q.showAt(key); if (!at) return /^trophy:/.test(key) ? 'At home, by the fire' : 'Put away'; return /^shelf:/.test(at) ? 'On the shelf at home' : `At your ${D.TOWN[at.slice(6)].name.replace(/^The /, '')} house`; };

/* ================= pictures: a thing at 16 logical pixels, k times over ================= */
const A = Q.pixelArt; if (!A || !UI || typeof document === 'undefined' || !document.createElement('canvas').getContext) return;
const made = {}, sheet = (key, g, k) => { const ck = key + '@' + k; if (made[ck] !== undefined) return made[ck]; if (!g || !A.ROOMS || !A.ROOMS.canvas) return ''; const u = A.ROOMS.canvas(g, 16 * k, 16 * k).toDataURL(); if (A.setLogical) A.setLogical(u, 16, 16); return (made[ck] = u); };
const HR = () => (A.ROOMS && A.ROOMS.hearth) || {}, HM = () => A.HANDMADE || {};
Q.showUrl = (x, k = 2) => { if (!x) return ''; k = Math.max(1, Math.round(k));
  if (x.kind === 'curio' || x.kind === 'fitting') return HR().curio ? sheet(x.key, HR().curio(x.id), k) : '';
  if (x.kind === 'wing') return HR().medal ? sheet(x.key, HR().medal(Math.max(0, (D.WINGS || []).findIndex(w => w.id === x.id))), k) : '';
  if (x.kind === 'exhibit') { const f = HM().EXHIBITS && HM().EXHIBITS[x.id]; return f ? sheet(x.key, f(), k) : ''; }
  if (x.kind === 'trophy') return '';
  return k === 4 && A.itemBigUrl ? A.itemBigUrl(x.id) || Q.itemFineUrl(x.id, 4) : Q.itemFineUrl(x.id, k); };
const pic = (x, px) => x.kind === 'trophy' ? Q.trophyArt(x.id, px) : `<img class="px" src="${Q.showUrl(x, px / 16)}" width="${px}" height="${px}" alt="" draggable="false">`;
/* the curiosities have a drawing of their own on the shelf, so the Museum shows the same one */
Q.curioUrl = (id, k = 1) => HR().curio ? sheet('curio:' + id, HR().curio(id), 2 * k) : '';

/* ================= the Museum's side card: where to put it ================= */
const townName = t => D.TOWN[t] ? D.TOWN[t].name.replace(/^The /, '') : t;
const spot = (x, place, label, name) => { const here = there(place), o = here && Q.showThing(here), on = here === x.key, tip = on ? `${label}. Click to put ${x.name ? Q.lowItem(x.name) : 'this'} away` : o ? `${label}: ${o.name}. Click to put this here instead` : `${label}, empty`;
  return `<button type="button" class="show-spot ${on ? 'on' : ''} ${o ? '' : 'empty'}" data-do="showput" data-a="${esc(x.key)}" data-b="${esc(place)}" aria-pressed="${on}" aria-label="${esc(tip)}" data-tip="text:${esc(tip)}"><span class="show-art">${o ? pic(o, 48) : '<i class="decor-gap" aria-hidden="true"></i>'}</span>${name ? `<small>${esc(name)}</small>` : ''}</button>`; };
UI.showHtml = mkey => { const key = Q.showKeyOf(mkey), x = key && Q.showThing(key); if (!x) return ''; const own = Q.housesOwned ? Q.housesOwned() : [], boss = x.kind === 'trophy'; if (boss && !own.length) return '';
  const shelf = boss ? '' : `<span class="k">Shelf at home</span><div class="show-row" role="group" aria-label="Shelf at home">${Array.from({ length: N }, (_, i) => spot(x, 'shelf:' + i, `Shelf at home, place ${i + 1}`)).join('')}</div>`;
  const walls = own.length ? `<span class="k">${own.length > 1 ? 'Wall of a town house' : 'Wall of your town house'}</span><div class="show-row show-walls" role="group" aria-label="Wall of a town house">${own.map(t => spot(x, 'house:' + t, `${townName(t)} house`, townName(t))).join('')}</div>` : '';
  return `<section class="show-pick"><h3>Where to show this</h3>${boss ? `<p class="show-note">${onWall(key) ? '' : 'This trophy is over the fire at home.'}</p>` : ''}${shelf}${walls}</section>`; };
UI.DO = UI.DO || {};
UI.DO.showput = (key, place) => { const was = Q.showAt(key), sc = document.querySelector('.mu-card'), top = sc ? sc.scrollTop : 0; if (!Q.showPut(key, was === place ? null : place)) return; if (Q.sceneDirty) Q.sceneDirty();
  UI.render(false); const s2 = document.querySelector('.mu-card'); if (s2) s2.scrollTop = top; const b = document.querySelector(`.show-spot[data-b="${place}"]`); if (b) b.focus({ preventScroll: true }); };
/* from a house's wall to the Museum, where everything found is */
UI.DO.showmuseum = () => { UI.museumSel = null; Q.go('museum'); };
})();
