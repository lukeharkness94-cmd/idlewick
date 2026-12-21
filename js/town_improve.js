/* Idlewick: town improvements (owner, 21 Dec 2026, polish sweep decision 23: "Town improvements", "About 10-20M in all",
   "Small bonuses + visible", "5 kinds, each town's style", "Dress what's there", "Town projects page"). Once every
   building in a town is restored, the town takes five improvements, each bought once with coins and building materials
   matched to the town's tier (as its house is): new paving on its streets, more lamps along them, a fountain or well,
   flower boxes or banners on its homes and a roof over its market. Each gives +1% XP to every skill while you stand in
   that town (+5% with all five), paused like the town's own reward while any of its buildings is damaged. They dress
   what is already there in the town scene (js/town_imp_art.js paints them; js/pixel_runtime.js keys the scene on
   extras.imp), so nothing in a town's plan moves.
   Saved in S.townImp = { townId: [kind, ...] }; unknown towns and kinds are dropped on load. A build spends and saves
   together or not at all, a big one holds to confirm (js/ui_feel.js), and nothing here runs in a forecast or a
   simulation. Bought on the Town projects page, in a row under the scene once the town is restored. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S;
const esc = Q.esc || (s => String(s)), fmt = Q.fmt || (n => String(n));
const KINDS = ['paving', 'lamps', 'well', 'flowers', 'hall'];
D.TOWN_IMPROVE = {
  kinds: KINDS,
  /* coins at Willowbrook (180,000 for all five), times the town's step: about 10.3M across the eight towns */
  coins: [10000, 20000, 30000, 50000, 70000],
  step: { willowbrook: 1, mossbarrow: 2, saltmere: 3, ironpeak: 5, gloomfen: 7, emberfall: 9, skyreach: 12, hollow: 18 },
  /* the town house's materials (js/houses.js D.HOUSES), times this for each kind */
  mats: [.5, .5, .75, 1, 1.5],
  xp: .01,
  /* flower boxes, or banners where flowers would not last */
  dress: { willowbrook: 'flowers', mossbarrow: 'flowers', saltmere: 'flowers', gloomfen: 'flowers', ironpeak: 'banners', emberfall: 'banners', skyreach: 'banners', hollow: 'banners' },
  names: {
    willowbrook: ['Cobbled lanes', 'Lane lanterns', 'Village fountain', 'Window boxes', 'Covered market'],
    mossbarrow: ['Flagged square', 'Square lanterns', 'Market fountain', 'Hanging baskets', 'Market roof'],
    saltmere: ['Quay setts', 'Harbour lamps', 'Fish fountain', 'Geranium boxes', 'Fish market roof'],
    ironpeak: ['Ledge flagstones', 'Forge lanterns', 'Hot spring basin', 'Guild banners', 'Ore hall'],
    gloomfen: ['New boardwalk planks', 'Marsh lanterns', 'Clean well', 'Moss baskets', 'Ferry shelter'],
    emberfall: ['Basalt paving', 'Brazier lamps', 'Cooling fountain', 'War banners', 'Armourers\u2019 hall'],
    skyreach: ['Slate paths', 'Paper lanterns', 'Spring basin', 'Pennants', 'Tea pavilion'],
    hollow: ['Relaid flagstones', 'Candle posts', 'Courtyard fountain', 'Royal banners', 'Market under the arches']
  },
  lines: {
    paving: 'Fresh stone on the streets. The mud has to find somewhere else to be.',
    lamps: 'More lamps along the streets, so nobody walks into anything after dark.',
    well: 'Clean water in town, and somewhere to sit beside it.',
    flowers: 'Something growing under every window. The neighbours start competing.',
    banners: 'A banner on every house. The neighbours start competing.',
    hall: 'A roof over the market, so trade goes on in the rain.'
  },
  /* where the fountain or well and the market's roof stand in each town's scene: [centre x, base] and [left x, base,
     width, goods], on ground the plan leaves empty or over the stalls already there (goods: a trestle and crates go under
     a roof with nothing beneath it) */
  at: {
    willowbrook: { well: [285, 330], hall: [494, 300, 44, 1] },
    mossbarrow: { well: [490, 228], hall: [148, 238, 44] },
    saltmere: { well: [530, 298], hall: [180, 292, 78] },
    ironpeak: { well: [330, 312], hall: [384, 318, 44, 1] },
    gloomfen: { well: [560, 338], hall: [226, 342, 44, 1] },
    emberfall: { well: [230, 128], hall: [270, 282, 46] },
    skyreach: { well: [176, 186], hall: [214, 318, 40, 1] },
    hollow: { well: [380, 258], hall: [196, 352, 46, 1] }
  }
};
const T = D.TOWN_IMPROVE;
const off = () => Q.forecasting || (Q.sim && Q.sim.on);

