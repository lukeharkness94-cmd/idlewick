/* Idlewick: the herd (Hunting 50; programme step 10b; owner, 25 Dec 2026: "Your lure steers it"; tests/gathering-places.cjs). One big
   herd goes between the three furthest towns you've reached and can set traps in. Wherever it is, field traps bring back
   twice as much. It stays for about sixty catches, never by the clock (a haul from a field trap is a quarter of one), and
   then goes to one of the other two. Which one is up to the lures you've been laying: sweet ones bring it to the next town
   along, strong-smelling ones to the one after. Left alone it goes to the next.
   Follow it with your traps and you move on when it does, away too. Saved in
   S.herd { at, n, sweet, strong, follow }; nothing in a forecast. The deer are drawn in js/hand_herd_1.js. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, ST = Q.standing;
if (!ST || !Q.depthSys || !D.HUNT_LURES) return;
const H = D.HERD = { stay: 60, haul: .25, times: 2, sweet: ['grain_mash', 'clover_cake', 'berry_mash', 'honey_cake'], strong: ['root_mash', 'salt_lick', 'carrion_bait', 'fishoil_bait'],
  towns: 3 };
const on = () => !!S() && Q.skillUnlocked('hunting') && Q.depthSys('hunting', 'herd'), field = a => !!a && a.kind === 'train' && String(a.id).startsWith('lure:');
const can = t => Q.townUnlocked(t) && (!Q.lureLvl || Q.lvl('hunting') >= Q.lureLvl(t));
/* the towns it goes between. An hour of following it, left to itself, against staying in the best town: all eight, a third
   less or worse; four, 6 or 7% less; three, about the same at Hunting 50 and 7 to 15% more from 70 (25 Dec 2026) */
const range = () => D.TOWNS.map(t => t.id).filter(can).slice(-H.towns);
const herd = () => { const s = S(); if (!s.herd || typeof s.herd !== 'object') s.herd = { at: range()[0] || 'willowbrook', n: 0, sweet: 0, strong: 0, follow: false }; return s.herd; };
Q.herd = () => (on() ? herd() : null);
(Q.saveChecks = Q.saveChecks || []).push(st => { const h = st.herd; if (h === undefined) return; if (!h || typeof h !== 'object' || !D.TOWN[h.at]) { delete st.herd; return; } const n = v => (Number.isFinite(+v) && +v > 0 ? +v : 0); st.herd = { at: h.at, n: Math.min(H.stay, n(h.n)), sweet: n(h.sweet), strong: n(h.strong), follow: !!h.follow }; });
/* where each kind of lure would send it: sweet, the next one along; strong, the one after */
Q.herdWays = (at = herd().at) => { const L = range(), i = L.indexOf(at), go = k => L[(i + k) % L.length] || at; const sweet = go(1), strong = go(2); return { sweet, strong: strong === at ? sweet : strong }; };
Q.herdNext = () => { const h = herd(), w = Q.herdWays(); return h.strong > h.sweet ? w.strong : w.sweet; };
Q.herdHere = town => on() && herd().at === town;
const T = t => D.TOWN[t].name.replace(/^The /, 'the ');
const step = (n, a) => { const h = herd(); h.n += n; if (h.n < H.stay) return; const to = Q.herdNext(), from = h.at; h.at = to; h.n = 0; h.sweet = h.strong = 0; if (to === from) return;
  if (h.follow && field(a) && Q.act === a && a.id === 'lure:' + from) { a.moveTo = 'lure:' + to; if (UI.taskChoice && UI.taskChoice.hunting === a.id) UI.taskChoice.hunting = a.moveTo; }
  ST.say(`The herd’s moved on to ${T(to)}${h.follow && a && a.moveTo ? ', and you’ve gone along' : ''}.`, 'quest'); if (!ST.quiet()) { ST.note({ key: 'herd', icon: 'hunting', col: '#c89a5a', title: `The herd’s in ${T(to)}`, text: 'Field traps there bring back twice as much while it stays.' }); Q.emit && Q.emit('herd'); } };
{ const y0 = Q.yieldTimes; Q.yieldTimes = (sk, key) => (y0 ? y0(sk, key) : 1) * (sk === 'hunting' && key.startsWith('field:') && Q.herdHere(key.slice(6)) ? H.times : 1); }
{ const c0 = Q.depthCycle; if (c0) Q.depthCycle = (a, made, extra) => { const ok = a && !Q.forecasting && on(), k = ok ? a.kind : null, id = ok ? String(a.id) : ''; c0(a, made, extra); if (!ok) return;
  if (k === 'hunt') { const l = a.lastHunt && a.lastHunt.lure, h = herd(); if (H.sweet.includes(l)) h.sweet++; else if (H.strong.includes(l)) h.strong++; if (made > 0) step(1, a); }
  else if (field(a) && made > 0) { if (herd().at === id.slice(5)) Q.depthUse && Q.depthUse('hunting', 'herd'); step(H.haul, a); } }; }
