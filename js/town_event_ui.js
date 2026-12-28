/* Idlewick: the towns' great events on the page (rules js/town_events.js). On Town projects what happened
   is a place to click in the scene, with its card; the first look at a town after its event plays the night through over
   the picture, the day before, the night and the morning, and a click finishes it. The ship is a row on Exploration
   (js/chart_page.js asks UI.shipSide and UI.shipMap for its parts). Under calm the town is simply how it is now. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, A = Q.pixelArt, E = D.TOWN_EVENTS, S = () => Q.S; if (!E || !Q.townEventOn || !UI || typeof document === 'undefined') return;
const esc = Q.esc, ico = n => (Q.ico ? Q.ico(n) : ''), ART = () => A && A.TOWN_EVENT_ART, low = s => s.charAt(0).toLowerCase() + s.slice(1), lc = id => Q.lowItem(D.ITEMS[id].name), many = (n, id) => `${n} ${Q.countName ? Q.countName(n, lc(id)) : lc(id)}`;
const calm = () => document.documentElement.classList.contains('calm') || !!(S() && S().settings.reduceFx) || matchMedia('(prefers-reduced-motion: reduce)').matches;
const automated = () => { try { return !!navigator.webdriver && localStorage.getItem('idlewick.event') !== '1'; } catch (e) { return !!navigator.webdriver; } };
const time = ms => { const m = Math.max(1, Math.ceil(ms / 60000)); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`; };

/* ---------- the card beside the scene ---------- */
let said = null; /* what the giant said over his last plate, until something else is looked at */
UI.B = UI.B || {}; UI.B.giantwake = el => { const l = Q.giantSleeps(), t = l ? `He’ll be hungry again in ${time(l)}.` : 'He’s awake.'; if (el.textContent !== t) el.textContent = t; if (!l && el.dataset.slept) { delete el.dataset.slept; if (UI.view === 'projects') UI.render(false); } };
const ORE = o => Object.entries(o).map(([id, n]) => many(n, id)).join(' and ');
/* the ones that are a job in a skill: the skill, the thing to pick there, its level, what the button says and what the thing is called */
const JOB = {
  willowbrook: ['fishing', 'withyeel', () => D.NODE['fish:withyeel'].lvl, 'Fish for withy eels', 'See the withy eel', 'Withy eels need'],
  ironpeak: ['farming', 'proc_mammoth_wool', () => D.RECIPES.proc_mammoth_wool.lvl, 'Comb a mammoth', 'See what the combing takes', 'Combing a mammoth needs'],
  gloomfen: ['woodcutting', 'mushroom', () => D.NODE['wood:mushroom'].lvl, 'Cut a house mushroom', 'See the house mushroom', 'House mushrooms need'],
  emberfall: ['mining', 'crystal', () => D.NODE['mine:crystal'].lvl, 'Mine the crystal', 'See the mountain crystal', 'Mountain crystal needs'],
  skyreach: ['sailing', 'whale', () => D.VOYAGE.whale.lvl, 'Ride the whale', 'See the whale’s trip', 'Riding the whale needs'],
  hollow: ['thieving', 'ghost', () => D.NODE['thieve:ghost'].lvl, 'Pick a ghost’s pocket', 'See the ghosts at the ball', 'A ghost’s pocket needs']
};
const job = town => { const [sk, , lvl, go, look, needs] = JOB[town], open = Q.skillUnlocked(sk) && Q.lvl(sk) >= lvl();
  return `<div class="btnrow project-actions">${open ? '' : `<small class="hc-why">${esc(needs)} ${esc(D.SK[sk].name)} ${lvl()}.</small>`}<button class="btn" data-do="eventjob" data-a="${town}">${esc(open ? go : look)}</button></div>`; };
