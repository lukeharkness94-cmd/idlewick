/* Idlewick: the barber (owner, 13 Dec 2026: "a barber in every town"). A Barber tab in the shop of the town you are
   standing in. Every barber offers the seven cuts a hero can start with, free, and the town's own cut, bought once
   there; each town also sells one hair dye, bought once, beside the five starting colours. Anything owned is free to
   switch to at any barber. The cut is S.look.style and the colour S.look.hair (a hex, drawn with its ramp in
   js/pixelart.js A.HAIR); the town cuts and dyes owned live in S.barber = { cuts: [id], dyes: [id] }. Purely cosmetic:
   no stat, XP or unlock, nothing in a forecast or simulation. The figure, skin, face and tunic are not changed here.
   The cuts are drawn in js/pixel_hero_fine.js (CUTS), every figure, front and side. Loaded before js/shop_shell.js,
   which adds the tab to the shop's column of categories. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, fmt } = Q;

/* ---------- the catalogue ---------- */
const BASE_CUTS = [
  ['sides', 'Short back and sides', 'Tidy at the sides, ambitious on top.'], ['short', 'Short', 'Out of the way and out of the soup.'],
  ['tousled', 'Tousled', 'Like you have just woken up. You may have.'], ['long', 'Long', 'Down to the shoulders and into everything.'],
  ['ponytail', 'Ponytail', 'Tied back for work.'], ['bun', 'Bun', 'Up, out of the way, and good for keeping a pencil.'], ['curly', 'Curly', 'Does what it likes.']];
/* the town cuts, in map order: a few hundred coins in Willowbrook rising to a few thousand at the Hollow Crown */
const TOWN_CUTS = [
  ['hathair', 'willowbrook', 'Hat hair', 300, 'Flattened by years under a straw hat. Now it stays that way.'],
  ['crownbraid', 'mossbarrow', 'Crown braid', 500, 'One long plait pinned round the head. Market-day best.'],
  ['pigtail', 'saltmere', 'Tarred pigtail', 800, 'A sailor’s queue, bound and tarred against the spray.'],
  ['topknot', 'ironpeak', 'Miner’s topknot', 1200, 'Shaved at the sides and tied up on top, clear of the lamp.'],
  ['fenlank', 'gloomfen', 'Fen fringe', 1700, 'Long, damp and over one eye. You see half the fen, the better half.'],
  ['flamecrest', 'emberfall', 'Flame crest', 2300, 'Swept up like a fire. The tips really are singed.'],
  ['tonsure', 'skyreach', 'Tonsure', 3000, 'Bald on top, level all round. Very restful.'],
  ['kingswave', 'hollow', 'King’s wave', 4000, 'Parted and waved like the old king’s portraits.']];
D.BARBER_CUTS = [...BASE_CUTS.map(([id, name, line]) => ({ id, name, line, town: null, price: 0 })), ...TOWN_CUTS.map(([id, town, name, price, line]) => ({ id, name, line, town, price }))];
D.BARBER_CUT = Object.fromEntries(D.BARBER_CUTS.map(c => [c.id, c]));
const BASE_DYES = ['Dark brown', 'Chestnut', 'Blond', 'Copper', 'Silver'];
const TOWN_DYES = [['clover', 'willowbrook', 'Clover pink', 200], ['mulberry', 'mossbarrow', 'Mulberry', 300], ['seagreen', 'saltmere', 'Sea green', 500], ['irongrey', 'ironpeak', 'Iron grey', 750],
  ['marshviolet', 'gloomfen', 'Marsh violet', 1000], ['ember', 'emberfall', 'Ember orange', 1400], ['cloudwhite', 'skyreach', 'Cloud white', 1800], ['royalblue', 'hollow', 'Royal blue', 2400]];
D.HAIR_DYES = [...D.LOOKS.hair.map((col, i) => ({ id: 'hair' + i, name: BASE_DYES[i], col, town: null, price: 0 })),
  ...TOWN_DYES.map(([id, town, name, price], i) => ({ id, name, col: D.LOOKS.dyes[i], town, price }))];
D.HAIR_DYE = Object.fromEntries(D.HAIR_DYES.map(d => [d.id, d]));
/* each barber's one dry remark */
D.BARBER_SAYS = {
  willowbrook: 'Mostly I take hats off people. Then they put them back on.', mossbarrow: 'Sit still. It’s market day and I’ve had a cow in that chair.',
  saltmere: 'I learned on rope. Rope doesn’t complain.', ironpeak: 'Lamps catch hair. Ask anyone here with eyebrows.',
  gloomfen: 'It’ll be damp again by the time you’re home. Everything is.', emberfall: 'The singeing is free. I can’t stop it.',
  skyreach: 'The monks come in once a month and say nothing. Lovely.', hollow: 'The old king sat in that chair. He didn’t tip either.' };

