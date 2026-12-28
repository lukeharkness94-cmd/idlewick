/* Idlewick: made to order (Cooking, Smithing and Crafting 60, 75 and 90; programme step 10c, owner, 25 Dec 2026: "A named
   piece on show", "Pick one of three"). Somebody asks for a one-off piece for their town, the hero picks one of three
   finished designs and makes it, and it stands in that town's scene with their name on it. The first piece pays coins and
   some of a level. They keep the pattern: a dish to cook from then on, a piece for the shelf at home or something to wear,
   and none of it makes them stronger. The other two can be made whenever they like; which one is on show is changed for
   nothing. The words and costs are js/commission_data.js, the drawings js/hand_showpieces_1.js to _3.js and
   js/hand_dress_2.js, where each stands in its town js/commission_art.js. Saved in S.made ({ id: { d: [designs], up } });
   nothing in a forecast. tests/making-skills.cjs */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, ST = Q.standing, C = D.COMMISSION;
if (!C || !ST) return;
const lc = s => s.charAt(0).toLowerCase() + s.slice(1), townName = c => D.TOWN[c.town].name, inTown = c => townName(c).replace(/^The /, 'the '), design = id => { const c = D.COMMISSION_OF[id]; return c && c.designs.find(x => x.id === id); };
D.COMMISSION_XP = .15; /* the first piece teaches this much of the level it opens at */

/* ---------- the three kinds of pattern ---------- */
const recipeId = id => 'cook_' + id, SLEEVE = { captaincoat: '#2c3f66', scalecoat: '#638449', quiltcoat: '#a63c3d' }; /* the arms the work rig and the fight draw (js/hand_dress_2.js) */
for (const c of D.COMMISSIONS) for (const x of c.designs) {
  if (c.gift === 'food') { const k = D.COMMISSION_DISH[c.id];
    D.ITEMS[x.id] = { id: x.id, name: x.name, ic: 'food', col: '#d8a058', type: 'food', heal: k.heal, val: k.val, desc: x.line, ownDish: c.id };
    const r = D.RECIPES[recipeId(x.id)] = { id: recipeId(x.id), skill: 'cooking', tab: 'Your dishes', name: x.name, lvl: c.lvl, xp: k.xp, t: k.t, in: x.dish, out: { [x.id]: 1 }, ev: 'cook', cross: true, made: x.id };
    (D.RLIST.cooking = D.RLIST.cooking || []).push(r); }
  else if (c.gift === 'decor') { if (D.DECOR && !D.DECOR[x.id]) { const p = { id: x.id, name: x.name, line: x.line, price: 0, keep: 'made' }; D.DECOR_LIST.push(p); D.DECOR[x.id] = p; } }
  else if (D.WARDROBE_PIECE) D.WARDROBE_PIECE[x.id] = Object.assign({ id: x.id, kind: c.gift, town: c.town, name: x.name, price: 0, line: x.line, sleeve: SLEEVE[x.id] || null, made: c.id }, D.WARDROBE_PIECE[x.id]);
}
D.WARDROBE_MADE = D.COMMISSIONS.filter(c => ['hat', 'tunic', 'cloak'].includes(c.gift)).flatMap(c => c.designs.map(x => (D.WARDROBE_PIECE || {})[x.id])).filter(Boolean);

/* ---------- the save ---------- */
const give = (st, c, id) => { if (c.gift === 'decor') { const z = st.decor = st.decor && st.decor.owned ? st.decor : { owned: {}, rooms: {} }; z.owned[id] = true; }
  else if (c.gift !== 'food') { const w = st.wardrobe = st.wardrobe && Array.isArray(st.wardrobe.owned) ? st.wardrobe : { owned: [] }; if (!w.owned.includes(id)) w.owned.push(id); } };