const inside = {
  saltmere: () => { const a = Q.shipAt(), lvl = E.ship.lvl, open = Q.skillUnlocked('exploration') && Q.lvl('exploration') >= lvl;
    return `<div class="project-detail"><p class="proj-benefit">${ico('sailing')}${esc(a.done ? 'You’ve searched all five decks, and the hold fills up again with every tide.' : `You’re on ${low(a.deck.name)}: ${a.n} of ${a.deck.need} searches.`)}</p></div><div class="btnrow project-actions">${open ? '' : `<small class="hc-why">Searching the ship needs Exploration ${lvl}.</small>`}<button class="btn" data-do="eventship">Go aboard the ship</button></div>`; },
  mossbarrow: () => { const a = Q.giantAsk(), l = Q.giantSleeps(), n = Q.giantMeals();
    if (l) return `<div class="project-detail">${said ? `<p class="ev-says">“${esc(said.said)}”</p><p class="proj-benefit">${ico('check')}${esc(`He gave you ${ORE(said.out)}${said.keep ? ` and ${low(said.keep[1]).replace(/^giant’s/, 'his')} for your shelf` : ''}.`)}</p>` : '<p class="ev-says">Dodd’s asleep. The sheep have gone back up.</p>'}<p class="ts-note" data-b="giantwake" data-slept="1">He’ll be hungry again in ${time(l)}.</p></div>`;
    if (!a) return '<div class="project-detail"><p class="ev-says">“Good morning. I’m Dodd. I’m ever so hungry, and I can’t smell anybody cooking.”</p><p class="ts-note">Cook something and Dodd will ask you for more of it.</p></div>'; const why = Q.giantWhy(), out = Q.giantGives(), keep = Q.giantKeep();
    return `<div class="project-detail"><p class="ev-says">“${esc(Q.giantSays())}”</p></div><div class="build-needs">${UI.needTiles ? UI.needTiles({ [a.id]: a.n }, { live: true }) : ''}</div>
    <p class="proj-benefit ev-gives">${ico('mining')}${esc(`He’ll give you ${ORE(out)}${keep ? ' and something for your shelf' : ''}.`)}</p>
    <div class="btnrow project-actions">${why ? `<small class="hc-why">${esc(why)}</small>` : ''}<button class="btn" data-do="giantfeed" ${why ? 'disabled' : ''}>Give Dodd ${a.n} ${esc(Q.countName ? Q.countName(a.n, lc(a.id)) : lc(a.id))}</button>${n ? `<small class="ev-count">${n} ${n === 1 ? 'meal' : 'meals'} so far</small>` : ''}</div>`; }
};
const card = town => { const e = E.town[town]; return `<section class="panel project-card town-imp-card town-event-card"><div class="phead"><div><small class="site-now ps-done">${esc(D.TOWN[town].name)}, here to stay</small><h2>${esc(e.name)}</h2></div></div><div class="project-detail"><p class="proj-story">${esc(e.line)}</p>${town === 'mossbarrow' ? '' : `<p class="proj-benefit">${ico('star')}${esc(e.gives)}</p>`}</div>${(inside[town] || (() => job(town)))()}</section>`; };
const panel0 = UI.projectsPanel;
if (panel0) UI.projectsPanel = (...a) => { const town = S().town, on = Q.townEventOn(town); if (on && Q.townEventFresh(town)) { UI.tab.townImp = 'event'; UI.tab.townSpec = null; }
  let html = panel0(...a); if (!on || !ART()) return html; const at = html.indexOf('<div class="village-scene">'), im = at < 0 ? -1 : html.indexOf('<img', at), sel = UI.tab.townImp === 'event';
  if (im >= 0) { const end = html.indexOf('>', im) + 1, [x, y, w, h] = ART().spot[town], p = (v, of) => `${(v / of * 100).toFixed(3)}%`, name = E.town[town].spot;
    html = html.slice(0, end) + `<button class="site-spot house-spot event-spot ${sel ? 'on' : ''}" style="left:${p(x, 640)};top:${p(y, 360)};width:${p(w, 640)};height:${p(h, 360)}" data-do="eventpick" aria-pressed="${sel}" aria-label="${esc(name)}" data-tip="text:${esc(name)}"></button>` + html.slice(end); }
  if (!sel) return html; const c0 = html.lastIndexOf('<section class="panel project-card'), c1 = html.lastIndexOf('</section>'); return c0 < 0 || c1 < c0 ? html : html.slice(0, c0) + card(town) + html.slice(c1 + '</section>'.length); };

UI.DO = UI.DO || {};
UI.DO.eventpick = () => { UI.tab.townImp = 'event'; UI.tab.townSpec = null; said = null; if (Q.sfx) Q.sfx('page'); UI.render(false); };
UI.DO.eventjob = town => { const [sk, id] = JOB[town]; UI.returnTo = { page: 'projects', label: D.TOWN[S().town].name }; if (D.RECIPES[id]) UI.DO.crossrecipe(id); else UI.focusTask(sk, id); };
UI.DO.eventship = () => { UI.returnTo = { page: 'projects', label: D.TOWN[S().town].name }; UI.openChart('ship'); };
UI.DO.giantfeed = () => { const r = Q.giantFeed(); if (!r) return; said = r; if (UI.renderHud) UI.renderHud(); UI.render(false); };
UI.openTownEvent = town => { UI.tab.townImp = 'event'; UI.tab.townSpec = null; if (UI.view === 'projects') UI.render(false); else Q.go('projects'); };

