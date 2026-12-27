/* Idlewick: joinery (owner, 24 Dec 2026, programme step 5: "one piece per restored building", "Steer that bonus";
   docs/programme-2026-12-22.md part 5). Every restored building takes one piece from your workshop, out of three: carved
   gateposts make it better at what it already does, and the other two change its bonus for a different one. A piece costs
   planks of the town's wood once; after that it is yours to put up or take down again for nothing, one at a time. You see
   it standing beside the building in the town. Data and levels in js/joinery_data.js, drawings in js/hand_joinery_1.js.
   Saved in S.joinery = { projectId: { up: kind | null, made: [kinds] } }; the planks and the save go together or not at
   all. DQ.projectFx(id) is what a building does now: js/systems.js, js/world_events.js and the cards all ask it. Nothing
   here runs in a forecast. Also here: furniture made at the bench goes into the cottage's decor. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, A = Q.pixelArt, { esc, ico, fmt } = Q, K = D.JOINERY_KINDS; if (!K || !D.JOINERY) return;
const T = D.JOINERY_TOWNS, STRONGER = 1.4, low = s => s[0].toLowerCase() + s.slice(1);
const kindsOf = Q.joineryKinds = id => (D.JOINERY[id] ? ['posts', ...D.JOINERY[id].slice(0, 2)] : []);
const rec = id => (S() && S().joinery && S().joinery[id]) || null;
Q.joineryUp = id => { const r = rec(id); return (r && r.up) || null; };
Q.joineryMade = (id, k) => { const r = rec(id); return !!r && r.made.includes(k); };
const townOf = id => D.PROJECTS[id].town, L = () => Q.lvl('carpentry');

/* ---------- the bonus ---------- */
/* a swap takes the place of the building's own bonus; the little healing the first building of a town adds stays */
const stronger = fx => Object.fromEntries(Object.entries(fx).map(([k, v]) => [k, Math.round(v * STRONGER * 200) / 200]));
const fxWith = Q.joineryFx = (id, kind) => { const own = D.PROJECTS[id].fx || {}; if (!kind || !K[kind]) return own; if (K[kind].own) return stronger(own);
  const keep = Object.keys(own).length > 1 && own.regen ? { regen: own.regen } : {}, out = { ...K[kind].fx }; for (const k in keep) out[k] = (out[k] || 0) + keep[k]; return out; };
Q.projectFx = id => { const p = (D.PROJECTS || {})[id]; if (!p) return null; const up = Q.joineryUp(id); return up && kindsOf(id).includes(up) ? fxWith(id, up) : p.fx || null; };
/* the same in the words the buildings use */
const pct = v => +(v * 100).toFixed(1) + '%', skill = k => (D.SK[k] ? D.SK[k].name : k);
const say1 = (k, v) => (k === 'regen' ? `You heal ${pct(v)} faster outside fights` : k === 'heal' ? `Food restores ${pct(v)} more health` : k === 'dr' ? `Creatures deal ${pct(v)} less damage` : k === 'coin' ? `Coins you win or find +${pct(v)}` : k === 'gather' ? `Gathering is ${pct(v)} faster`
  : k === 'grow' ? `Crops grow ${pct(v)} faster` : k === 'xpAll' ? `XP +${pct(v)} in every skill` : k.startsWith('speed_') ? `${skill(k.slice(6))} is ${pct(v)} faster` : k.startsWith('xp_') ? `${skill(k.slice(3))} XP +${pct(v)}` : '');
const fxSay = Q.joinerySay = fx => { const w = Object.entries(fx || {}).sort((a, b) => (a[0] === 'regen') - (b[0] === 'regen')).map(([k, v]) => say1(k, v)).filter(Boolean); return w.map((t, i) => (i ? low(t) : t)).join(', and ') + '.'; };
Q.projectGain = id => { const p = (D.PROJECTS || {})[id]; if (!p) return ''; return Q.joineryUp(id) ? fxSay(Q.projectFx(id)) : p.reward || ''; };

