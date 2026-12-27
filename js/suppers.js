/* Idlewick: having people round to supper (owner, 24 Dec 2026: "Three stories, then a keepsake"; js/supper_data.js holds
   what everybody asks for and says). On Quests -> People, anybody you have met can be asked round to your hearth: they
   name a dish, you cook two of it, and they come, eat it and tell you a story. Each of them has three, told in order, and
   brings you a keepsake with the third, which stands about with the rest of the decor (js/decor.js). A story you have
   heard can be read again there. There is no score, nothing runs out and nobody minds waiting; the washing-up takes an
   hour of game time, so it is one supper at a time. Rook comes once Rook has told you enough to be known by.
   Saved in S.suppers { told: { id: 0-3 }, last: game time of the last supper }; a supper is spent and saved together or
   not at all, and none happens in a forecast or while you are away. tests/suppers.cjs. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, A = Q.pixelArt;
if (!D.SUPPERS || !Q.folkMet || !D.FOLK) return;
const esc = Q.esc || (s => String(s)), HOUR = 3600000, EACH = 2, FULL = 3, ROOK = 6;
const FOLK = {}; for (const f of D.FOLK) FOLK[f.id] = f;
const lowName = id => (Q.lowItem ? Q.lowItem(D.ITEMS[id].name) : D.ITEMS[id].name.toLowerCase());
const Z = () => { const s = S(); if (!s.suppers || typeof s.suppers !== 'object' || !s.suppers.told) s.suppers = { told: {} }; return s.suppers; };
(Q.saveChecks = Q.saveChecks || []).push(st => { const z = st.suppers; if (z === undefined) return; if (!z || typeof z !== 'object' || Array.isArray(z)) { delete st.suppers; return; }
  const told = {}; for (const [id, n] of Object.entries(z.told && typeof z.told === 'object' ? z.told : {})) if (D.SUPPERS[id] && +n > 0) told[id] = Math.min(FULL, Math.floor(+n)) || 1;
  st.suppers = { told }; if (Number.isFinite(+z.last) && z.last != null) st.suppers.last = Math.min(+st.gameTime || 0, Math.max(0, +z.last));
  /* somebody who has told you everything has given you what they had for you */
  for (const [id, n] of Object.entries(told)) if (n === FULL && D.DECOR && D.DECOR['keep_' + id]) { st.decor = st.decor && st.decor.owned ? st.decor : { owned: {}, rooms: {} }; st.decor.owned['keep_' + id] = true; } });

Q.supperTold = id => (S() && Z().told[id]) || 0;
Q.supperDish = id => { const s = D.SUPPERS[id], n = Q.supperTold(id); return s && n < FULL ? s.ask[n] : null; };
/* how long the plates still want washing, in game time */
Q.supperWait = () => { const l = S() && Z().last; return l == null ? 0 : Math.max(0, HOUR - ((+S().gameTime || 0) - l)); };
const known = id => Q.folkMet().some(f => f.id === id), rook = id => id === 'rook' && Q.rookBeat && Q.rookBeat() < ROOK;
Q.supperWhy = id => { const s = D.SUPPERS[id], f = FOLK[id]; if (!s || !f) return 'Nobody by that name.'; if (Q.forecasting || (Q.sim && Q.sim.on)) return 'Not in a forecast.'; if (!known(id)) return 'You haven’t met.';
  if (Q.supperTold(id) >= FULL) return `You’ve heard all of ${Q.folkShort ? Q.folkShort(FOLK[id].n) : FOLK[id].n}’s stories.`; if (rook(id)) return `Rook keeps to the road for now. Serve a warrant in ${ROOK - Q.rookBeat()} more ${ROOK - Q.rookBeat() === 1 ? 'town' : 'towns'}.`;
  const w = Q.supperWait(); if (w > 0) return `You’re still washing up from last time. ${Math.ceil(w / 60000)} min left.`;
  const d = Q.supperDish(id), have = Q.have(d); return have < EACH ? `You need ${EACH - have} more ${lowName(d)}.` : ''; };
