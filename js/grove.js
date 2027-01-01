/* Idlewick: your grove (Woodcutting 50; programme step 10b; owner, 25 Dec 2026: "Set a plan, it runs"). Six places in a
   line with a very old oak in the middle, tests/gathering-places.cjs. Every log you cut, of any tree and anywhere, grows them all a
   little, away too. Each place has a plan it keeps to until you change it:
     fell      at full size it comes down for 40 logs and a new one goes in
     coppice   cut low and left to sprout: 8 poles and 10 logs, three times as often
     stand     no logs; once it's grown the trees either side grow half as fast again, and birds nest in it
   and says what goes in next (the best you can cut, unless you choose). Three places at 50, five at 65, six at 80, when you
   can start on the old oak as well: hours of work, a big haul, an heirloom the first time, and a bigger one stands behind it.
   Left alone it counts as a standing tree. Saved in S.grove; nothing in a forecast. The page is at the foot; the pictures
   are js/hand_grove_1.js. It took the place of the ancient tree chip (js/depth_gather.js, 30 Nov 2026). */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, ST = Q.standing;
if (!ST || !Q.depthSys) return;
const HOUR = ST.HOUR, nm = id => (D.ITEMS[id] || {}).name || id, lc = s => String(s).toLowerCase(), fmt = Q.fmt || String;
const G = D.GROVE = { open: [65, 50, 50, 50, 65, 80], oldLvl: 80, per: 1800, logs: 40, cop: { logs: 10, poles: 8, times: 3 }, near: .5, nest: 1.2 * HOUR, old: 3.3 * HOUR, more: .05, plans: ['fell', 'coppice', 'stand'] };
const on = () => !!S() && Q.depthSys('woodcutting', 'grove'), lvl = () => Q.lvl('woodcutting');
const node = id => D.NODE['wood:' + id], best = () => ST.best('wood');
/* what goes in next: the one chosen, while you can cut it, else the best you can */
const nextOf = p => (p.next && node(p.next) && ST.open('wood').some(n => n.id === p.next) ? p.next : (best() || { id: 'normal' }).id);
/* work to full size, and to a cut of poles */
Q.groveNeed = p => G.per * (node(p.k) || node('normal')).t / (p.p === 'coppice' ? G.cop.times : 1);
const full = p => G.per * (node(p.k) || node('normal')).t;
const blank = () => ({ t: [], old: { g: 0, n: 0, p: 'stand' } });
const grove = () => { const s = S(); if (!s.grove || typeof s.grove !== 'object') s.grove = blank(); const z = s.grove;
  if (on() && !Q.forecasting) G.open.forEach((L, i) => { if (lvl() >= L && !z.t[i]) { const k = (best() || { id: 'normal' }).id; z.t[i] = { k, p: 'fell', next: '', g: 0 }; z.t[i].g = Math.round(full(z.t[i]) * [.3, .1, .75, .45, .6, .2][i]); } }); return z; };
Q.grove = () => (on() ? grove() : null);
(Q.saveChecks = Q.saveChecks || []).push(st => { const long = st.depth && st.depth.long && st.depth.long.woodcutting; let z = st.grove;
  if (!z || typeof z !== 'object' || Array.isArray(z)) { if (!long) { delete st.grove; return; } z = st.grove = blank(); }
  if (long) { if (!z.old || !z.old.n && !z.old.g) z.old = { g: Math.round(G.old * Math.min(.99, Math.max(0, long.prog / long.need || 0))), n: Math.max(0, Math.floor(+long.n || 0)), p: long.prog > 0 ? 'fell' : 'stand' }; delete st.depth.long.woodcutting; }
  const num = v => (Number.isFinite(+v) && +v > 0 ? +v : 0); z.t = G.open.map((_, i) => { const p = Array.isArray(z.t) && z.t[i]; return p && typeof p === 'object' && node(p.k) ? { k: p.k, p: G.plans.includes(p.p) ? p.p : 'fell', next: node(p.next) ? p.next : '', g: num(p.g) } : null; });
  const o = z.old && typeof z.old === 'object' ? z.old : {}; z.old = { g: num(o.g), n: Math.floor(num(o.n)), p: o.p === 'fell' ? 'fell' : 'stand' }; });