/* ---------- making one and putting it up ---------- */
const woodOf = (id, k) => { const t = T[townOf(id)]; return k === 'posts' ? t.best : t.wood; };
Q.joineryCost = (id, k) => ({ ['plank_' + woodOf(id, k)]: T[townOf(id)].n });
/* half of what sawing its planks taught you, the first time you make that piece for that building */
Q.joineryXp = (id, k) => { const saw = D.RECIPES['saw_' + woodOf(id, k)]; return saw ? Math.round(saw.xp * T[townOf(id)].n / 2) : 0; };
/* '' when it can be done now, else why not: 'locked', 'level', 'broken', 'up', 'short' */
Q.joineryWhy = (id, k) => { if (Q.forecasting || !kindsOf(id).includes(k) || !Q.skillUnlocked('carpentry')) return 'locked'; if (!S().projects[id]) return 'locked'; if ((S().damaged || {})[id]) return 'broken'; if (Q.joineryUp(id) === k) return 'up';
  if (Q.joineryMade(id, k)) return ''; if (L() < T[townOf(id)].lvl) return 'level'; return Object.entries(Q.joineryCost(id, k)).every(([i, n]) => Q.have(i) >= n) ? '' : 'short'; };
Q.fitJoinery = (id, k) => { if (Q.joineryWhy(id, k)) return false; const made = Q.joineryMade(id, k), cost = Q.joineryCost(id, k), before = JSON.stringify(S().joinery || {});
  if (!made) for (const [i, n] of Object.entries(cost)) Q.take(i, n);
  const all = S().joinery = S().joinery || {}, r = all[id] = all[id] || { up: null, made: [] }; r.up = k; if (!made) r.made.push(k);
  if (Q.save && Q.save(false) === false) { S().joinery = JSON.parse(before); if (!made) for (const [i, n] of Object.entries(cost)) Q.give(i, n); Q.fxDirty && Q.fxDirty(); Q.toast && Q.toast('Could not save, so nothing was put up.', true); return false; }
  Q.fxDirty && Q.fxDirty(); if (!made) Q.addXp('carpentry', Q.joineryXp(id, k)); Q.sfx && Q.sfx('craft'); Q.sceneDirty && Q.sceneDirty();
  Q.log && Q.log(`${K[k].name} up at the ${low(Q.signPlace ? Q.signPlace(id) : id)} in ${D.TOWN[townOf(id)].name}. ${Q.projectGain(id)}`, 'good'); Q.emit && Q.emit('lvl'); return true; };
Q.joineryDown = id => { const r = rec(id); if (Q.forecasting || !r || !r.up) return false; const was = r.up; r.up = null; if (Q.save && Q.save(false) === false) { r.up = was; return false; } Q.fxDirty && Q.fxDirty(); Q.sceneDirty && Q.sceneDirty(); return true; };
/* a save's own record: known buildings, that building's own three pieces, one of them up at most */
(Q.saveChecks = Q.saveChecks || []).push(st => { if (st.joinery === undefined) return; const o = {}, z = st.joinery; if (z && typeof z === 'object' && !Array.isArray(z)) for (const [id, r] of Object.entries(z)) { const ks = kindsOf(id); if (!ks.length || !r || typeof r !== 'object') continue;
  const made = [...new Set(Array.isArray(r.made) ? r.made : [])].filter(k => ks.includes(k)); if (made.length) o[id] = { up: made.includes(r.up) ? r.up : null, made }; } st.joinery = o; });
/* what stands in a town's scene (js/pixel_runtime.js): not beside a building that is damaged */
Q.joineryShown = town => { const out = {}; if (!S() || !S().joinery) return out; for (const id of Object.keys(S().joinery)) { const k = Q.joineryUp(id); if (k && D.PROJECTS[id] && townOf(id) === town && S().projects[id] && !(S().damaged || {})[id]) out[id] = k; } return out; };

