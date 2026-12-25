/* Idlewick: the tailor (owner, 13 Dec 2026, polled: "tunics, cloaks and hats" and "a switch to show clothes over
   armour"). A Tailor tab in the shop of the town you are standing in, beside the Barber. Each town's tailor sells three
   pieces in the town's own character, a hat, a tunic and a cloak, from a couple of hundred coins in Withy Green to a few
   thousand at the Hollow Crown. A piece is bought once in its town, spent and saved together or not at all (big spends
   hold to confirm), then worn, swapped or taken off for nothing at any tailor. A piece from a town not reached yet is not
   shown. Looks only: no stat, XP or unlock, never a backpack item, nothing in a forecast or simulation.
   What is worn is S.look.wear = { hat, tunic, cloak } (an id or null each); what is owned is S.wardrobe = { owned: [id] };
   the switch is settings.clothesOver. Off (the default), worn armour shows as before and a hat shows only with no helm,
   a tunic only with no body armour; a cloak always shows, in place of the skill cape. On, the clothes always show.
   The pieces are drawn on the hero in js/pixel_hero_fine.js (CLOTHES), both views, every pose; js/pixel_runtime.js
   (heroOpts) decides what shows. Loaded before js/shop_shell.js, which adds the tab to the shop's column. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, fmt } = Q;

/* ---------- the catalogue: [id, kind, town, name, price, sleeve colour (tunics), line] in map order ---------- */
const PIECES = [
  ['straw', 'hat', 'willowbrook', 'Straw hat', 200, 'Straw, with a wide brim. The goat has had a bit of the back.'],
  ['smock', 'tunic', 'willowbrook', 'Farmhand’s smock', 250, 'Loose linen with deep pockets.'],
  ['homespun', 'cloak', 'willowbrook', 'Homespun cloak', 300, 'Village wool, with a proper hood.'],
  ['flatcap', 'hat', 'mossbarrow', 'Market cap', 350, 'Tweed. You wear it slightly to the left.'],
  ['waistcoat', 'tunic', 'mossbarrow', 'Market waistcoat', 450, 'Brass buttons and a watch chain, with no watch on it.'],
  ['patchwork', 'cloak', 'mossbarrow', 'Patchwork cloak', 550, 'It’s been mended in every colour the market had.'],
  ['souwester', 'hat', 'saltmere', 'Sou’wester', 550, 'Yellow, so that the boats can find you in fog.'],
  ['gansey', 'tunic', 'saltmere', 'Fisher’s gansey', 700, 'Navy wool, knitted so tight it stands up by itself.'],
  ['oilskin', 'cloak', 'saltmere', 'Oilskin cloak', 850, 'Waxed canvas. Give it a shake and it’s dry.'],
  ['furhood', 'hat', 'ironpeak', 'Fur-lined hood', 800, 'Rabbit fur, with flaps that tie under the chin.'],
  ['jerkin', 'tunic', 'ironpeak', 'Miner’s jerkin', 1000, 'It has nine pockets. There’s a candle end in one of them.'],
  ['bearskin', 'cloak', 'ironpeak', 'Bearskin cloak', 1200, 'Very warm and very heavy. It’s best on somebody tall.'],
  ['reedcone', 'hat', 'gloomfen', 'Reed hat', 1100, 'Woven reed. The rain runs off the back.'],
  ['marsh', 'tunic', 'gloomfen', 'Marsh tunic', 1400, 'Dyed with moss. Anything you wear here goes that colour in the end.'],
  ['reedcloak', 'cloak', 'gloomfen', 'Reed cloak', 1650, 'Bundled reeds, like a roof. You can hear yourself coming.'],
  ['emberscarf', 'hat', 'emberfall', 'Ember headscarf', 1500, 'Red cotton, tied at the back to keep sparks out of your hair.'],
  ['apron', 'tunic', 'emberfall', 'Smith’s apron', 1900, 'Thick leather, scorched all down the front.'],
  ['ashcloth', 'cloak', 'emberfall', 'Ashcloth cloak', 2250, 'Grey on the outside. The lining glows a bit.'],
  ['pilgrim', 'hat', 'skyreach', 'Pilgrim’s hat', 2000, 'Wide felt, with a scallop shell sewn on. It means you walked here.'],
  ['monk', 'tunic', 'skyreach', 'Monk’s robe', 2500, 'Saffron cotton, and yards of it. Hold it up on the stairs.'],
  ['mountain', 'cloak', 'skyreach', 'Mountain cloak', 3000, 'White wool, lined. People will lose you in the snow.'],
  ['courthat', 'hat', 'hollow', 'Old court hat', 2700, 'Black velvet with a long plume. The plume’s been bent.'],
  ['doublet', 'tunic', 'hollow', 'Courtier’s doublet', 3400, 'Slashed sleeves with gold underneath. Some of the slashes are moth.'],
  ['royal', 'cloak', 'hollow', 'Faded royal cloak', 4000, 'Ermine and red velvet, three hundred years old. Shake it outside.']];