/* a place's neighbours: the old tree stands between the third and the fourth */
const ROW = [0, 1, 2, 'old', 3, 4, 5];
const grown = (z, i) => i === 'old' ? z.old.p === 'stand' : !!(z.t[i] && z.t[i].p === 'stand' && z.t[i].g >= full(z.t[i]));
Q.groveRate = i => { const z = grove(), at = ROW.indexOf(i); return 1 + G.near * [ROW[at - 1], ROW[at + 1]].filter(j => j !== undefined && grown(z, j)).length; };
Q.groveOldNeed = () => G.old * (1 + G.more * Math.min(3, grove().old.n));
Q.groveOldHaul = () => { const b = best(); return b ? { item: b.item, n: Math.round(Q.groveOldNeed() / b.t * .06) } : null; };
const plank = id => lc(nm(id));
/* one cut of a place that's ready */
const cut = (z, i) => { const p = z.t[i], n = node(p.k), was = p.k, cop = p.p === 'coppice'; p.g -= Q.groveNeed(p); Q.grant(n.item, cop ? G.cop.logs : G.logs); if (cop) Q.grant('coppice_pole', G.cop.poles);
  const to = nextOf(p); if (to !== was) { p.k = to; p.g = 0; } else if (!cop) p.g = 0;
  const what = lc(n.name).replace(/ tree$/, ''); ST.say(cop ? `You cut the ${what} in your grove: ${G.cop.poles} poles and ${G.cop.logs} ${plank(n.item)}.` : `The ${what} in your grove comes down: ${G.logs} ${plank(n.item)}.`); };
const nest = () => { if (Q.chance(.5) && D.GEM_WEIGHTS) { const g = Q.weighted(D.GEM_WEIGHTS); Q.grant(g); ST.say(`There’s a nest in your grove with ${Q.aN(lc(nm(g)))} in it.`); } else { Q.grant('feather', 6); Q.grant('egg', 2); ST.say('There’s a nest in your grove: 6 feathers and 2 eggs.'); } };
const oldDown = z => { const h = Q.groveOldHaul(), first = !z.old.n; z.old.g = 0; z.old.n++; if (h) Q.grant(h.item, h.n); for (const id of ['resin', 'sap']) if (D.ITEMS[id]) Q.grant(id, 5);
  if (first) Q.grant('heir_ring_slab', 1);
  Q.qev && Q.qev('longdone', 'woodcutting'); const got = h ? `${fmt(h.n)} ${plank(h.item)}` : '';
  ST.say(`The old tree in your grove comes down: ${got}${first ? ` and ${Q.aN(lc(nm('heir_ring_slab')))}` : ''}.`, 'quest');
  ST.note({ key: 'dplong:woodcutting', kind: 'unlock', icon: 'woodcutting', col: '#f3d58a', title: 'Timber!', text: `${got}${first ? `, and ${Q.aN(lc(nm('heir_ring_slab')))} for the museum` : ''}. There’s a bigger oak behind that one.`, ttl: 12000, burst: true }); };
