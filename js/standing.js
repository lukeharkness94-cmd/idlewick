/* Idlewick: places of your own that carry on by a plan (programme step 10b; owner, 25 Dec 2026: "Set a plan, it runs").
   What the grove (js/grove.js), the mine (js/mine.js), the pots (js/fish_pots.js) and the herd (js/herd.js) share: a second
   tab on their skill's page, with its lock and level until it opens, and one page: the place itself painted across the
   left, with each thing in it a button under its own sign, and on the right the one you picked, what it can do and what
   that costs. Work moves them on (time at the job, counted before tools and tricks make it quicker), away too. Rules
   first; the page needs a browser. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S;
const HOUR = 3600000, ST = Q.standing = { HOUR };
/* one step that is kept whole: change, save, or put everything back */
ST.atomic = (fn, sorry) => { if (Q.forecasting || !S()) return false; const before = JSON.parse(JSON.stringify(S())); let r;
  try { r = fn(); } catch (e) { r = false; }
  const back = () => { Q.S = before; Q.xpAliases && Q.xpAliases(Q.S); Q.fxDirty && Q.fxDirty(); Q.invDirty = true; };
  if (r === false || r == null) { back(); return false; }
  if (Q.save && Q.save(false) === false) { back(); Q.toast && Q.toast(sorry || 'That couldn’t be saved, so nothing has changed.', true); return false; }
  return r; };
ST.quiet = () => (Q.sim && Q.sim.on) || Q.forecasting;
ST.say = (m, k) => { if (!ST.quiet() && Q.log) Q.log(m, k || 'good'); };
ST.note = o => { if (!Q.forecasting && Q.notify) Q.notify(Object.assign({ kind: 'info', sound: false, ttl: 8000 }, o)); };
/* the work one finished go is worth: its own time before tools, perks and tricks, so a better axe grows trees sooner */
ST.work = key => { const n = D.NODE && D.NODE[key]; return n ? n.t : 0; };
/* how long that much work takes you, at the job you're doing or the best you can do */
ST.takes = (work, kind, id) => { const n = D.NODE[kind + ':' + id]; return n ? work * Q.durFor(kind, id) / n.t : work; };
ST.span = ms => { const m = Math.max(1, Math.round(ms / 60000)); if (m < 60) return m === 1 ? 'a minute' : `${m < 10 ? m : Math.round(m / 5) * 5} minutes`; const h = Math.round(m / 15) / 4, w = Math.floor(h), f = h - w; return `${w ? w : ''}${f ? { .25: '¼', .5: '½', .75: '¾' }[f] : ''} ${h > 1 ? 'hours' : 'hour'}`; };
/* the best thing of a kind you can work now */
ST.best = kind => { const L = Q.lvl({ wood: 'woodcutting', mine: 'mining', fish: 'fishing' }[kind]); return ((D.NODES && D.NODES[kind]) || []).filter(n => n.item && n.id !== 'flax' && n.lvl <= L && (!Q.nodeHere || Q.nodeHere(n))).sort((a, b) => b.lvl - a.lvl)[0] || null; };
ST.open = kind => { const sk = { wood: 'woodcutting', mine: 'mining', fish: 'fishing' }[kind], L = Q.lvl(sk); return ((D.NODES && D.NODES[kind]) || []).filter(n => n.item && n.id !== 'flax' && n.lvl <= L && (!Q.nodeHere || Q.nodeHere(n))).sort((a, b) => b.lvl - a.lvl); };

/* ---------- the tab and the page ---------- */
if (!UI.V || typeof document === 'undefined') return;
const esc = Q.esc || (s => String(s)), ico = n => (Q.ico ? Q.ico(n) : '');
const TABS = ST.tabs = {};
/* { skill, id, label, icon, first: [label, icon], sys, page: () => html } */
ST.tab = o => { TABS[o.skill] = o; };
ST.on = sk => { const t = TABS[sk]; return !!t && UI.tab['cross:' + sk] === t.id && Q.depthSys(sk, t.sys); };
ST.go = sk => { const t = TABS[sk], page = D.SK[sk].page || sk, here = UI.view === page; UI.tab['cross:' + sk] = t.id; Q.go(page); if (here) UI.render(false); };
const nav = (sk, t, on) => { const step = Q.depthSysStep(sk, t.sys), state = Q.depthSysState ? Q.depthSysState(sk, t.sys) : 'open', open = Q.depthSys(sk, t.sys), L = step ? step.lvl : 1;
  const why = open ? '' : state === 'next' ? `${t.first2 || 'One thing first'}` : `${t.label} opens at ${D.SK[sk].name} ${L}`;
  const b = (id, icon, label, sel, off) => `<button class="btn ${sel ? 'on' : ''}" role="tab" aria-selected="${sel}" data-do="crossview" data-a="${sk}" data-b="${id}" ${off ? `disabled data-tip="text:${esc(why)}"` : ''}>${ico(icon)}${esc(label)}${off ? ` <span class="tab-lock">${ico('lock')}${state === 'next' ? '' : `Level ${L}`}</span>` : ''}</button>`;
  return `<nav class="btnrow cross-tabs" role="tablist" aria-label="${esc(D.SK[sk].name)}">${b('main', t.first[1], t.first[0], !on)}${b(t.id, t.icon, t.label, on, !open)}</nav>`; };