/* the tunics' sleeve colours (the work rig and the fight stage draw the arms): the drawing's own cloth */
const SLEEVE = { smock: '#c8b48a', waistcoat: '#e4dcc4', gansey: '#2e3e6a', jerkin: '#76767c', marsh: '#4a5a34', apron: '#4a4a50', monk: '#c8762a', doublet: '#3e5a6e' };
D.WARDROBE = PIECES.map(([id, kind, town, name, price, line]) => ({ id, kind, town, name, price, line, sleeve: SLEEVE[id] || null }));
D.WARDROBE_PIECE = Object.fromEntries(D.WARDROBE.map(p => [p.id, p]));
D.WARDROBE_KINDS = [['hat', 'Hats', 'Bareheaded'], ['tunic', 'Tunics', 'Your own tunic'], ['cloak', 'Cloaks', 'No cloak']];
/* each tailor's one dry remark */
D.TAILOR_SAYS = {
  willowbrook: 'Arms up. Other way. Lovely.', mossbarrow: 'I made that one for a wedding, and he never came to fetch it.',
  saltmere: 'If it isn’t waterproof I’m not selling it to you.', ironpeak: 'You want it thick. Everybody says they don’t, and then they come back.',
  gloomfen: 'It’ll be damp by the time you’re home. Wear it damp, it stretches.', emberfall: 'The singed ones are cheaper. That’s most of them.',
  skyreach: 'The monks don’t haggle, so I’ve got out of the habit.', hollow: 'This was the King’s tailor’s shop. I found the good thread behind the stove.' };

/* ---------- the save ---------- */
const KINDS = D.WARDROBE_KINDS.map(k => k[0]);
const ofKind = (id, kind) => typeof id === 'string' && !!D.WARDROBE_PIECE[id] && D.WARDROBE_PIECE[id].kind === kind;
const clean = st => { const w = st.wardrobe && typeof st.wardrobe === 'object' && !Array.isArray(st.wardrobe) ? st.wardrobe : {};
  const owned = Array.isArray(w.owned) ? [...new Set(w.owned.filter(id => typeof id === 'string' && D.WARDROBE_PIECE[id]))] : [];
  const L = st.look && typeof st.look === 'object' ? st.look : null;
  if (L) { const was = L.wear && typeof L.wear === 'object' && !Array.isArray(L.wear) ? L.wear : {}, wear = {};
    /* an unknown piece is dropped quietly; a piece already worn counts as owned (never take a look away) */
    for (const k of KINDS) { wear[k] = ofKind(was[k], k) ? was[k] : null; if (wear[k] && !owned.includes(wear[k])) owned.push(wear[k]); }
    if (KINDS.some(k => wear[k])) L.wear = wear; else delete L.wear; }
  st.wardrobe = { owned };
  if (st.settings && typeof st.settings === 'object' && st.settings.clothesOver !== undefined) st.settings.clothesOver = st.settings.clothesOver === true; };
(Q.saveChecks = Q.saveChecks || []).push(clean);
const WD = () => { const s = S(); if (!s.wardrobe || !Array.isArray(s.wardrobe.owned)) clean(s); return s.wardrobe; };

/* ---------- owning, buying and wearing ---------- */
const off = () => Q.forecasting || (Q.sim && Q.sim.on);
const reached = town => !town || !!(S().towns && S().towns[town]);
Q.wardrobeOwns = id => !!D.WARDROBE_PIECE[id] && WD().owned.includes(id);
Q.wardrobeWearing = () => { const w = (S().look && S().look.wear) || {}; return Object.fromEntries(KINDS.map(k => [k, ofKind(w[k], k) ? w[k] : null])); };
Q.wardrobeWhy = id => { if (off()) return 'Not in a forecast.'; const p = D.WARDROBE_PIECE[id]; if (!p) return 'No such piece.';
  if (Q.wardrobeOwns(id)) return ''; if (p.made || !reached(p.town)) return 'No such piece.'; if (p.town !== S().town) return `Sold in ${D.TOWN[p.town].name}.`;
  if (S().coins < p.price) return `You need ${fmt(p.price - S().coins)} more coins.`; return ''; };