/* ---------- the night itself, over the town's own picture ---------- */
const T = E.show = { before: 1.1, dark: 1.2, night: 2.6, dawn: 1.8 }; /* seconds */
const NOISE = { willowbrook: ['splash', 'creak'], mossbarrow: ['hit', 'heave'], saltmere: ['hit', 'creak'], ironpeak: ['splash', 'heave'], gloomfen: ['plop', 'creak'], emberfall: ['mine', 'hit'], skyreach: ['swish', 'heave'], hollow: ['cast', 'travel'] };
let show = null;
const end = () => { if (!show) return; const s = show; show = null; clearTimeout(s.t); for (const t of s.sounds) clearTimeout(t); s.el.remove(); removeEventListener('keydown', s.key, true); };
const play = (town, scene) => { const el = document.createElement('div'), url = ev => { const u = Q.townEventAs(town, ev, () => Q.sceneUrl(town)); return u.url || u; }; el.className = 'event-show'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', E.town[town].title);
  el.innerHTML = ['night', 's2'].map(k => `<i style="background-image:url(${url(k)})"></i>`).join(''); scene.append(el); const [night, day] = el.children, ms = v => v * 1000, all = ms(T.before + T.dark + T.night + T.dawn);
  day.animate([{ opacity: 1 }, { opacity: 1, offset: T.before / (T.before + T.dark) }, { opacity: 0 }], { duration: ms(T.before + T.dark), fill: 'forwards', easing: 'linear' });
  night.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms(T.dawn), delay: ms(T.before + T.dark + T.night), fill: 'both', easing: 'ease-in-out' });
  const s = show = { el, town, sounds: [[T.before + .3, 'travel'], [T.before + T.dark + .1, NOISE[town][0]], [T.before + T.dark + .7, NOISE[town][1]], [T.before + T.dark + T.night + .5, 'restore']].map(([t, n]) => setTimeout(() => Q.sfx && Q.sfx(n), ms(t))) };
  s.key = e => { if (['Escape', 'Enter', ' '].includes(e.key)) { e.preventDefault(); e.stopPropagation(); end(); } }; addEventListener('keydown', s.key, true); el.addEventListener('click', e => { e.stopPropagation(); end(); }); s.t = setTimeout(end, all + 60); };
{ const r0 = UI.render; UI.render = function (...a) { const r = r0.apply(this, a); const town = S() && S().town, scene = UI.view === 'projects' && document.querySelector('#view .village-scene');
  if (show) { if (scene && show.town === town) { if (!show.el.isConnected) scene.append(show.el); } else end(); return r; }
  if (scene && Q.townEventFresh(town) && !(Q.sim && Q.sim.on) && !document.hidden) { Q.townEventSeen(town); if (!calm() && !automated()) play(town, scene); }
  return r; }; }
Q.townEventShowing = () => !!show;
/* it happened, or a sign turned up, while the town was on the screen */
Q.on && Q.on('townevent', t => { if (S().town === t && UI.view === 'projects') UI.render(false); });
Q.on && Q.on('ship', () => { if (UI.view === 'exploration') UI.render(false); });

/* ---------- Exploration: the ship's own picture and what's come out of each deck ---------- */
UI.shipMap = () => { const u = Q.townEventAs('saltmere', 'on', () => Q.sceneUrl('saltmere')); return `<div class="ch-map ev-ship" role="img" aria-label="The Good Intentions, aground by the jetty in Saltmere" style="background-image:url(${u.url || u})"></div>`; };
UI.shipCard = () => { const a = Q.shipAt(), left = a.deck.need - a.n; return `<div class="ch-look ch-long"><span class="ch-pic">${ico('sailing')}</span><span class="ch-words"><b>${esc(a.deck.name)}</b><small>${esc(a.done ? E.ship.done : 'You go down a deck at a time. There’s something for your shelf on each.')}</small>${a.done ? '' : `<small class="ch-left" data-b="shipleft">${left} more ${left === 1 ? 'search' : 'searches'}</small><span class="bar ch-bar" aria-hidden="true"><i data-b="shipbar" style="width:100%;transform-origin:left;transform:scaleX(${(a.n / a.deck.need).toFixed(4)})"></i></span>`}</span></div>`; };
UI.B.shipleft = el => { const a = Q.shipAt(), n = a.deck.need - a.n, t = `${n} more ${n === 1 ? 'search' : 'searches'}`; if (el.textContent !== t) el.textContent = t; };
UI.B.shipbar = el => { const a = Q.shipAt(), v = `scaleX(${(a.n / a.deck.need).toFixed(4)})`; if (el.style.transform !== v) el.style.transform = v; };
UI.shipSide = () => { const n = Math.min(Q.shipAt().i, E.ship.decks.length); if (!n) return `<section class="ch-card ch-none">${UI.emptyState ? UI.emptyState('map', 'The crew say help yourself. They’ve only just got the washing out.', 'What you find on each deck is kept here.') : ''}</section>`;
  return `<section class="ch-card"><h3>Found on board</h3>${E.ship.decks.slice(0, n).map(d => `<div class="ch-find"><span class="ch-pic"><img class="px" src="${A.decorUrl('keep_' + d.keep[0])}" width="48" height="48" alt="" draggable="false"></span><span class="ch-words"><b>${esc(d.keep[1])}</b><small>${esc(d.line)}</small></span></div>`).join('')}</section>`; };
})();