/* ---------- the save ---------- */
const clean = st => { const z = st.townImp, out = {};
  if (z && typeof z === 'object' && !Array.isArray(z)) for (const [t, list] of Object.entries(z)) {
    if (!T.step[t] || !Array.isArray(list)) continue; const k = KINDS.filter(x => list.includes(x)); if (k.length) out[t] = k; }
  st.townImp = out; };
(Q.saveChecks = Q.saveChecks || []).push(clean);
const Z = () => { const s = S(); if (!s.townImp || typeof s.townImp !== 'object' || Array.isArray(s.townImp)) s.townImp = {}; return s.townImp; };

/* ---------- the rules ---------- */
Q.townImps = town => (S() && Array.isArray(Z()[town]) ? KINDS.filter(k => Z()[town].includes(k)) : []);
Q.townImpHas = (town, kind) => Q.townImps(town).includes(kind);
Q.townImpName = (town, kind) => ((T.names[town] || T.names.willowbrook)[KINDS.indexOf(kind)]) || kind;
Q.townImpLine = (town, kind) => T.lines[kind === 'flowers' ? T.dress[town] || 'flowers' : kind] || '';
Q.townImpCost = (town, kind) => { const i = KINDS.indexOf(kind), m = T.step[town]; if (i < 0 || !m) return null;
  const out = { coins: T.coins[i] * m }, h = (D.HOUSES || {})[town];
  for (const [k, n] of Object.entries((h && h.cost) || {})) if (k !== 'coins' && n > 0) out[k] = Math.ceil(n * T.mats[i]);
  return out; };
Q.townImpOpen = town => !!(Q.townRestored && Q.townRestored(town));
Q.townImpWhy = (town, kind) => { if (off()) return 'Not in a forecast.'; if (!T.step[town] || !KINDS.includes(kind)) return 'There is nothing to build there.';
  if (Q.townImpHas(town, kind)) return 'Built already.';
  if (!Q.townImpOpen(town)) return `Restore every building in ${D.TOWN[town].name} first.`;
  const cost = Q.townImpCost(town, kind); return Q.buildReason ? Q.buildReason(cost) : (S().coins < cost.coins ? `You need ${fmt(cost.coins - S().coins)} more coins.` : ''); };
/* the XP while you are in the town: +1% a finished improvement, paused while a building there is damaged */
Q.townImpXp = (town = S() && S().town) => { if (!S() || !town || !Q.townImps(town).length) return 0; if (Q.townRewardActive && !Q.townRewardActive(town)) return 0; return Q.townImps(town).length * T.xp; };
{ const xp0 = Q.extraXp; Q.extraXp = sk => (xp0 ? xp0(sk) : 1) + Q.townImpXp(); }

const commit = (before, msg) => { if (Q.save && Q.save() === false) { Q.S = before; if (Q.xpAliases) Q.xpAliases(Q.S); if (Q.fxDirty) Q.fxDirty(); Q.invDirty = true; if (Q.toast) Q.toast(msg, true); return false; } return true; };
Q.townImpBuild = (town, kind) => { const why = Q.townImpWhy(town, kind); if (why) { if (!off() && Q.toast) Q.toast(why, true); return false; }
  const before = JSON.parse(JSON.stringify(S())), cost = Q.townImpCost(town, kind);
  for (const [k, c] of Object.entries(cost)) { if (!c) continue; if (k === 'coins') S().coins -= c; else Q.take(k, c); }
  const z = Z(); z[town] = KINDS.filter(k => k === kind || (z[town] || []).includes(k));
  if (!commit(before, 'The improvement could not be saved, so nothing was spent.')) return false;
  if (Q.sfx) Q.sfx('quest');
  if (Q.log) Q.log(`${Q.townImpName(town, kind)} in ${D.TOWN[town].name}: +${Math.round(Q.townImps(town).length * T.xp * 100)}% XP while you are there.`, 'good');
  Q.invDirty = true; if (Q.emit) Q.emit('townimp'); return true; };