/* ---------- the drawings ---------- */
/* where a piece stands against the 32 x 32 of its building, in town pixels: at the foot of its left or right side, a step in
   front. The gateposts are drawn across the whole front */
const STAND = { l: { x: -5, y: 17 }, r: { x: 21, y: 17 } }, arts = {};
A.joineryArt = (id, kind, k = 2) => { const H = A.HANDMADE, f = H && H.JOINERY && H.JOINERY[kind]; if (!f || !D.JOINERY[id]) return null; const w = woodOf(id, kind), key = `${kind}:${w}@${k}`, posts = kind === 'posts', n = posts ? 32 : 16;
  if (!arts[key]) { const c = A.toCanvas(A.atScale(k, () => H.sprOf(f(w), n, n))); c.lw = n; c.lh = n; c.fineK = k; arts[key] = c; }
  return posts ? { c: arts[key], x: 0, y: 1, n } : { c: arts[key], ...STAND[D.JOINERY[id][2]], n }; };
/* the restored building with a piece beside it. The card's is 64 x 64, the building moved over so both are in it; the
   panel's shows all of it, 84 x 72, at 2x */
const pics = {};
const pic = (id, kind, wide) => { const key = id + ':' + kind + ':' + !!wide; if (pics[key] !== undefined) return pics[key]; try { const c = document.createElement('canvas'), x = c.getContext('2d'), b = A.stageCanvas(D.PROJECTS[id].art || id, 4, 2), j = kind && A.joineryArt(id, kind, 2);
  c.width = wide ? 84 : 64; c.height = wide ? 72 : 64; const ox = wide ? 10 : j && kind !== 'posts' ? (D.JOINERY[id][2] === 'l' ? 10 : -10) : 0, oy = wide ? 4 : j ? -2 : 0; x.imageSmoothingEnabled = false; x.drawImage(b, ox, oy, 64, 64); if (j) x.drawImage(j.c, ox + j.x * 2, oy + j.y * 2, j.n * 2, j.n * 2); return (pics[key] = c.toDataURL()); } catch (e) { return (pics[key] = ''); } };
const cardPic = (id, kind) => `<img class="px" src="${pic(id, kind)}" width="64" height="64" alt="" draggable="false">`;

