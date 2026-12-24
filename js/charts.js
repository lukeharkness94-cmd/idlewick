/* Idlewick: Exploration's walks fill in a map (programme step 7; owner, 24 Dec 2026: "A map you fill in", "Three long
   walks"; js/chart_data.js D.CHART). A walk round a charted town looks for one of its three places, whichever the hero has
   chosen there: a quicker way (that town's walks take three quarters of the time), something else to carry (the walk then
   brings home whichever of the two the hero picks) or an old ruin (js/ruins.js rebuilds it). So many walks find it, each
   find pays five walks' XP, goes on the map and the hero starts on the next one by themselves. The coast path, the mountain
   pass and the high road go through several towns, bring home what each town's own walks do, try for each town's rare
   thing in turn and find one great landmark, which leaves something for the shelf.

   Saved in S.chart = { t: { town: { look, way, goods, ruin, carry, use, at } }, w: { walk: n } }: way, goods and ruin count
   walks spent looking (found once they reach D.CHART.need), carry is true for the second goods, use and at are the rebuilt
   ruin's. An older save's ruins, walks and own region are carried over once. Works the same away; nothing in a forecast is
   kept, because a forecast runs on a copy. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), C = D.CHART, S = () => Q.S;
if (!C) return;
const T = D.TOWNS.map(t => t.id), idx = t => T.indexOf(t), nm = id => D.ITEMS[id].name, townName = t => D.TOWN[t].name.replace(/^The /, 'the ');
const whole = (v, most) => Number.isFinite(+v) && +v > 0 ? Math.min(most, Math.floor(+v)) : 0;
Q.placeNeed = (town, kind) => C.need[kind][idx(town)];

/* ---------- the save ---------- */
const row = z => ({ way: 0, goods: 0, ruin: 0, ...z });
/* a hero from before the map: a finished ruin was that town's shortcut, and every walk already taken counts, the quicker
   way first. Their own region at 99 becomes that town's ruin, found and rebuilt as a lookout. */
const carryOver = st => { const out = { t: {}, w: {} }, mast = st.mast || {}, own = st.depth && st.depth.own && st.depth.own.exploration, mine = typeof own === 'string' && own.startsWith('survey:') ? own.slice(7) : null;
  for (const t of T) { let left = whole(mast['recipe:observe_' + t], 1e9); const z = row();
    if (st.ruins && st.ruins[t] && st.ruins[t].stage >= 2) z.way = Q.placeNeed(t, 'way');
    if (mine === t) { z.ruin = Q.placeNeed(t, 'ruin'); z.use = 'lookout'; }
    for (const k of C.kinds) { const n = Math.min(left, Q.placeNeed(t, k) - z[k]); z[k] += n; left -= n; }
    if (z.way || z.goods || z.ruin) out.t[t] = z; }
  return out; };
(Q.saveChecks = Q.saveChecks || []).push(st => {
  const gt = Math.max(0, +st.gameTime || 0), from = st.chart && typeof st.chart === 'object' && !Array.isArray(st.chart) ? st.chart : carryOver(st), out = { t: {}, w: {} };
  for (const t of T) { const z = from.t && from.t[t]; if (!z || typeof z !== 'object') continue;
    const r = row(); for (const k of C.kinds) r[k] = whole(z[k], Q.placeNeed(t, k));
    if (C.kinds.includes(z.look)) r.look = z.look;
    if (z.carry === true && r.goods >= Q.placeNeed(t, 'goods')) r.carry = true;
    if (Object.hasOwn(C.uses, z.use) && r.ruin >= Q.placeNeed(t, 'ruin')) { r.use = z.use; r.at = Number.isFinite(+z.at) ? Math.min(gt, Math.max(0, +z.at)) : gt; }
    if (r.way || r.goods || r.ruin || r.look) out.t[t] = r; }
  for (const w of C.long) { const n = whole((from.w || {})[w.id], w.need); if (n) out.w[w.id] = n; }
  st.chart = out; delete st.ruins;
  const z = st.depth; if (z && typeof z === 'object') { if (z.own && typeof z.own === 'object') delete z.own.exploration; if (z.method && z.method.exploration === 'carto') delete z.method.exploration; }
});
const Z = () => { const s = S(); if (!s.chart || !s.chart.t || !s.chart.w) s.chart = { t: {}, w: {} }; return s.chart; };
const at = town => Z().t[town] || (Z().t[town] = row());
Q.chartTown = town => { const z = S() && Z().t[town]; return z ? { ...z } : row(); };