(Q.saveChecks = Q.saveChecks || []).push(st => { const z = st.made; if (!z) return; if (typeof z !== 'object' || Array.isArray(z)) { delete st.made; return; } const out = {};
  for (const c of D.COMMISSIONS) { const m = z[c.id], d = m && Array.isArray(m.d) ? [...new Set(m.d)].filter(id => D.COMMISSION_OF[id] === c) : []; if (!d.length) continue; out[c.id] = { d, up: d.includes(m.up) ? m.up : d[0] }; for (const id of d) give(st, c, id); }
  if (Object.keys(out).length) st.made = out; else delete st.made; });
const got = id => { const s = S(); return (s && s.made && s.made[id]) || null; };
Q.madeHas = id => { const c = D.COMMISSION_OF[id], m = c && got(c.id); return !!m && m.d.includes(id); };
/* what's on show in a town: { commission: design } */
Q.madeShown = town => Object.fromEntries(D.COMMISSIONS.filter(c => c.town === town && got(c.id)).map(c => [c.id, got(c.id).up]));
{ const s0 = Q.recipeShown, u0 = Q.recipeUsable, g0 = Q.recipeGate; Q.recipeShown = r => (r && r.made ? Q.madeHas(r.made) : s0 ? s0(r) : true); Q.recipeUsable = r => (r && r.made && !Q.madeHas(r.made) ? false : u0 ? u0(r) : true);
  Q.recipeGate = r => (r && r.made && !Q.madeHas(r.made) ? 'Make this to order first' : g0 ? g0(r) : ''); }

/* ---------- making one ---------- */
Q.madeLock = c => (!Q.skillUnlocked(c.skill) || Q.lvl(c.skill) < c.lvl ? `Level ${c.lvl}` : !Q.townUnlocked(c.town) ? `Reach ${inTown(c)}` : '');
Q.madeCost = id => { const c = D.COMMISSION_OF[id], out = {}; if (!c) return out; for (const part of [c.cost, design(id).own]) for (const [k, n] of Object.entries(part)) out[k] = (out[k] || 0) + n; return out; };
Q.madeWhy = id => { const c = D.COMMISSION_OF[id]; if (!c) return 'No such piece'; const lock = Q.madeLock(c); if (lock) return lock; if (Q.madeHas(id)) return 'Already made'; const m = Object.entries(Q.madeCost(id)).find(([k, n]) => Q.have(k) < n); return m ? `Needs ${Q.fmt(m[1] - Q.have(m[0]))} more ${D.ITEMS[m[0]].name.toLowerCase()}` : ''; };
Q.madeXp = c => Math.round((D.XPF[c.lvl + 1] - D.XPF[c.lvl]) * D.COMMISSION_XP);
Q.makePiece = id => { if (Q.madeWhy(id) || ST.quiet()) return false; const c = D.COMMISSION_OF[id], first = !got(c.id);
  return ST.atomic(() => { for (const [k, n] of Object.entries(Q.madeCost(id))) if (!Q.take(k, n)) return false;
    const s = S(), z = s.made = s.made || {}, m = z[c.id] = z[c.id] || { d: [], up: id }; m.d.push(id); m.up = id; give(s, c, id);
    if (first) { Q.addCoins(c.coins); Q.addXp(c.skill, Q.madeXp(c), { raw: true }); } return { first }; }); };
Q.showPiece = id => { const c = D.COMMISSION_OF[id]; if (!c || !Q.madeHas(id) || ST.quiet() || got(c.id).up === id) return false; return !!ST.atomic(() => { got(c.id).up = id; return true; }); };