/* ---------- the page: Carpentry's Joinery tab ---------- */
UI.joineryPage = true;
const placeOf = id => (Q.signPlace ? Q.signPlace(id) : D.PROJECTS[id].name), towns = () => D.TOWNS.filter(t => T[t.id] && S().towns[t.id] && S().towns[t.id].visited).map(t => t.id);
const sitesOf = town => Object.keys(D.JOINERY).filter(id => D.PROJECTS[id] && townOf(id) === town);
const page = () => { const list = towns(), town = UI.tab.joinTown = list.includes(UI.tab.joinTown) ? UI.tab.joinTown : list.includes(S().town) ? S().town : list[0], t = T[town], sites = sitesOf(town), open = id => !!S().projects[id];
  const id = UI.tab.joinSite = sites.includes(UI.tab.joinSite) ? UI.tab.joinSite : sites.find(i => open(i) && !Q.joineryUp(i)) || sites.find(open) || sites[0], ks = kindsOf(id), up = Q.joineryUp(id), here = open(id);
  const kind = UI.tab.joinKind = ks.includes(UI.tab.joinKind) ? UI.tab.joinKind : up || ks[0], short = L() < t.lvl, n = sites.filter(Q.joineryUp).length;
  const head = list.length > 1 ? UI.dropdown({ id: 'jointown', label: 'Town', value: town, act: { do: 'jointown', a: '' }, options: list.map(x => ({ value: x, label: D.TOWN[x].name })) }) : '';
  const site = i => { const u = Q.joineryUp(i), on = i === id, o = open(i); return `<button type="button" class="lr-cat ${on ? 'on' : ''} ${o ? '' : 'locked'}" role="tab" aria-selected="${on}" data-do="joinsite" data-a="${i}"><span class="lr-c-name"><span>${esc(placeOf(i))}</span></span><small class="join-up">${o ? (u ? `${ico('check')}${esc(K[u].name)}` : 'Nothing up yet') : `${ico('lock')}Restore this building first`}</small></button>`; };
  const nav = `<nav class="lr-cats panel" role="tablist" aria-label="Buildings"><div class="phead"><h2>${esc(list.length > 1 ? 'Buildings' : D.TOWN[town].name)}</h2><small class="k">${n} of ${sites.length}</small></div>${head}${sites.map(site).join('')}</nav>`;
  const cards = `<section class="panel activity-choices"><div class="phead"><h2>Joinery</h2></div><div class="illustrated-choices ench-list join-list">${ks.map(k => { const on = k === kind, made = Q.joineryMade(id, k), why = Q.joineryWhy(id, k), lock = !here || (short && !made);
    return `<button class="illustrated-card ench-card join-card ${on ? 'selected' : ''} ${lock || why === 'short' ? 'missing' : ''}" data-task-id="${k}" data-page="carpentry" data-do="joinpick" data-a="${k}" aria-pressed="${on}"><span class="choice-art">${cardPic(id, k)}</span><b>${esc(K[k].name)}</b><small>${esc(fxSay(K[k].own ? Q.joineryFx(id, k) : K[k].fx).replace(/\.$/, ''))}</small><span class="choice-state">${up === k ? ico('check') + ' Up now' : made ? 'Made' : lock ? ico('lock') + (here ? ` ${UI.toGo ? esc(UI.toGo('Level ' + t.lvl, 'carpentry', L())) : 'Level ' + t.lvl}` : ' Restore the building first') : why === 'short' ? 'Missing planks' : ''}</span></button>`; }).join('')}</div></section>`;
  const made = Q.joineryMade(id, kind), why = Q.joineryWhy(id, kind), name = low(K[kind].name), cur = fxSay(Q.projectFx(id) || {}), then = fxSay(fxWith(id, kind));
  const facts = up === kind ? `<p class="join-fx"><b>Now:</b> ${esc(cur)}</p>` : `<p class="join-fx"><b>Now:</b> ${esc(here ? cur : 'Not restored yet.')}</p><p class="join-fx join-then"><b>With ${esc(/s$/.test(name) ? 'these' : 'this')}:</b> ${esc(then)}</p>`;
  const btn = up === kind ? `<button class="btn" data-do="joindown" data-a="${id}">Take the ${esc(name.toLowerCase())} down</button>` : `<button class="btn primary task-primary" data-do="joinfit" data-a="${id}" data-b="${kind}" ${why ? 'disabled' : ''}>${why === 'locked' ? 'Restore the building first' : why === 'broken' ? 'Repair the building first' : why === 'level' ? `Carpentry ${t.lvl}` : why === 'short' ? 'Missing planks' : made ? `Put up ${esc(name)}` : `Make ${esc(name)}`}</button>`;
  const sign = here && Q.signSites && UI.DO.signs ? `<button class="btn sm sg-open" data-do="signs" data-a="${id}" data-tip="text:Two planks. The sign hangs outside the building in the town.">${ico('carpentry')}Carve a sign</button>` : '';
  const detail = `<section class="panel activity-stage ench-stage join-stage"><div class="activity-caption"><div class="activity-controls"><div class="phead lr-named"><div class="join-pic" aria-hidden="true"><img class="px" src="${pic(id, kind, true)}" width="168" height="144" alt="" draggable="false"></div><div><h2>${esc(K[kind].name)}</h2><small class="join-where">${esc(placeOf(id))}, ${esc(D.TOWN[town].name)}</small></div></div></div><div class="activity-detail"><div class="task-summary"><p>${esc(K[kind].sub)}</p>${facts}${made || up === kind ? '' : `<div class="recipe-ingredients">${Object.entries(Q.joineryCost(id, kind)).map(([i, c]) => UI.needTile(i, c, { live: true })).join('')}</div>`}</div><div class="activity-actions">${btn}${sign}</div></div></div></section>`;
  return `<div class="activity-workspace task-panel lr-flow lr-recipes lr-enchant lr-join">${nav}${detail}${cards}</div>`; };