Q.supperReady = () => Q.folkMet().filter(f => !Q.supperWhy(f.id)).map(f => f.id);
Q.supperCount = () => ({ have: Object.values(S() ? Z().told : {}).reduce((a, b) => a + b, 0), need: Object.keys(D.SUPPERS).length * FULL });
/* two plates, one story; the third brings the keepsake */
Q.supperHost = id => { if (Q.supperWhy(id)) return false; const before = JSON.parse(JSON.stringify(S())), n = Q.supperTold(id), dish = Q.supperDish(id);
  Q.take(dish, EACH); const z = Z(); z.told[id] = n + 1; z.last = +S().gameTime || 0; if (n + 1 === FULL && Q.decorKeep) Q.decorKeep('keep_' + id);
  if (Q.save && Q.save() === false) { Q.S = before; if (Q.xpAliases) Q.xpAliases(Q.S); if (Q.fxDirty) Q.fxDirty(); Q.invDirty = true; if (Q.toast) Q.toast('That could not be saved, so nobody has come round yet.', true); return false; }
  Q.invDirty = true; if (Q.journal) Q.journal('quest', `${FOLK[id].n} came round for supper. You had ${lowName(dish)}.`, 'house'); if (Q.emit) Q.emit('inv'); return n; };

/* every bit of it told: a goal for Home's long-term slot and its late board */
if (Q.goalLongTracks) Q.goalLongTracks.suppers = { label: 'Supper stories', ic: 'cooking', page: 'people', count: Q.supperCount };
if (Array.isArray(D.LATE_GOALS)) D.LATE_GOALS.push({ id: 'suppers', name: 'Suppers', page: 'people', open: () => Q.folkMet().length > 0, said: 'stories heard', count: Q.supperCount,
  step: () => { const f = Q.folkMet().filter(x => Q.supperTold(x.id) < FULL && !rook(x.id)).sort((a, b) => Q.supperTold(b.id) - Q.supperTold(a.id))[0]; if (!f) return null; const d = Q.supperDish(f.id);
    return { title: `Have ${f.n} round`, detail: `${f.n} would like ${lowName(d)}. ${Q.supperTold(f.id)} of ${FULL} stories heard.`, action: 'folkfrom', a: f.n, label: 'Open People' }; } });

if (!UI.V || !UI.V.people) return;
const NTH = ['First', 'Second', 'Third'];
/* ---------- the table: your own room of an evening, painted by hand (js/hand_house_1.js), with the two of you at it ---------- */
const cache = {}, layer = k => { if (cache[k]) return cache[k]; const R = A && A.ROOMS && A.ROOMS.supper; if (!R || !R[k]) return ''; return (cache[k] = A.ROOMS.canvas(R[k](), 432, 144).toDataURL()); };
UI.supperScene = (id, n) => { const f = FOLK[id], back = layer('back'), dish = D.SUPPERS[id].ask[n]; if (!back) return ''; const hero = Q.heroFineUrl ? Q.heroFineUrl(S().look, 'side', 0, null, 1) : '';
  const im = (cls, src, extra = '') => src ? `<img class="pxa ${cls}" src="${src}" alt="" draggable="false" ${extra}>` : '';
  return `<div class="supper-scene" role="img" aria-label="You and ${esc(f.n)} at your table, with ${esc(lowName(dish))}">${im('ss-l', back)}${im('ss-hero', hero)}${im('ss-guest', Q.folkUrl(f, 4), `data-folk="${id}" data-fk="4"`)}${im('ss-l', layer('front'))}<span class="ss-dish">${Q.artImage ? Q.artImage('item', dish, 64) : ''}</span></div>`; };
const story = (id, n, fresh) => { const f = FOLK[id], s = D.SUPPERS[id], [line, says] = s.say[n], gift = fresh && n === FULL - 1 && D.DECOR && D.DECOR['keep_' + id];
  return `<div class="supper">${UI.supperScene(id, n)}<div class="journal-reading supper-read"><p class="supper-line">${esc(line)}</p><p>“${esc(says)}”</p>${gift ? `<div class="supper-gift"><img class="pxa" src="${A.decorUrl(gift.id, 4)}" width="64" height="64" alt="" draggable="false"><span><b>${esc(gift.name)}</b><small>${esc(gift.line)}</small></span></div>` : ''}</div></div>`; };
const show = (id, n, fresh) => { const f = FOLK[id], done = () => { Q.closeModal(); UI.render && UI.render(false); }, gift = fresh && n === FULL - 1;
  Q.modal({ title: `${f.n} at your table`, wide: true, body: story(id, n, fresh), actions: [...(gift ? [{ label: 'Choose where the keepsake goes', role: 'plain', fn: () => { Q.closeModal(); UI.DO.supperkeep(); } }] : []), { label: fresh ? 'Say goodnight' : 'Close', primary: true, role: 'plain', fn: done }] }); };