/* `work` more has been done: everything in the grove grows by it */
Q.groveGrow = work => { if (!on() || Q.forecasting || !(work > 0)) return; const z = grove(), rate = z.t.map((p, i) => (p ? Q.groveRate(i) : 0)); let news = 0;
  z.t.forEach((p, i) => { if (!p) return; const top = full(p);
    if (p.p === 'stand') { if (p.g >= top) { if (Q.chance(work / G.nest)) nest(); return; } p.g = Math.min(top, p.g + work * rate[i]); if (p.g >= top) news++; return; }
    p.g += work * rate[i]; for (let k = 0; k < 9 && p.g >= Q.groveNeed(p); k++) { cut(z, i); news++; } });
  if (z.old.p === 'fell' && lvl() >= G.oldLvl) { z.old.g += work; if (z.old.g >= Q.groveOldNeed()) { oldDown(z); news++; } }
  if (news && !ST.quiet()) Q.emit && Q.emit('grove'); };
{ const c0 = Q.depthCycle; if (c0) Q.depthCycle = (a, made, extra) => { const key = a && !Q.forecasting && S() ? ((extra && extra.key) || Q.depthKey(a)) : null; c0(a, made, extra); if (key && made > 0 && key.startsWith('wood:')) Q.groveGrow(ST.work(key)); }; }

/* ---------- your say ---------- */
const place = i => (on() ? grove().t[+i] : null);
Q.grovePlan = (i, plan) => { if (i === 'old') return on() && lvl() >= G.oldLvl && plan !== 'coppice' && G.plans.includes(plan) && ST.atomic(() => { grove().old.p = plan; return true; }); return !!place(i) && G.plans.includes(plan) && ST.atomic(() => { const p = place(i); p.p = plan; Q.depthUse && Q.depthUse('woodcutting', 'grove'); return true; }); };
Q.groveNext = (i, id) => !!place(i) && (id === 'best' || ST.open('wood').some(n => n.id === id)) && ST.atomic(() => { const p = place(i); p.next = id === 'best' ? '' : id; return true; });
/* how much longer, in your own time at the tree you're on or the best you can cut */
const spot = () => (Q.act && Q.act.kind === 'wood' && Q.act.id !== 'flax' ? Q.act.id : (best() || { id: 'normal' }).id);
Q.groveLeft = i => { const z = grove(); if (i === 'old') return ST.takes(Math.max(0, Q.groveOldNeed() - z.old.g), 'wood', spot()); const p = z.t[i]; return p ? ST.takes(Math.max(0, (p.p === 'stand' ? full(p) : Q.groveNeed(p)) - p.g) / Q.groveRate(i), 'wood', spot()) : 0; };