/* go with it: set traps where it is, and move on when it does. Starting a town's traps yourself stays there */
let going = false;
Q.herdFollow = () => { if (!on()) return false; const h = herd(); going = true; try { if (!Q.startAct('train', 'lure:' + h.at)) return false; } finally { going = false; } herd().follow = true; Q.save && Q.save(false); return true; };
Q.herdFollowed = () => on() && herd().follow && field(Q.act) && Q.act.id === 'lure:' + herd().at;
if (Q.startAct) { const s0 = Q.startAct; Q.startAct = (kind, id, o) => { const ok = s0(kind, id, o); if (ok !== false && !going && !Q.forecasting && S() && S().herd && kind === 'train' && String(id).startsWith('lure:')) S().herd.follow = false; return ok; }; }

/* ---------- the page: a third tab on Hunting ---------- */
if (!UI.V || typeof document === 'undefined' || !ST.page) return;
const esc = Q.esc, ico = n => (Q.ico ? Q.ico(n) : ''), A = Q.pixelArt, ART = () => A && A.HERD, xy = t => [D.TOWN[t].x / 2, D.TOWN[t].y / 2];
const goSay = () => { const h = herd(), left = Math.max(1, Math.ceil(H.stay - h.n)); return `${T(Q.herdNext()).replace(/^the /, 'The ')} next, after ${left} more ${left === 1 ? 'catch' : 'catches'}`; };
UI.B = UI.B || {}; UI.B.herdgo = el => { const t = goSay(); if (el.textContent !== t) el.textContent = t; };
let sheetPic = {}; const sheet = () => { const s = UI.mapSheet && UI.mapSheet(), M = A.HANDMADE.MAP, key = Q.sheetKey ? Q.sheetKey() : 'map'; if (!s || !M) return ''; if (sheetPic.key === key) return sheetPic.url; const c = document.createElement('canvas'); c.width = 490; c.height = 250; c.getContext('2d').drawImage(s, -M.ox, -M.oy); return (sheetPic = { key, url: c.toDataURL() }).url; };
/* the two ways on, dotted across the map; the one it's taking is darker */
const wayPic = (from, to, strong) => { const [x0, y0] = xy(from), [x1, y1] = xy(to), n = Math.round(Math.hypot(x1 - x0, y1 - y0) / 9), dots = []; for (let i = 2; i < n - 1; i++) { const f = i / n, bend = Math.sin(f * Math.PI) * 9; dots.push(`<i style="left:${((x0 + (x1 - x0) * f) / 4.9).toFixed(2)}%;top:${((y0 + (y1 - y0) * f - bend) / 2.5).toFixed(2)}%"></i>`); } return `<span class="hd-way ${strong ? 'on' : ''}" aria-hidden="true">${dots.join('')}</span>`; };
const mapHtml = () => { const h = herd(), w = Q.herdWays(), next = Q.herdNext(), d = ART().herd(), pin = (t, cls, sub) => { const [x, y] = xy(t); return `<span class="hd-town ${cls} ${x > 430 ? 'edge' : ''}" style="${x > 430 ? '' : `left:${(x / 4.9).toFixed(2)}%;`}top:${(y / 2.5).toFixed(2)}%"><b>${esc(D.TOWN[t].name)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span>`; };
  const [hx, hy] = xy(h.at), ways = [...new Set([w.sweet, w.strong])];
  return `<div class="hd-map"><img class="px hd-sheet" src="${sheet()}" alt="" draggable="false">${ways.map(t => wayPic(h.at, t, t === next)).join('')}<img class="px hd-herd" src="${d.url}" width="${d.w * 2}" height="${d.h * 2}" style="left:${(hx / 4.9).toFixed(2)}%;top:${(hy / 2.5).toFixed(2)}%" alt="The herd, near ${esc(D.TOWN[h.at].name)}" draggable="false">${pin(h.at, 'here', '')}${ways.map(t => pin(t, t === next ? 'next' : '', '')).join('')}</div>`; };