/* ================= the row on the Town projects page and its card ================= */
const ico = n => (Q.ico ? Q.ico(n) : '');
const row = town => { const have = Q.townImps(town), cur = UI.tab.townImp;
  return `<div class="town-imps" role="group" aria-label="Town improvements"><small class="k">Improvements ${have.length} / ${KINDS.length}</small><div class="ti-row">${KINDS.map(k => {
    const done = have.includes(k), on = k === cur, name = Q.townImpName(town, k);
    return `<button class="ti-pick ${done ? 'done' : ''} ${on ? 'on' : ''}" data-do="townimppick" data-a="${k}" aria-pressed="${on}" aria-label="${esc(name)}${done ? ': built' : ''}">${done ? ico('check') : ''}<span>${esc(name)}</span></button>`; }).join('')}</div></div>`; };
const card = (town, kind) => { const done = Q.townImpHas(town, kind), cost = Q.townImpCost(town, kind), why = done ? '' : Q.townImpWhy(town, kind), name = Q.townImpName(town, kind);
  const now = Q.townImpXp(town), next = Math.round((Q.townImps(town).length + (done ? 0 : 1)) * T.xp * 100);
  const gain = done ? `Every skill earns ${Math.round(now * 100)}% more XP while you are in ${D.TOWN[town].name}.` : `Every skill would earn ${next}% more XP while you are in ${D.TOWN[town].name}.`;
  const body = done ? '' : `${UI.buildMats ? `<div class="build-needs">${UI.buildMats(cost)}</div>` : ''}
    <div class="btnrow project-actions">${why ? `<small class="hc-why">${esc(why)}</small>` : ''}<button class="btn" data-do="townimp" data-a="${town}|${kind}" ${why ? 'disabled' : ''}>Build for ${UI.money ? UI.money(cost.coins) : fmt(cost.coins)}</button></div>`;
  return `<section class="panel project-card town-imp-card ${done ? 'done' : ''}"><div class="phead"><div><small class="site-now ps-${done ? 'done' : 'needs'}">${esc(D.TOWN[town].name)} · ${done ? 'Built' : 'Improvement'}</small><h2>${esc(name)}</h2></div></div>
    <div class="project-detail"><p class="proj-story">${esc(Q.townImpLine(town, kind))}</p><p class="proj-benefit">${ico(done ? 'check' : 'star')}${esc(gain)}</p></div>${body}</section>`; };
const panel0 = UI.projectsPanel;
if (panel0) UI.projectsPanel = (...a) => { let html = panel0(...a); const town = S().town; if (!T.step[town] || !Q.townImpOpen(town)) return html;
  const leg = html.indexOf('<div class="site-legend"'); if (leg >= 0) { const end = html.indexOf('</div>', leg) + 6; html = html.slice(0, end) + row(town) + html.slice(end); }
  const kind = UI.tab.townImp; if (!KINDS.includes(kind)) return html;
  const at = html.lastIndexOf('<section class="panel project-card'), close = html.lastIndexOf('</section>'); if (at < 0 || close < at) return html;
  return html.slice(0, at) + card(town, kind) + html.slice(close + '</section>'.length); };
UI.DO = UI.DO || {};
UI.DO.townimppick = k => { if (!KINDS.includes(k)) return; UI.tab.townImp = k; if (Q.sfx) Q.sfx('page'); UI.render(false); };
UI.DO.townimp = a => { const [t, k] = String(a).split('|'); if (Q.townImpBuild(t, k)) { if (UI.renderHud) UI.renderHud(); UI.render(false); } };
/* picking a restoration site puts the improvement's card away */
const pick0 = UI.DO.projectpick; if (pick0) UI.DO.projectpick = (...a) => { UI.tab.townImp = null; return pick0(...a); };
})();