const wrap = (sk, html) => { const t = TABS[sk]; if (!t || !Q.skillUnlocked(sk) || !Q.depthSysStep(sk, t.sys)) return html(); const on = ST.on(sk); return nav(sk, t, on) + (on ? t.page() : html()); };
if (UI.V.gather) { const g0 = UI.V.gather; UI.V.gather = (id, ...a) => wrap(id, () => g0(id, ...a)); }
ST.wrap = wrap;
/* a route to a rock, a tree or a fish leaves the place and shows the list */
if (UI.focusTask) { const f0 = UI.focusTask; UI.focusTask = (p, id, ...r) => { if (TABS[p] && UI.tab['cross:' + p] === TABS[p].id) UI.tab['cross:' + p] = 'main'; return f0(p, id, ...r); }; }

/* the scene: a painting laid centre to centre and cropped by its frame, never shrunk, with the things in it placed across the
   frame by share of its width, so nothing you can pick is ever cut off */
ST.scene = ({ id, url, w, h, foot, spots, extra = '' }) => `<div class="stand-scene stand-scene-${id}" style="--sw:${w}px;--sh:${h}px;--sf:${foot || 0}px"><img class="px stand-bg" src="${url}" width="${w}" height="${h}" alt="" draggable="false">${extra}${spots.join('')}</div>`;
/* one thing in it: { i, x (0 to 1), up (px over the scene's foot), pic, sign, sub, on, lock, name, tip, cls, act } */
ST.spot = o => `<button type="button" class="stand-spot ${o.on ? 'on' : ''} ${o.lock ? 'locked' : ''} ${o.cls || ''}" data-do="${o.act}" data-a="${o.i}" aria-pressed="${!!o.on}" aria-label="${esc(o.name)}" style="${o.at || `left:${(o.x * 100).toFixed(2)}%;bottom:${o.up || 0}px`}" ${o.tip ? `data-tip="text:${esc(o.tip)}"` : ''}>${o.pic || ''}<span class="stand-sign">${o.lock ? ico('lock') : ''}<b>${esc(o.sign)}</b>${o.sub ? `<small ${o.bind ? `data-b="${o.bind}"` : ''}>${esc(o.sub)}</small>` : ''}</span></button>`;
/* something it can do: a card with its picture, its name and one line */
ST.card = o => `<button type="button" class="illustrated-card stand-card ${o.on ? 'on' : ''}" data-do="${o.act}" data-a="${o.a}" aria-pressed="${!!o.on}" ${o.off ? 'disabled' : ''} ${o.tip ? `data-tip="text:${esc(o.tip)}"` : ''}><span class="stand-art">${o.pic || ''}</span><span class="stand-words"><b>${esc(o.name)}</b><small>${o.html || esc(o.line)}</small></span></button>`;
ST.page = ({ id, title, line, scene, foot = '', side }) => `<div class="stand stand-${id}"><section class="panel stand-main"><div class="phead"><h2>${esc(title)}</h2></div><p class="stand-line">${line}</p>${scene}${foot}</section><section class="panel stand-side">${side}</section></div>`;
ST.img = (url, w, h, cls = '') => url ? `<img class="px ${cls}" src="${url}" width="${w}" height="${h}" alt="" draggable="false">` : '';
/* a picture made once from the hand kit: the drawing, its size on the page and what it is called */
const pics = {};
ST.pic = (key, make, k = 1) => { const K = key + '@' + k; if (pics[K]) return pics[K]; const A = Q.pixelArt, H = A && A.HANDMADE; if (!H || !UI.mapPicture) return null; const g = make(); if (!g) return null;
  const W = Math.round(g.w * k), HH = Math.round(g.h * k), c = document.createElement('canvas'); c.width = W; c.height = HH; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  if (k === 1) x.drawImage(UI.mapPicture(g), 0, 0); else { const s = H.sprOf(g, W, HH), im = x.createImageData(W, HH), p = s.render(); p.forEach((v, i) => { if (!v) return; const n = parseInt(String(v).slice(1), 16); im.data[i * 4] = n >> 16; im.data[i * 4 + 1] = n >> 8 & 255; im.data[i * 4 + 2] = n & 255; im.data[i * 4 + 3] = 255; }); x.putImageData(im, 0, 0); }
  const e = A.SCENERY && A.SCENERY.evening && !/^card:/.test(key) ? A.SCENERY.evening(c) : c; return (pics[K] = { url: e.toDataURL(), w: W, h: HH }); };
})();