/* ---------- the page ---------- */
if (!UI.V || typeof document === 'undefined' || !ST.tab) return;
const esc = Q.esc, A = Q.pixelArt, ART = () => A && A.GROVE, sel = () => { const v = UI.tab.groveAt; return v === 'old' ? 'old' : S().grove.t[v] ? +v : 2; };
const X = [.072, .214, .345, .5, .655, .786, .928], xOf = i => X[ROW.indexOf(i)], kindName = p => node(p.k).name.replace(/ tree$/, '');
/* how a tree looks now: a whip by its stump, then the tree itself three sizes up; or a stool with its poles */
const lookOf = p => { const f = p.g / (p.p === 'coppice' ? Q.groveNeed(p) : full(p)); return p.p === 'coppice' ? { s: 'cop', n: f < .34 ? 0 : f < .67 ? 1 : 2 } : { s: 'tree', n: f < .15 ? 0 : f < .45 ? 1 : f < .8 ? 2 : 3 }; };
const picOf = p => { const l = lookOf(p), a = ART(); return a ? (l.s === 'cop' ? a.coppice(p.k, l.n) : a.tree(p.k, l.n)) : null; };
const stage = p => { const l = lookOf(p); return l.s + l.n; };
const subOf = i => { const z = grove(); if (i === 'old') return lvl() < G.oldLvl ? '' : z.old.p === 'stand' ? 'Standing' : `${Math.floor(z.old.g / Q.groveOldNeed() * 100)}% cut`; const p = z.t[i]; if (!p) return ''; const pc = Math.min(99, Math.floor(p.g / (p.p === 'stand' ? full(p) : Q.groveNeed(p)) * 100)); return p.p === 'stand' ? (p.g >= full(p) ? 'Standing' : `Growing, ${pc}%`) : `${p.p === 'coppice' ? 'Poles' : 'To fell'}, ${pc}%`; };
UI.B = UI.B || {}; UI.B.grovesub = (el, i) => { const t = subOf(i === 'old' ? 'old' : +i); if (el.textContent !== t) el.textContent = t; };
UI.B.groveleft = (el, i) => { const t = leftSay(i === 'old' ? 'old' : +i); if (el.textContent !== t) el.textContent = t; };
const leftSay = i => { const z = grove(); if (i === 'old') return z.old.p === 'fell' ? `About ${ST.span(Q.groveLeft('old'))} of chopping to go.` : ''; const p = z.t[i], span = ST.span(Q.groveLeft(i)); if (p.p === 'stand') return p.g >= full(p) ? 'This tree is fully grown, and the trees either side are growing half as fast again.' : `Fully grown after about ${span} of chopping.`; return p.p === 'coppice' ? `Poles after about ${span} of chopping.` : `Down after about ${span} of chopping.`; };
const oldName = () => (grove().old.n % 2 ? 'The old yew' : 'The old oak');
const sceneHtml = () => { const z = grove(), a = ART(), cur = sel(), spots = [];
  for (const i of ROW) { const x = xOf(i);
    if (i === 'old') { const im = a.old(z.old.n % 2, z.old.p === 'fell' && lvl() >= G.oldLvl ? Math.min(2, Math.floor(z.old.g / Q.groveOldNeed() * 3)) : 0); spots.push(ST.spot({ act: 'grovepick', i: 'old', x, up: 58, pic: ST.img(im.url, im.w, im.h), sign: oldName(), sub: subOf('old'), bind: 'grovesub:old', on: cur === 'old', cls: 'gr-old', name: oldName() })); continue; }
    const p = z.t[i]; if (!p) { spots.push(ST.spot({ act: 'grovepick', i, x, up: 48, pic: '', sign: `Level ${G.open[i]}`, lock: true, cls: 'gr-none', name: `Another place at Woodcutting ${G.open[i]}`, tip: `Room for another tree at Woodcutting ${G.open[i]}` })); continue; }
    const im = picOf(p), nestIm = p.p === 'stand' && p.g >= full(p) && a.nest ? a.nest() : null; spots.push(ST.spot({ act: 'grovepick', i, x, up: [50, 53, 49, 0, 50, 53, 49][ROW.indexOf(i)], pic: `<span class="gr-tree">${ST.img(im.url, im.w, im.h)}${nestIm ? ST.img(nestIm.url, nestIm.w, nestIm.h, 'gr-nest') : ''}</span>`, sign: kindName(p), sub: subOf(i), bind: 'grovesub:' + i, on: cur === i, name: `${kindName(p)}, ${subOf(i)}` })); }
  const b = a.scene(); return ST.scene({ id: 'grove', url: b.url, w: b.w, h: b.h, spots }); };
const cards = i => { const z = grove(), a = ART();
  if (i === 'old') { const h = Q.groveOldHaul(), t = a.old(z.old.n % 2, 0, true), s = a.stump(); return [['fell', `Fell the old oak`, `A long job, with ${h ? `${fmt(h.n)} ${plank(h.item)}` : 'a big haul'} at the end of it. There’s a bigger oak behind this one.`, s], ['stand', 'Leave the oak standing', 'The trees either side of it grow half as fast again.', t]].map(([id, name, line, im]) => ST.card({ act: 'groveplan', a: id, on: z.old.p === id, name, line, pic: im ? ST.img(im.url, im.w, im.h) : '', off: lvl() < G.oldLvl })).join(''); }
  const p = z.t[i], L = plank(node(p.k).item); return [['fell', 'Fell this tree', `${G.logs} ${L} when it’s fully grown, and a new one goes in.`, a.card('fell', p.k)], ['coppice', 'Coppice this tree', `Cut low and left to sprout. ${G.cop.poles} poles and ${G.cop.logs} ${L}, three times as often.`, a.card('coppice', p.k)], ['stand', 'Leave this tree standing', 'No logs. The trees either side grow half as fast again, and now and then there’s a nest in it.', a.card('stand', p.k)]].map(([id, name, line, im]) => ST.card({ act: 'groveplan', a: id, on: p.p === id, name, line, pic: ST.img(im.url, im.w, im.h) })).join(''); };