/* ---------- the save ---------- */
const TOWN_CUT_IDS = new Set(TOWN_CUTS.map(c => c[0])), TOWN_DYE_IDS = new Set(TOWN_DYES.map(d => d[0]));
const dyeOfHex = hex => D.HAIR_DYES.find(d => typeof hex === 'string' && d.col.toLowerCase() === hex.toLowerCase()) || null;
const list = (a, ok) => (Array.isArray(a) ? [...new Set(a.filter(x => typeof x === 'string' && ok.has(x)))] : []);
const clean = st => { const b = st.barber && typeof st.barber === 'object' && !Array.isArray(st.barber) ? st.barber : {};
  const out = { cuts: list(b.cuts, TOWN_CUT_IDS), dyes: list(b.dyes, TOWN_DYE_IDS) }, L = st.look;
  if (L && typeof L === 'object') {
    /* an unknown cut was drawn as the tousled mop anyway; a cut or dye already worn counts as owned (never take a look away) */
    if (typeof L.style === 'string' && !D.BARBER_CUT[L.style]) L.style = 'tousled';
    if (TOWN_CUT_IDS.has(L.style) && !out.cuts.includes(L.style)) out.cuts.push(L.style);
    const d = dyeOfHex(L.hair); if (d && d.town && !out.dyes.includes(d.id)) out.dyes.push(d.id); }
  st.barber = out; };
(Q.saveChecks = Q.saveChecks || []).push(clean);
const B = () => { const s = S(); if (!s.barber || !Array.isArray(s.barber.cuts) || !Array.isArray(s.barber.dyes)) clean(s); return s.barber; };

/* ---------- owning, buying and changing ---------- */
const off = () => Q.forecasting || (Q.sim && Q.sim.on);
Q.barberOwnsCut = id => { const c = D.BARBER_CUT[id]; return !!c && (!c.town || B().cuts.includes(id)); };
Q.barberOwnsDye = id => { const d = D.HAIR_DYE[id]; return !!d && (!d.town || B().dyes.includes(id)); };
Q.barberWearing = () => { const L = S().look || {}, d = dyeOfHex(L.hair); return { cut: D.BARBER_CUT[L.style] ? L.style : 'tousled', dye: d ? d.id : null }; };
/* the coins a look costs here: whatever of it is not owned yet */
Q.barberCost = ({ cut, dye } = {}) => (cut && !Q.barberOwnsCut(cut) ? D.BARBER_CUT[cut].price : 0) + (dye && !Q.barberOwnsDye(dye) ? D.HAIR_DYE[dye].price : 0);
const soldElsewhere = x => x && x.town && x.town !== S().town;
Q.barberWhy = ({ cut, dye } = {}) => { if (off()) return 'Not in a forecast.';
  const c = cut && D.BARBER_CUT[cut], d = dye && D.HAIR_DYE[dye]; if ((cut && !c) || (dye && !d) || (!c && !d)) return 'No such cut.';
  if (c && !Q.barberOwnsCut(cut) && soldElsewhere(c)) return `Sold in ${D.TOWN[c.town].name}.`;
  if (d && !Q.barberOwnsDye(dye) && soldElsewhere(d)) return `Sold in ${D.TOWN[d.town].name}.`;
  const cost = Q.barberCost({ cut, dye }); if (S().coins < cost) return `You need ${fmt(cost - S().coins)} more coins.`; return ''; };
/* buy what is missing and wear the look: spent and saved together or not at all */
Q.barberGet = ({ cut, dye } = {}) => { const why = Q.barberWhy({ cut, dye }); if (why) { if (!off() && Q.toast) Q.toast(why, true); return false; }
  const before = JSON.parse(JSON.stringify(S())), b = B(), cost = Q.barberCost({ cut, dye });
  if (cut && !Q.barberOwnsCut(cut)) b.cuts.push(cut); if (dye && !Q.barberOwnsDye(dye)) b.dyes.push(dye);
  S().coins -= cost; S().look = Object.assign({}, S().look, cut ? { style: cut } : {}, dye ? { hair: D.HAIR_DYE[dye].col } : {});
  if (Q.save && Q.save() === false) { Q.S = before; if (Q.xpAliases) Q.xpAliases(Q.S); if (Q.fxDirty) Q.fxDirty(); if (Q.toast) Q.toast('That could not be saved, so nothing changed.', true); return false; }
  if (Q.sfx) Q.sfx(cost ? 'buy' : 'page'); if (Q.emit) Q.emit('shop'); return true; };