/* ---------- the page: a category at the foot of the skill's first column ---------- */
if (!UI.V || typeof document === 'undefined' || !ST.cat) return;
const esc = Q.esc, ico = n => (Q.ico ? Q.ico(n) : ''), A = Q.pixelArt, folk = c => (D.FOLK || []).find(f => f.id === c.who) || { n: '' };
const art = id => { const g = A && A.HANDMADE && A.HANDMADE.made.item[id], p = g && g.G && ST.pic('card:made:' + id, g.G, 1); return p ? ST.img(p.url, 64, 64) : ''; };
const mine = sk => D.COMMISSIONS.filter(c => c.skill === sk), pickC = sk => { const l = mine(sk), t = UI.tab['made:' + sk]; return l.find(c => c.id === t) || l.find(c => !Q.madeLock(c) && !got(c.id)) || l.filter(c => !Q.madeLock(c)).pop() || l[0]; };
const pickD = c => { const t = UI.tab['madeas:' + c.id]; return c.designs.find(x => x.id === t) || c.designs.find(x => got(c.id) && got(c.id).up === x.id) || c.designs[0]; };
/* the town at 4x around the place it stands, with the picked one in it (js/commission_art.js) */
const SW = 1280, SH = 1440 / 2;
UI.madeScene = (c, id, tag) => { const M = A.MADE; if (!M || !Q.sceneUrl) return ''; const at = M.at[c.id], im = M.url(c.id, id); if (!at || !im) return ''; const bg = M.without(c.id, () => Q.sceneUrl(c.town)); if (!bg) return '';
  return `<div class="made-scene" role="img" aria-label="${esc(at.where)}"><div class="made-land" style="--mx:${at.cx * 4}px;--my:${at.cy * 4}px"><img class="px" src="${bg}" width="${SW * 2}" height="${SH * 2}" alt="" draggable="false"><img class="px made-piece" src="${im.url}" width="${im.w * 2}" height="${im.h * 2}" style="left:${im.x * 4}px;top:${im.y * 4}px" alt="" draggable="false"></div>${tag ? `<span class="made-tag">${esc(tag)}</span>` : ''}</div>`; };
const KEEP = { food: c => `It goes on show in ${inTown(c)} with your name on it. You keep the recipe, so you can cook one to eat.`, decor: c => `It goes up in ${inTown(c)} with your name on it, and you make a second one to keep at home.`, wear: c => `It goes on show in ${inTown(c)} with your name on it, and you make a second one for yourself.` };
const keepLine = c => (KEEP[c.gift] || KEEP.wear)(c);
/* what your own copy is for, once you have it */
const own = id => { const c = D.COMMISSION_OF[id]; if (c.gift === 'food') return `<button class="btn" data-do="madeuse" data-a="${id}">Cook one for yourself</button>`; if (c.gift === 'decor') return Q.decorWhere && Q.decorWhere(id) ? '' : `<button class="btn" data-do="madeuse" data-a="${id}">Find yours a place</button>`; return Q.wardrobeWearing && Q.wardrobeWearing()[c.gift] === id ? '' : `<button class="btn" data-do="madeuse" data-a="${id}">Wear yours</button>`; };
const list = (sk, cur) => `<section class="panel made-list"><div class="phead"><h2>Made to order</h2></div><div class="stand-cards">${mine(sk).map(c => { const lock = Q.madeLock(c), m = got(c.id), state = lock ? (/^Level/.test(lock) && UI.toGo ? UI.toGo(lock, sk) : lock) : m ? `${townName(c)}. You made the ${lc(design(m.up).name)}.` : `${townName(c)}. Not made yet.`;
  return `<button type="button" class="illustrated-card stand-card ${c === cur ? 'on' : ''} ${lock ? 'locked' : ''}" data-do="madepick" data-a="${c.id}" aria-pressed="${c === cur}"><span class="stand-art">${Q.folkPortrait ? Q.folkPortrait(folk(c).n, 64) : ''}</span><span class="stand-words"><b>${esc(c.name)}</b><small>${lock ? ico('lock') : ''}${esc(state)}</small></span></button>`; }).join('')}</div></section>`;