/* wear a piece (buying it first if it is not owned: spent and saved together or not at all), or take a kind off (id null) */
Q.wardrobeWear = (kind, id) => { if (!KINDS.includes(kind)) return false; if (off()) return false;
  if (id != null && !ofKind(id, kind)) { if (Q.toast) Q.toast('No such piece.', true); return false; }
  const why = id ? Q.wardrobeWhy(id) : ''; if (why) { if (Q.toast) Q.toast(why, true); return false; }
  const before = JSON.parse(JSON.stringify(S())), cost = id && !Q.wardrobeOwns(id) ? D.WARDROBE_PIECE[id].price : 0;
  if (cost) { WD().owned.push(id); S().coins -= cost; }
  const wear = Object.assign(Q.wardrobeWearing(), { [kind]: id || null }); S().look = Object.assign({}, S().look, { wear }); if (!KINDS.some(k => wear[k])) delete S().look.wear;
  if (Q.save && Q.save() === false) { Q.S = before; if (Q.xpAliases) Q.xpAliases(Q.S); if (Q.fxDirty) Q.fxDirty(); if (Q.toast) Q.toast('That could not be saved, so nothing changed.', true); return false; }
  if (Q.sfx) Q.sfx(cost ? 'buy' : 'page'); if (Q.emit) Q.emit('shop'); return true; };
Q.wardrobeOver = on => { if (off()) return false; S().settings.clothesOver = !!on; if (Q.save) Q.save(); return true; };

/* ---------- the Tailor tab ---------- */
const tab = () => UI.tab || (UI.tab = {});
const kindNow = () => (KINDS.includes(tab().tailorKind) ? tab().tailorKind : (tab().tailorKind = 'hat'));
/* the piece picked to try on (an id, or 'none' for bareheaded and so on), else what is worn */
const pickNow = kind => { const t = tab(), p = t.tailorPick, w = Q.wardrobeWearing()[kind];
  if (p === 'none' || (ofKind(p, kind) && reached(D.WARDROBE_PIECE[p].town))) return p; return w || 'none'; };
/* the hero in the mirror: wearing what they wear, with the picked piece tried on */
const lookOf = (kind, pick) => { const L = Object.assign({}, S().look), wear = Object.assign(Q.wardrobeWearing(), { [kind]: pick === 'none' ? null : pick }); L.wear = wear; return L; };
const townWord = town => `${D.TOWN[town].name}’s tailor`;
const kindName = kind => D.WARDROBE_KINDS.find(k => k[0] === kind);
/* the pieces you can see: owned or sold in a town you have reached (a town not reached yet keeps its stock to itself);
   owned and this town's first, then the rest in map order */
const shown = kind => { const xs = [...(D.WARDROBE_MADE || []).filter(p => p.kind === kind && Q.wardrobeOwns(p.id)) /* a pattern of your own (js/commissions.js), never sold */, ...D.WARDROBE.filter(p => p.kind === kind && (Q.wardrobeOwns(p.id) || reached(p.town)))];
  const near = p => Q.wardrobeOwns(p.id) || p.town === S().town; return [...xs.filter(near), ...xs.filter(p => !near(p))]; };
const card = (kind, p, sel, worn) => { const id = p ? p.id : 'none', owns = !p || Q.wardrobeOwns(p.id), here = !!p && p.town === S().town;
  const L = Object.assign({}, S().look, { wear: { [kind]: p ? p.id : null } }), name = p ? p.name : kindName(kind)[2];
  const state = worn ? '<span class="ok">Wearing</span>' : owns ? (p ? 'Owned' : 'Free') : here ? UI.money(p.price) : esc(townWord(p.town));
  return `<button type="button" class="illustrated-card tailor-piece ${owns || here ? '' : 'locked'} ${sel ? 'selected' : ''}" data-do="tailorpick" data-a="${id}" aria-pressed="${sel}" data-tip="text:${esc(p ? p.name + (owns || here ? '' : ', ' + townWord(p.town)) : name)}">`
    + `<span class="choice-art"><img class="pxa" src="${Q.heroPieceUrl(L, kind)}" width="64" height="64" alt="" draggable="false"></span><b>${esc(name)}</b><span class="choice-state">${state}</span></button>`; };