/* ---------- the Barber tab ---------- */
const reached = town => !town || !!(S().towns && S().towns[town]);
const pick = () => { const w = Q.barberWearing(), t = UI.tab || (UI.tab = {});
  if (!D.BARBER_CUT[t.barberCut]) t.barberCut = w.cut; if (t.barberDye !== undefined && t.barberDye !== null && !D.HAIR_DYE[t.barberDye]) t.barberDye = null;
  return { cut: t.barberCut, dye: t.barberDye != null ? t.barberDye : w.dye }; };
/* what the mirror shows: the picked cut and colour on the hero (a cut from a town not reached yet is not shown) */
const lookOf = ({ cut, dye }) => { const L = Object.assign({}, S().look), c = D.BARBER_CUT[cut], d = dye && D.HAIR_DYE[dye];
  if (c && reached(c.town)) L.style = cut; if (d && reached(d.town)) L.hair = d.col; return L; };
const townWord = town => `${D.TOWN[town].name}’s barber`;
const stateOf = (x, owns, worn) => worn ? '<span class="ok">Wearing</span>' : owns ? (x.town ? 'Owned' : 'Free') : x.town !== S().town ? esc(townWord(x.town)) : UI.money(x.price);
const cutCard = (c, sel, worn) => { const seen = reached(c.town), owns = Q.barberOwnsCut(c.id), look = Object.assign({}, S().look, { style: seen ? c.id : S().look.style });
  const name = seen ? c.name : '???', tip = seen ? (owns ? c.name : `${c.name} · ${townWord(c.town)}`) : `Reach ${D.TOWN[c.town].name}`;
  return `<button type="button" class="illustrated-card barber-cut ${owns || c.town === S().town ? '' : 'locked'} ${sel ? 'selected' : ''}" data-do="barbercut" data-a="${c.id}" aria-pressed="${sel}" data-tip="text:${esc(tip)}">`
    + `<span class="choice-art ${seen ? '' : 'blackout'}"><img class="pxa" src="${Q.heroHeadUrl(look)}" width="64" height="64" alt="" draggable="false"></span><b>${esc(name)}</b><span class="choice-state">${stateOf(c, owns, worn)}</span></button>`; };
/* a dye is a swatch of its colour; its name and where it is sold are in its tooltip and under the row once picked */
const dyeChip = (d, sel, worn) => { const seen = reached(d.town), owns = Q.barberOwnsDye(d.id), here = d.town === S().town;
  const tip = seen ? d.name + (owns ? (worn ? ' · Wearing' : '') : here ? ' · ' + fmt(d.price) + ' coins' : ' · ' + townWord(d.town)) : 'Reach ' + D.TOWN[d.town].name;
  return `<button type="button" class="barber-dye ${owns || here ? '' : 'locked'} ${sel ? 'selected' : ''} ${worn ? 'worn' : ''}" data-do="barberdye" data-a="${d.id}" aria-pressed="${sel}" aria-label="${esc(tip)}" data-tip="text:${esc(tip)}">`
    + `<span class="barber-swatch ${seen ? '' : 'unseen'}" style="--sw:${seen ? d.col : 'transparent'}" aria-hidden="true">${seen ? (owns || here ? '' : Q.ico('lock')) : '?'}</span></button>`; };