const nextHtml = i => { const p = grove().t[i], b = best(); if (!UI.dropdown || !p || p.p === 'stand') return ''; const icon = n => (Q.itemIco ? Q.itemIco(D.ITEMS[n.item]).replace(/data-tip="[^"]*"/, '') : '');
  return `<div class="stand-dd">${UI.dropdown({ id: 'grove-next', label: 'Plant next', value: p.next && node(p.next) ? p.next : 'best', act: { do: 'grovenext', a: String(i) }, options: [{ value: 'best', label: 'Best I can cut', icon: b ? icon(b) : '', note: b ? b.name : '' }, ...ST.open('wood').map(n => ({ value: n.id, label: n.name.replace(/ tree$/, ''), icon: icon(n), note: `Level ${n.lvl}` }))] })}</div>`; };
const side = () => { const i = sel(), z = grove(); if (i === 'old') { const shut = lvl() < G.oldLvl; return `<h2>${oldName()}</h2><p class="stand-say">${shut ? `The oak has been here longer than the village. You can start felling it at Woodcutting ${G.oldLvl}, and until then the trees either side of it grow half as fast again.` : z.old.n ? `You’ve had ${z.old.n === 1 ? 'one' : z.old.n} of these down already. This one’s bigger.` : 'The oak has been here longer than the village, and it would take you hours.'}</p>${shut ? '' : `<div class="stand-cards">${cards('old')}</div>`}<p class="stand-left" data-b="groveleft:old">${esc(leftSay('old'))}</p>`; }
  const p = z.t[i]; return `<h2>${esc(kindName(p))}</h2><p class="stand-say">This spot carries on until you say otherwise.</p><div class="stand-cards">${cards(i)}</div>${nextHtml(i)}<p class="stand-left" data-b="groveleft:${i}">${esc(leftSay(i))}</p>`; };
ST.tab({ skill: 'woodcutting', id: 'grove', sys: 'grove', label: 'Your grove', icon: 'seed', first: ['Trees', 'woodcutting'], page: () => { if (!ART()) return ''; grove(); return ST.page({ id: 'grove', title: 'Your grove', line: 'Everything here grows while you’re chopping, whichever tree you’re at and wherever you are.', scene: sceneHtml(), side: side() }); } });
Object.assign(UI.DO, {
  grovepick: i => { const z = grove(); if (i !== 'old' && !z.t[+i]) return; UI.tab.groveAt = i; Q.sfx && Q.sfx('tab'); UI.render(false); },
  groveplan: plan => { if (Q.grovePlan(sel(), plan)) { Q.sfx && Q.sfx(plan === 'stand' ? 'tab' : 'wood'); UI.render(false); } },
  grovenext: (i, id) => { if (Q.groveNext(+i, id)) { Q.sfx && Q.sfx('tab'); UI.render(false); } },
});
/* a tree that has reached its next size is drawn again; so is the page when one comes down */
let seen = ''; const sig = () => { const z = grove(); return z.t.map(p => (p ? p.k + stage(p) + p.p : '-')).join() + z.old.n + Math.floor(z.old.g / Q.groveOldNeed() * 3); };
if (UI.upd) { const u0 = UI.upd; UI.upd = (...a) => { const r = u0(...a); if (UI.view === 'woodcutting' && ST.on('woodcutting') && document.querySelector('.stand-grove')) { const n = sig(); if (seen && n !== seen && !UI.drawing) { seen = n; UI.render(false); } seen = n; } else seen = ''; return r; }; }
})();