/* ---------- places ---------- */
Q.placeCount = (town, kind) => Math.min(Q.placeNeed(town, kind), Q.chartTown(town)[kind]);
Q.placeHas = (town, kind) => Q.placeCount(town, kind) >= Q.placeNeed(town, kind);
Q.placesFound = town => C.kinds.filter(k => Q.placeHas(town, k)).length;
/* what walks round a town are looking for: the hero's choice, else the first thing not found yet; null once they have all three */
Q.placeLook = town => { const z = Q.chartTown(town); return z.look && !Q.placeHas(town, z.look) ? z.look : C.kinds.find(k => !Q.placeHas(town, k)) || null; };
const keep = (change, sorry) => { if (Q.forecasting) return false; const before = JSON.parse(JSON.stringify(Z())); change();
  if (Q.save && Q.save() === false) { S().chart = before; if (Q.toast) Q.toast(sorry, true); return false; } return true; };
Q.setLook = (town, kind) => !!C.towns[town] && C.kinds.includes(kind) && !Q.placeHas(town, kind) && Q.placeLook(town) !== kind
  && keep(() => { at(town).look = kind; }, 'That couldn’t be saved, so you’re still looking for the same thing.');

/* ---------- what a walk brings home ---------- */
const second = town => { const [id, n] = Object.entries(C.towns[town].carry)[0]; return { id, n }; };
const first = town => { const s = D.SURVEYS.find(x => x.town === town); return { id: s.material, n: D.RECIPES['observe_' + town].out[s.material] }; };
Q.walkChoices = town => [first(town), ...(Q.placeHas(town, 'goods') ? [second(town)] : [])];
Q.walkBrings = town => Q.chartTown(town).carry && Q.placeHas(town, 'goods') ? second(town) : first(town);
Q.walkGoods = town => C.towns[town] ? Q.walkBrings(town).id : null;
Q.setCarry = (town, id) => { const L = C.towns[town] ? Q.walkChoices(town) : [], i = L.findIndex(x => x.id === id); return i >= 0 && L.length > 1 && Q.walkGoods(town) !== id
  && keep(() => { if (i) at(town).carry = true; else delete at(town).carry; }, 'That couldn’t be saved, so your walks bring back the same as before.'); };
const out0 = Q.recipeOut;
Q.recipeOut = r => { if (r && r.walk) { const b = Q.walkBrings(r.walk), o = { [b.id]: b.n }; for (const [k, n] of Object.entries(r.out)) if (k !== first(r.walk).id) o[k] = (o[k] || 0) + n; return o; }
  if (r && r.long) { const w = C.walk[r.long], o = {}; for (const t of w.towns) { const b = Q.walkBrings(t); o[b.id] = (o[b.id] || 0) + b.n * w.times; } return o; }
  return out0(r); };
/* one loaf a town, and none where there's a stall (js/ruins.js) */
const in0 = Q.recipeIn;
Q.recipeIn = r => { const towns = r && (r.walk ? [r.walk] : r.long ? C.walk[r.long].towns : null); if (!towns) return in0(r); const n = towns.filter(t => !Q.stallAt(t)).length; return n ? { bread: n } : {}; };
/* a quicker way, once it's found */
const dur0 = Q.durFor;
Q.durFor = (kind, id) => { const usual = dur0(kind, id), t = kind === 'recipe' && D.RECIPES[id] && D.RECIPES[id].walk; return t && Q.placeHas(t, 'way') ? Math.max(200, Math.round(usual * C.quicker)) : usual; };