UI.tailorPage = () => {
  const town = S().town, kind = kindNow(), pick = pickNow(kind), p = pick === 'none' ? null : D.WARDROBE_PIECE[pick], worn = Q.wardrobeWearing()[kind];
  const change = (p ? p.id : null) !== worn, why = change && p ? Q.wardrobeWhy(p.id) : '', cost = p && !Q.wardrobeOwns(p.id) ? p.price : 0, look = lookOf(kind, pick);
  const label = !change ? 'Wearing' : !p ? 'Take off' : /^Sold in/.test(why) ? why.replace(/\.$/, '') : cost ? 'Buy and wear' : 'Wear';
  const action = `<button type="button" class="btn ${change && !why ? 'primary' : ''}" data-do="${cost ? 'tailorbuy' : 'tailorwear'}" ${!change || why ? 'disabled' : ''}>${esc(label)}${cost && !/^Sold in/.test(why) ? ' for ' + UI.money(cost) : ''}</button>`;
  const over = !!S().settings.clothesOver, eq = S().equip || {}, hid = p && !over && ((kind === 'hat' && eq.head) || (kind === 'tunic' && eq.body));
  const fig = view => `<span class="barber-fig barber-${view}"><img class="pxa" src="${Q.heroWardrobeUrl(look, view)}" width="144" height="192" alt="" draggable="false"></span>`;
  const kinds = D.WARDROBE_KINDS.map(([k, label]) => `<button type="button" class="btn ${k === kind ? 'on' : ''}" role="tab" aria-selected="${k === kind}" data-do="tailorkind" data-a="${k}">${esc(label)}</button>`).join('');
  return `${UI.shopHeader ? UI.shopHeader() : ''}<div class="visual-shop barber-shop tailor-shop"><section class="panel shop-stock barber-stock tailor-stock" aria-label="Clothes">
      <p class="barber-says">“${esc(D.TAILOR_SAYS[town] || 'Arms up.')}”</p>
      <div class="tailor-row"><div class="btnrow tailor-kinds" role="tablist" aria-label="Kind">${kinds}</div>
        <button type="button" class="tog ${over ? 'on' : ''}" data-do="tailorover" aria-pressed="${over}"><span class="sw"></span><span><b>Show clothes over armour</b></span></button></div>
      <div class="illustrated-choices barber-cuts tailor-pieces">${[null, ...shown(kind)].map(x => card(kind, x, (x ? x.id : 'none') === pick, (x ? x.id : null) === worn)).join('')}</div></section>
    <section class="panel shop-task barber-task tailor-task"><h2>${esc(p ? p.name : kindName(kind)[2])}</h2>
      <div class="barber-mirror" role="img" aria-label="Your hero, front and side, as the tailor would leave them">${fig('front')}${fig('side')}</div>
      <p class="barber-line">${esc(p ? p.line : 'Nothing extra.')}</p>
      ${hid ? `<p class="sm dim tailor-hid">Your ${kind === 'hat' ? 'helm' : 'armour'} covers it.</p>` : ''}
      ${why && !/^Sold in/.test(why) && why !== 'Not in a forecast.' ? `<p class="bad sm">${esc(why)}</p>` : ''}<div class="barber-action">${action}</div></section></div>`;
};
const shop0 = UI.V.shop;
UI.V.shop = () => (UI.shopTab === 'tailor' ? UI.tailorPage() : shop0());
const redraw = sel => { const l = document.querySelector('#view .tailor-pieces'), top = l ? l.scrollTop : 0; UI.render(false);
  const l2 = document.querySelector('#view .tailor-pieces'); if (l2) l2.scrollTop = top; const el = sel && document.querySelector(sel); if (el && el.focus) el.focus({ preventScroll: true }); };
const done = () => { tab().tailorPick = null; if (UI.renderHud) UI.renderHud(); redraw('#view .barber-action .btn'); };
const wearPick = () => { const kind = kindNow(), pick = pickNow(kind); if (Q.wardrobeWear(kind, pick === 'none' ? null : pick)) done(); };
Object.assign(UI.DO, {
  tailorkind: k => { if (!KINDS.includes(k)) return; tab().tailorKind = k; tab().tailorPick = null; if (Q.sfx) Q.sfx('page'); redraw(`#view .tailor-kinds [data-a="${k}"]`); },
  tailorpick: id => { if (id !== 'none' && !ofKind(id, kindNow())) return; tab().tailorPick = id; if (Q.sfx) Q.sfx('page'); redraw(`#view .tailor-piece[data-a="${id}"]`); },
  tailorbuy: wearPick, tailorwear: wearPick,
  tailorover: () => { if (Q.wardrobeOver(!S().settings.clothesOver)) { if (UI.renderHud) UI.renderHud(); redraw('#view [data-do="tailorover"]'); } }
});
/* opening the tab starts from what you wear */
const tab0 = UI.DO.shoptab; UI.DO.shoptab = a => { if (a === 'tailor' && UI.shopTab !== 'tailor') tab().tailorPick = null; return tab0(a); };
})();