const main = c => { const lock = Q.madeLock(c), m = got(c.id), x = pickD(c), has = Q.madeHas(x.id), up = m && m.up === x.id, met = !Q.folkMet || Q.folkMet().some(f => f.id === c.who), hello = !met && D.FOLK_HELLO && D.FOLK_HELLO[c.who] ? D.FOLK_HELLO[c.who] + ' ' : '';
  if (lock) return `<section class="panel made-main"><div class="phead"><h2>${esc(c.title)}</h2></div><div class="made-talk">${Q.folkPortrait ? Q.folkPortrait(folk(c).n, 64) : ''}<p>${esc(/^Reach/.test(lock) ? `${folk(c).n} would like something made. ${lock} first.` : `${folk(c).n} would like something made. It needs ${D.SK[c.skill].name} ${c.lvl}, and you’re at ${Q.lvl(c.skill)}.`)}</p></div></section>`;
  /* on a short window the cards are a picture and a name, and the picked one's line is said here instead */
  const line = `<span class="made-line">${esc(x.line)} </span>`;
  const why = Q.madeWhy(x.id), go = has ? (up ? '' : `<button class="btn primary" data-do="madeshow" data-a="${x.id}">Put the ${esc(lc(x.name))} on show</button>`) : `<button class="btn ${why ? '' : 'primary'}" data-do="mademake" data-a="${x.id}" ${why ? `aria-disabled="true" data-tip="text:${esc(why)}"` : ''}>${esc(UI.actWords ? UI.actWords('Make', x.name) : 'Make ' + lc(x.name))}</button>`;
  return `<section class="panel made-main"><div class="phead"><h2>${esc(c.title)}</h2></div>${UI.madeScene(c, x.id, up ? `Made by ${S().name || 'you'}` : 'How this would look')}<div class="made-talk">${Q.folkPortrait ? Q.folkPortrait(folk(c).n, 64) : ''}<p>“${esc(m ? c.thanks : hello + c.ask)}”</p></div>
    <div class="made-designs" role="group" aria-label="Designs">${c.designs.map(y => `<button type="button" class="illustrated-card stand-card ${y === x ? 'on' : ''}" data-do="madelook" data-a="${y.id}" aria-pressed="${y === x}"><span class="stand-art">${art(y.id)}</span><span class="stand-words"><b>${esc(y.name)}</b><small>${esc(y.line)}</small></span>${Q.madeHas(y.id) ? '<span class="made-got">✓ Made</span>' : ''}</button>`).join('')}</div>
    <div class="made-foot">${has ? `<p>${line}${up ? `The ${esc(lc(x.name))} is on show in ${esc(inTown(c))}.` : `You’ve made the ${esc(lc(x.name))} too. You can change which piece is on show whenever you like.`}</p>` : `<p>${line}${esc(m ? `You can make the ${lc(x.name)} as well, and keep one yourself. Which piece is on show is up to you.` : keepLine(c))}</p><div class="made-needs">${Object.entries(Q.madeCost(x.id)).map(([k, n]) => UI.needTile(k, n, { live: true })).join('')}</div>`}<div class="btnrow">${has ? own(x.id) : ''}${go}</div></div></section>`; };
const page = sk => { const c = pickC(sk); return list(sk, c) + main(c); };
for (const sk of ['cooking', 'smithing', 'crafting']) ST.cat({ skill: sk, id: 'made', top: true, label: 'Made to order', icon: () => ico('scroll'), lock: () => (Q.lvl(sk) >= mine(sk)[0].lvl ? '' : `Opens at ${D.SK[sk].name} ${mine(sk)[0].lvl}`), ready: () => mine(sk).filter(c => !got(c.id) && c.designs.some(x => !Q.madeWhy(x.id))).length, page: () => page(sk) });
UI.openMade = id => { const c = C[id]; if (!c) return; UI.tab['made:' + c.skill] = id; ST.catOpen(c.skill, 'made'); Q.go(D.SK[c.skill].page || c.skill); };