/* ---------- the long walks ---------- */
Q.longCount = id => Math.min(C.walk[id].need, (S() && Z().w[id]) || 0);
Q.longFound = id => Q.longCount(id) >= C.walk[id].need;
const gate0 = Q.recipeGate;
Q.recipeGate = r => { if (!r || !r.long) return gate0(r); const w = C.walk[r.long];
  const far = w.towns.find(t => !Q.townUnlocked(t)); if (far) return `Reach ${townName(far)} first`;
  const bare = w.towns.find(t => !Q.surveyKnown(t)); return bare ? `Chart ${townName(bare)} first` : ''; };
/* which of its towns a long walk is passing through: each in turn, so each town's rare thing gets its try */
Q.longTown = (id, n) => { const L = C.walk[id].towns; return L[(n || 0) % L.length]; };

/* ---------- a walk is done ---------- */
const found = (key, name, text, xp) => {
  if (Q.addXp) Q.addXp('exploration', xp * C.findXp);
  if (Q.log) Q.log(`You found ${Q.lowPlace(name)}.`, 'quest');
  if (Q.sfx) Q.sfx('unlock');
  if (Q.notify) Q.notify({ kind: 'discovery', key: 'chart:' + key, icon: 'map', page: 'exploration', col: '#8fc7ff', title: `Found: ${name}`, text, sound: false, action: { label: 'See the map', fn: () => UI.openChart && UI.openChart(key.split(':')[0]) } }); };
/* a place's name in a sentence: "the sunken lane", "nobody's field", but "the Whalebone Arch" */
Q.lowPlace = n => /^(The (?!Whalebone|Sleeping|King)|Nobody|A )/.test(n) ? n.charAt(0).toLowerCase() + n.slice(1) : /^The /.test(n) ? 'the ' + n.slice(4) : 'the ' + n.charAt(0).toLowerCase() + n.slice(1);
Q.placeGives = (town, kind) => kind === 'way' ? `Walks round ${townName(town)} are 25% quicker.` : kind === 'goods' ? `Walks round ${townName(town)} can bring back ${Q.lowItem(nm(second(town).id))} instead.` : `Rebuild it and it helps ${townName(town)} and ${townName(C.towns[town].next)}.`;
Q.walkDone = id => { const r = D.RECIPES[id]; if (!r || Q.forecasting) return;
  /* a quest that asks for a walk round a town counts a long one through it as well (js/quest_people.js) */
  if (Q.qev) for (const t of r.walk ? [r.walk] : r.long ? C.walk[r.long].towns : []) Q.qev('walk', t, 1);
  if (r.walk) { const t = r.walk, k = Q.placeLook(t); if (!k) return; const z = at(t); z[k] = Math.min(Q.placeNeed(t, k), z[k] + 1);
    if (!Q.placeHas(t, k)) return;
    delete z.look; if (k === 'goods' && Q.rememberItem) Q.rememberItem(second(t).id);
    found(`${t}:${k}`, C.towns[t][k].name, Q.placeGives(t, k), r.xp); }
  else if (r.long) { const w = C.walk[r.long]; if (Q.longFound(w.id)) return; Z().w[w.id] = Q.longCount(w.id) + 1; if (!Q.longFound(w.id)) return;
    if (Q.decorKeep) Q.decorKeep('keep_' + w.keep.id);
    found(w.id, w.mark.name, `${w.mark.line} You bring something back for the shelf at home.`, r.xp); }
  else return;
  if (!Q.sim.on && UI.view === 'exploration' && UI.render) queueMicrotask(() => { if (UI.view === 'exploration') UI.render(false); }); };

/* what the hero is doing, in words */
const label0 = Q.actLabel;
Q.actLabel = a => { a = a || Q.act; const r = a && a.kind === 'recipe' && D.RECIPES[a.id]; if (!r || r.skill !== 'exploration') return label0(a);
  return r.walk ? `Walk round ${townName(r.walk)}` : r.long ? r.name : r.once && r.town ? `Charting ${townName(r.town)}` : label0(a); };
})();