const lures = (L, to, word) => { const open = L.filter(l => Q.itemDiscovered(l)); return `<div class="hd-lures ${Q.herdNext() === to ? 'on' : ''}"><b>${esc(T(to).replace(/^the /, 'The '))}</b><small>${word}</small><span class="hd-ico">${open.map(l => Q.itemIco(D.ITEMS[l])).join('')}${open.length < L.length ? `<small>${L.length - open.length} more to find</small>` : ''}</span></div>`; };
UI.herdPage = () => { if (!ART()) return ''; const h = herd(), w = Q.herdWays(), same = w.sweet === w.strong, going2 = Q.herdFollowed(), here = T(h.at);
  return ST.page({ id: 'herd', title: 'The herd', line: `The herd is in ${esc(here)}. Field traps there bring back twice as much while the herd stays.`, scene: mapHtml(),
    side: `<h2>Where next?</h2><p class="stand-say">${same ? 'There’s only one way on from here for now.' : 'Lay sweet lures when you hunt and the herd goes one way. Lay strong-smelling lures and the herd goes the other.'}</p><div class="stand-cards">${lures(H.sweet, w.sweet, same ? 'Any lure' : 'Sweet lures')}${same ? '' : lures(H.strong, w.strong, 'Strong-smelling lures')}</div><p class="stand-left" data-b="herdgo">${esc(goSay())}</p><div class="stand-do">${going2 ? '<button class="btn stop" data-do="stop">Stop</button><span class="stand-note">Your traps are with the herd, and you’ll move on when it does.</span>' : `<button class="btn primary" data-do="herdfollow">Follow the herd with traps</button>`}</div>` }); };
if (UI.V.hunting) { const v0 = UI.V.hunting; UI.V.hunting = () => { const step = Q.skillUnlocked('hunting') && Q.depthSysStep('hunting', 'herd'); if (!step) return v0(); const open = on(), at = UI.huntMode === 'herd' && open;
  const tab = `<button class="btn ${at ? 'on' : ''}" role="tab" aria-selected="${at}" data-do="huntmode" data-a="herd" ${open ? '' : `disabled data-tip="text:The herd opens at Hunting ${step.lvl}"`}>${ico('hunting')}The herd${open ? '' : ` <span class="tab-lock">${ico('lock')}Level ${step.lvl}</span>`}</button>`;
  if (!at) return v0().replace('</nav>', tab + '</nav>'); UI.huntMode = 'ground'; let h; try { h = v0(); } finally { UI.huntMode = 'herd'; } const nav = /<nav class="hunt-mode-tabs[\s\S]*?<\/nav>/.exec(h);
  return (nav ? nav[0].replace('btn on"', 'btn"').replace('aria-selected="true"', 'aria-selected="false"').replace('</nav>', tab + '</nav>') : '') + UI.herdPage(); }; }
if (UI.DO.huntmode) { const m0 = UI.DO.huntmode; UI.DO.huntmode = (m, ...r) => { if (m !== 'herd') return m0(m, ...r); if (!on()) return; UI.huntMode = 'herd'; Q.sfx && Q.sfx('tab'); UI.render(true); }; }
UI.DO.herdfollow = () => { if (Q.herdFollow()) UI.render(false); };
Q.on && Q.on('herd', () => { if (UI.view === 'hunting') UI.render(false); });
/* the world map shows it too */
UI.herdMark = () => { if (!on() || !ART()) return ''; const d = ART().herd(), [x, y] = xy(herd().at); return d ? `<image href="${d.url}" x="${(Math.round(x) + 14) * 2}" y="${(Math.round(y) - d.h + 2) * 2}" width="${d.w * 2}" height="${d.h * 2}" class="pxsvg herd-mark" data-tip="text:${esc(`The herd. Field traps in ${T(herd().at)} bring back twice as much while it stays.`)}"/>` : ''; };
/* and a field trap's own page says when it's there */
if (UI.depthBlock) { const b0 = UI.depthBlock; UI.depthBlock = (sk, key, o = {}) => { const h = b0(sk, key, o); if (sk !== 'hunting' || !key || !on() || o.part === 'choices') return h; const isField = key.startsWith('field:'), l = isField && Q.herdHere(key.slice(6)) ? 'The herd’s here: twice as much' : `The herd: ${T(herd().at)}`;
  const chip = `<button class="btn sm hd-line ${isField && Q.herdHere(key.slice(6)) ? 'on' : ''}" data-do="huntmode" data-a="herd">${esc(l)}</button>`, r = h.indexOf('<div class="dp-row">'); return r > 0 ? h.slice(0, r + 20) + chip + h.slice(r + 20) : h; }; }
})();