/* seven free cuts, then the town cuts you can wear or buy here, then the rest, each in map order */
const order = xs => [...xs.filter(x => !x.town), ...xs.filter(x => x.town && (Q.barberOwnsCut(x.id) || Q.barberOwnsDye(x.id) || x.town === S().town)), ...xs.filter(x => x.town && !(Q.barberOwnsCut(x.id) || Q.barberOwnsDye(x.id) || x.town === S().town))];
UI.barberPage = () => {
  const town = S().town, w = Q.barberWearing(), p = pick(), c = D.BARBER_CUT[p.cut], d = p.dye && D.HAIR_DYE[p.dye];
  const changeCut = p.cut !== w.cut, changeDye = !!p.dye && p.dye !== w.dye, want = { cut: changeCut ? p.cut : null, dye: changeDye ? p.dye : null };
  const cost = Q.barberCost(want), why = changeCut || changeDye ? Q.barberWhy(want) : '', cutSeen = reached(c.town), look = lookOf(p);
  const label = !changeCut && !changeDye ? 'Your look now' : cost ? (changeCut && changeDye && !Q.barberOwnsCut(p.cut) && !Q.barberOwnsDye(p.dye) ? 'Buy both' : changeCut && !Q.barberOwnsCut(p.cut) ? 'Buy cut' : 'Buy dye') : changeCut && changeDye ? 'Get this look' : changeCut ? 'Get this cut' : 'Get this colour';
  const label2 = /^Sold in/.test(why) ? why.replace(/\.$/, '') : label;
  const action = `<button type="button" class="btn ${!why && (changeCut || changeDye) ? 'primary' : ''}" data-do="${cost ? 'barberbuy' : 'barberset'}" ${why || !(changeCut || changeDye) ? 'disabled' : ''}>${esc(label2)}${cost && label2 === label ? ' · ' + UI.money(cost) : ''}</button>`;
  const fig = view => `<span class="barber-fig barber-${view}"><img class="pxa" src="${Q.heroMirrorUrl(look, view)}" width="144" height="192" alt="" draggable="false"></span>`;
  const name = cutSeen ? c.name : '???';
  const dyeSeen = d && reached(d.town), dyeLine = !d ? '' : !dyeSeen ? `${D.TOWN[d.town].name}’s barber has a dye.` : `${d.name}${Q.barberOwnsDye(d.id) || d.town === town ? '' : ' · ' + townWord(d.town)}`;
  return `${UI.shopHeader ? UI.shopHeader() : ''}<div class="visual-shop barber-shop"><section class="panel shop-stock barber-stock" aria-label="Cuts">
      <p class="barber-says">“${esc(D.BARBER_SAYS[town] || 'Sit down. Hold still.')}”</p>
      <div class="illustrated-choices barber-cuts">${order(D.BARBER_CUTS).map(x => cutCard(x, x.id === p.cut, x.id === w.cut)).join('')}</div></section>
    <section class="panel shop-task barber-task"><h2>${esc(name)}</h2>
      <div class="barber-mirror" role="img" aria-label="Your hero, front and side, as the barber would leave them">${fig('front')}${fig('side')}</div>
      <p class="barber-line">${esc(cutSeen ? c.line : `${D.TOWN[c.town].name}’s barber has it. Reach ${D.TOWN[c.town].name} first.`)}</p>
      <div class="barber-dyes" role="group" aria-label="Hair colour">${order(D.HAIR_DYES).map(x => dyeChip(x, x.id === p.dye, x.id === w.dye)).join('')}</div>
      <p class="barber-dye-name">${esc(dyeLine)}</p>
      ${why && why !== 'Not in a forecast.' && !/^Sold in/.test(why) ? `<p class="bad sm">${esc(why)}</p>` : ''}<div class="barber-action">${action}</div></section></div>`;
};
const shop0 = UI.V.shop;
UI.V.shop = () => (UI.shopTab === 'barber' ? UI.barberPage() : shop0());
const redraw = sel => { const l = document.querySelector('#view .barber-cuts'), top = l ? l.scrollTop : 0; UI.render(false);
  const l2 = document.querySelector('#view .barber-cuts'); if (l2) l2.scrollTop = top; const el = sel && document.querySelector(sel); if (el && el.focus) el.focus({ preventScroll: true }); };
const done = () => { const t = UI.tab; t.barberCut = null; t.barberDye = null; if (UI.renderHud) UI.renderHud(); redraw('#view .barber-action .btn'); };
Object.assign(UI.DO, {
  barbercut: id => { if (!D.BARBER_CUT[id]) return; UI.tab.barberCut = id; if (Q.sfx) Q.sfx('page'); redraw(`#view .barber-cut[data-a="${id}"]`); },
  barberdye: id => { if (!D.HAIR_DYE[id]) return; UI.tab.barberDye = id; if (Q.sfx) Q.sfx('page'); redraw(`#view .barber-dye[data-a="${id}"]`); },
  barberbuy: () => { const p = pick(), w = Q.barberWearing(); if (Q.barberGet({ cut: p.cut !== w.cut ? p.cut : null, dye: p.dye && p.dye !== w.dye ? p.dye : null })) done(); },
  barberset: () => { const p = pick(), w = Q.barberWearing(); if (Q.barberGet({ cut: p.cut !== w.cut ? p.cut : null, dye: p.dye && p.dye !== w.dye ? p.dye : null })) done(); }
});
/* opening the tab starts from the look you wear */
const tab0 = UI.DO.shoptab; UI.DO.shoptab = a => { if (a === 'barber' && UI.shopTab !== 'barber') { UI.tab.barberCut = null; UI.tab.barberDye = null; } return tab0(a); };
})();