const LAND = { cooking: 'sizzle', smithing: 'anvil', crafting: 'stitch' };
const thank = (c, id) => { const x = design(id), use = c.gift === 'food' ? 'Cook one for yourself' : c.gift === 'decor' ? 'Find yours a place' : 'Wear yours';
  Q.modal({ title: x.name, wide: true, body: `<div class="made-done">${UI.madeScene(c, id, `Made by ${S().name || 'you'}`)}<div class="made-talk">${Q.folkPortrait ? Q.folkPortrait(folk(c).n, 64) : ''}<p>“${esc(c.thanks)}”</p></div><p class="made-pay">${UI.money(c.coins)}<span>${Q.fmt(Q.madeXp(c))} ${esc(D.SK[c.skill].name)} XP</span></p></div>`,
    actions: [{ label: use, role: 'plain', fn: () => { Q.closeModal(); UI.DO.madeuse(id); } }, { label: 'Close', primary: true, role: 'plain', fn: () => Q.closeModal() }] }); };
Object.assign(UI.DO, {
  madepick: id => { const c = C[id]; if (!c) return; UI.tab['made:' + c.skill] = id; Q.sfx && Q.sfx('tab'); UI.render(false); },
  madelook: id => { const c = D.COMMISSION_OF[id]; if (!c) return; UI.tab['madeas:' + c.id] = id; Q.sfx && Q.sfx('tab'); UI.render(false); },
  mademake: id => { const c = D.COMMISSION_OF[id], why = c && Q.madeWhy(id); if (!c) return; if (why) { Q.toast && Q.toast(why + '.', true); return; } const r = Q.makePiece(id); if (!r) return; UI.tab['made:' + c.skill] = c.id; UI.tab['madeas:' + c.id] = id; Q.sfx && Q.sfx(LAND[c.skill]);
    Q.townCheer = { town: c.town, id: 'made:' + c.id, at: performance.now() }; UI.renderHud && UI.renderHud(); UI.render(false);
    if (r.first) { Q.sfx && Q.sfx('quest'); ST.note({ key: 'made:' + c.id, title: `${design(id).name}, on show in ${inTown(c)}`, text: `${folk(c).n} has put it up with your name on it.` }); thank(c, id); }
    else Q.toast && Q.toast(c.gift === 'food' ? `You can cook ${lc(design(id).name)} now. It’s under Your dishes.` : `The ${lc(design(id).name)} is on show, and you’ve kept one yourself.`); },
  madeshow: id => { if (Q.showPiece(id)) { Q.sfx && Q.sfx('page'); UI.render(false); } },
  madeuse: id => { const c = D.COMMISSION_OF[id]; if (!c || !Q.madeHas(id)) return; if (c.gift === 'food') return UI.focusTask('cooking', recipeId(id), 'Your dishes', 'cooking'); if (c.gift === 'decor') return UI.DO.supperkeep && UI.DO.supperkeep(); if (Q.wardrobeWear(c.gift, id)) { UI.renderHud && UI.renderHud(); UI.render(false); } }
});

/* a piece on show answers the pointer in its town's picture, as the house does: what it is, who made it, and a click back to it */
const panel0 = UI.projectsPanel;
if (panel0) UI.projectsPanel = (...a) => { const html = panel0(...a), town = S().town, M = A.MADE, at = html.indexOf('<div class="village-scene">'); if (at < 0 || !M) return html;
  const W = A.SCENE_W || 640, Hh = A.SCENE_H || 360, up = Q.madeShown(town), pc = (x, n) => (x / n * 100).toFixed(3) + '%';
  const spots = Object.entries(up).map(([c, id]) => { const b = M.at[c], label = `${design(id).name}, made by ${S().name || 'you'}`; return b ? `<button class="site-spot made-spot" style="left:${pc(b.x, W)};top:${pc(b.y, Hh)};width:${pc(b.w, W)};height:${pc(b.h, Hh)}" data-do="madeopen" data-a="${c}" aria-label="${esc(label)}" data-tip="text:${esc(label)}"></button>` : ''; }).join('');
  let end = at + '<div class="village-scene">'.length; const im = html.indexOf('<img', end); if (im >= 0 && im < html.indexOf('</div>', end)) end = html.indexOf('>', im) + 1;
  return html.slice(0, end) + spots + html.slice(end); };
UI.DO.madeopen = id => { if (D.COMMISSION[id]) { if (Q.sfx) Q.sfx('page'); UI.openMade(id); } };
})();