/* where a keepsake can be stood: the cottage's rooms if you have it, else a town house, else it waits in the cupboard */
const placed = id => { const w = Q.decorWhere && Q.decorWhere('keep_' + id); return !w ? 'In the cupboard' : UI.decorSays ? UI.decorSays(w) : ''; };
const hasRoom = () => !!(S().house && S().house.owned) || !!(Q.housesOwned && Q.housesOwned().length);
const box = f => { const id = f.id, s = D.SUPPERS[id]; if (!s) return ''; const n = Q.supperTold(id), why = Q.supperWhy(id), dish = Q.supperDish(id), short = Q.folkShort ? Q.folkShort(f.n) : f.n;
  const heard = n ? `<div class="btnrow supper-told"><small>Hear a story again</small>${NTH.slice(0, n).map((t, i) => `<button class="btn sm" data-do="supperread" data-a="${id}" data-b="${i}" aria-label="${t} supper’s story">${t}</button>`).join('')}</div>` : '';
  if (n >= FULL) { const k = D.DECOR && D.DECOR['keep_' + id]; return `<section class="folk-supper" aria-label="Supper"><h3>Supper</h3>${k ? `<div class="supper-gift"><img class="pxa" src="${A.decorUrl(k.id, 4)}" width="64" height="64" alt="" draggable="false"><span><b>${esc(k.name)}</b><small>${esc(placed(id))}</small></span>${hasRoom() ? '<button class="btn sm" data-do="supperkeep">Place this keepsake</button>' : ''}</div>` : ''}${heard}</section>`; }
  if (rook(id)) return `<section class="folk-supper" aria-label="Supper"><h3>Supper</h3><p>${esc(why)}</p></section>`;
  const wait = Q.supperWait() > 0;
  return `<section class="folk-supper" aria-label="Supper"><h3>Supper</h3><p>${esc(n ? `${short} would come again for ${lowName(dish)}.` : `${short} would like ${lowName(dish)}. Cook enough for two.`)}</p>${UI.needTiles ? UI.needTiles({ [dish]: EACH }, { compact: true, live: true }) : ''}
    <div class="btnrow"><button class="btn primary" data-do="supperhost" data-a="${id}" ${why ? 'disabled' : ''}>Have ${esc(short)} round</button>${wait ? `<small>${esc(why)}</small>` : ''}</div>${heard}</section>`; };
const ico = n => (Q.ico ? Q.ico(n) : '');
{ const v0 = UI.V.people; UI.V.people = () => { let h = v0(); const f = FOLK[UI.tab.folk]; if (!f || !h.includes('<ul class="folk-notes">')) return h; h = h.replace('<ul class="folk-notes">', box(f) + '<ul class="folk-notes">');
    /* a plate on the card of anybody who could come tonight */
    for (const id of Q.supperReady()) h = h.replace(new RegExp(`(<button class="folk-card[^>]*data-a="${id}"[^>]*>)`), `$1<i class="folk-plate" role="img" aria-label="Supper’s ready" data-tip="text:You have what ${esc(FOLK[id].n)} would like for supper.">${ico('cooking')}</i>`);
    return h; }; }
UI.DO = UI.DO || {};
UI.DO.supperhost = id => { const why = Q.supperWhy(id); if (why) { if (Q.toast) Q.toast(why, true); return; } const n = Q.supperHost(id); if (n === false) return; if (Q.sfx) Q.sfx('quest'); if (UI.renderHud) UI.renderHud(); show(id, n, true); };
UI.DO.supperread = (id, n) => { n = +n; if (D.SUPPERS[id] && n < Q.supperTold(id)) { if (Q.sfx) Q.sfx('page'); show(id, n, false); } };
UI.DO.supperkeep = () => { if (S().house && S().house.owned) { UI.tab.houseView = 'decor'; Q.go('house'); } else if (Q.housesOwned && Q.housesOwned().length) { UI.tab.houseTown = Q.housesOwned()[0]; UI.tab.houseTab = 'decor'; UI.tab.houseSpot = 0; Q.go('houses'); } else if (Q.toast) Q.toast('The keepsake is in the cupboard. Buy the cottage or a town house and you can put the keepsake out.'); };
})();