if (UI.V && UI.V.carpentry) { const v0 = UI.V.carpentry; UI.V.carpentry = (...a) => { if (!Q.skillUnlocked('carpentry')) return v0(...a); const on = UI.tab['cross:carpentry'] === 'joinery' && towns().length > 0, tab = (id, icon, label, sel) => `<button class="btn ${sel ? 'on' : ''}" data-do="crossview" data-a="carpentry" data-b="${id}">${ico(icon)}${label}</button>`;
  return `<nav class="btnrow cross-tabs">${tab('recipes', 'carpentry', 'Bench', !on)}${tab('joinery', 'house', 'Joinery', on)}</nav>` + (on ? page() : v0(...a)); }; }
if (UI.DO) Object.assign(UI.DO, {
  jointown: (a, v) => { UI.tab.joinTown = v; UI.tab.joinSite = UI.tab.joinKind = null; Q.sfx && Q.sfx('tab'); UI.render(false); },
  joinsite: id => { UI.tab.joinSite = id; UI.tab.joinKind = null; Q.sfx && Q.sfx('tab'); UI.render(false); },
  joinpick: k => { UI.tab.joinKind = k; Q.sfx && Q.sfx('tab'); UI.render(false); },
  joinfit: (id, k) => { if (Q.fitJoinery(id, k)) { UI.render(false); UI.renderHud && UI.renderHud(); } },
  joindown: id => { if (Q.joineryDown(id)) UI.render(false); },
  /* from the building's own card on Town projects: the tab, on that building */
  joingo: id => { UI.tab['cross:carpentry'] = 'joinery'; UI.tab.joinTown = townOf(id); UI.tab.joinSite = id; UI.tab.joinKind = null; Q.go('carpentry'); }
});
/* the restored building's card: what is up beside it, and the way to change it */
UI.joineryLine = id => { if (!D.JOINERY[id] || !S().projects[id] || !Q.skillUnlocked('carpentry')) return ''; const u = Q.joineryUp(id); return `<div class="proj-join"><button class="btn sm" data-do="joingo" data-a="${id}">${ico('carpentry')}${u ? esc(K[u].name) : 'Add joinery'}</button></div>`; };
/* what a plank is for */
if (Q.usesOf) { const u0 = Q.usesOf; Q.usesOf = id => { const out = u0(id), w = /^plank_(.+)$/.exec(id); if (!w || out.length > 2) return out; const t = D.TOWNS.find(x => T[x.id] && (T[x.id].wood === w[1] || T[x.id].best === w[1])); if (t) out.push({ k: 'joinery', text: `Joinery for the buildings in ${t.name}` }); return out; }; }

/* ---------- furniture for the cottage ---------- */
/* a piece you made is yours like one you bought (js/decor.js); one you bought cannot be made as well */
const give0 = Q.give; Q.give = (id, n = 1) => { const r = give0(id, n), f = D.ITEMS[id] && D.ITEMS[id].furniture; if (f && n > 0 && S()) { const z = S().decor = S().decor && typeof S().decor === 'object' ? S().decor : {}; (z.owned = z.owned || {})[f] = true; z.rooms = z.rooms || {}; } return r; };
const gate0 = Q.recipeGate; Q.recipeGate = r => { const g = gate0 ? gate0(r) : ''; return g || !r || !r.furniture || !Q.decorOwned || !Q.decorOwned(r.furniture) ? g : 'You already have this piece'; };
})();
