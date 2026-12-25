/* Idlewick: your mine (Mining 50; programme step 10b; owner, 25 Dec 2026: "Set a plan, it runs"; tests/gathering-places.cjs). Every rock
   you break, whatever it is and wherever you are, digs your own shaft deeper, away too. Each floor it reaches gives a haul
   and is then for something, the same until you change it:
     cart   a cart track: one more ore, of the rock you're at, for every sixty you mine
     side   a side tunnel: a steady trickle of one other ore, whichever you choose
     lamp   lamps along the walls: you see the gems
   A new floor starts as a cart track; making it something else takes planks and bars. Three floors at 50, six at 65, eight at
   80, with a lamp still burning at the bottom. After that the shaft follows a seam, a haul every few hours. Saved in S.mine;
   nothing in a forecast. The page is at the foot; the pictures are js/hand_mine_1.js. It took the place of the deep shaft
   chip (js/depth_gather.js, 30 Nov 2026). */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, ST = Q.standing;
if (!ST || !Q.depthSys) return;
const HOUR = ST.HOUR, nm = id => (D.ITEMS[id] || {}).name || id, lc = s => String(s).toLowerCase(), fmt = Q.fmt || String;
const M = D.MINE = { hours: [1, 1.5, 2, 2.5, 3, 3.3, 3.6, 3.6], open: [50, 50, 50, 65, 65, 65, 80, 80], seam: 3.6, every: 60, gem: 360000, haul: .06, uses: ['cart', 'side', 'lamp'],
  cost: [{ plank_willow: 6, bar_steel: 2 }, { plank_willow: 6, bar_steel: 2 }, { plank_willow: 6, bar_steel: 2 }, { plank_yew: 6, bar_mithril: 3 }, { plank_yew: 6, bar_mithril: 3 }, { plank_yew: 6, bar_mithril: 3 }, { plank_magic: 6, bar_adamant: 3 }, { plank_magic: 6, bar_adamant: 3 }] };
const ORD = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Bottom'];
const on = () => !!S() && Q.depthSys('mining', 'mine'), lvl = () => Q.lvl('mining'), rock = id => D.NODE['mine:' + id], best = () => ST.best('mine');
const blank = () => ({ f: [], g: 0, seam: 0 });
const mine = () => { const s = S(); if (!s.mine || typeof s.mine !== 'object') s.mine = blank(); return s.mine; };
Q.mine = () => (on() ? mine() : null);
const oreOf = f => (f.ore && rock(f.ore) && ST.open('mine').some(n => n.id === f.ore) ? f.ore : (best() || { id: 'copper' }).id);
Q.mineFloorOre = i => { const f = mine().f[i]; return f ? oreOf(f) : null; };
const N = M.hours.length;
/* the next stretch of digging: a floor, or the seam under the last of them; how much work it takes; the level it needs */
Q.mineNext = () => { const z = mine(), i = z.f.length; return i < N ? { floor: i, need: M.hours[i] * HOUR, lvl: M.open[i] } : { floor: null, need: M.seam * HOUR, lvl: 0 }; };
(Q.saveChecks = Q.saveChecks || []).push(st => { const long = st.depth && st.depth.long && st.depth.long.mining; let z = st.mine;
  if (!z || typeof z !== 'object' || Array.isArray(z)) { if (!long) { delete st.mine; return; } z = st.mine = blank(); }
  if (long) { /* the old shaft's hours carry over: every one broken through was three and a half hours of digging */
    if (!Array.isArray(z.f) || !z.f.length) { z.f = []; let h = (Math.max(0, Math.floor(+long.n || 0)) + Math.min(.99, Math.max(0, long.prog / long.need || 0))) * M.seam; while (z.f.length < N && h >= M.hours[z.f.length]) { h -= M.hours[z.f.length]; z.f.push({ use: 'cart', ore: '', c: 0 }); } z.g = Math.min(h, M.seam * .95) * HOUR; if (long.n > 0) z.lamp = true; }
    delete st.depth.long.mining; }
  const num = v => (Number.isFinite(+v) && +v > 0 ? +v : 0);
  z.f = (Array.isArray(z.f) ? z.f : []).slice(0, N).filter(f => f && typeof f === 'object').map(f => ({ use: M.uses.includes(f.use) ? f.use : 'cart', ore: rock(f.ore) ? f.ore : '', c: Math.min(1, num(f.c)) })); z.g = num(z.g); z.seam = Math.floor(num(z.seam)); });
const haulOf = need => { const b = best(); return b ? { item: b.item, n: Math.round(need / b.t * M.haul) } : null; };
Q.mineHaul = () => haulOf(Q.mineNext().need);
const through = z => { const nx = Q.mineNext(), h = haulOf(nx.need), last = nx.floor === N - 1, lamp = last && !z.lamp; z.g = 0; if (h) Q.grant(h.item, h.n); if (D.ITEMS.ore_dust && lvl() >= 80) Q.grant('ore_dust', 5);
  if (nx.floor !== null) z.f.push({ use: 'cart', ore: '', c: 0 }); else z.seam++;
  if (lamp) { z.lamp = true; Q.grant('heir_deep_lamp', 1); }
  Q.depthUse && Q.depthUse('mining', 'mine'); Q.qev && Q.qev('longdone', 'mining'); const got = h ? `${fmt(h.n)} ${lc(nm(h.item))}` : '', where = nx.floor === null ? 'Your shaft opens up another stretch of the seam' : last ? 'Your shaft reaches the bottom' : `Your shaft reaches the ${lc(ORD[nx.floor])} floor`;
  ST.say(`${where}: ${got}${lamp ? `, and ${Q.aN(lc(nm('heir_deep_lamp')))} still burning` : ''}.`, 'quest');
  ST.note({ key: 'dplong:mining', kind: nx.floor === null ? 'info' : 'unlock', icon: 'mining', col: '#f3d58a', title: nx.floor === null ? 'More of the seam' : 'You broke through', text: `${got}${lamp ? `, and ${Q.aN(lc(nm('heir_deep_lamp')))} for the museum` : ''}.${nx.floor === null ? '' : ` ${ORD[nx.floor]} floor: it’s a cart track until you say otherwise.`}`, ttl: 12000, burst: nx.floor !== null }); };
/* one go at a rock: `id` the rock, `work` what it was worth */
Q.mineDig = (id, work) => { if (!on() || Q.forecasting || !(work > 0)) return; const z = mine(), r = rock(id); let news = 0;
  for (const f of z.f) { const o = f.use === 'side' ? rock(oreOf(f)) : r; f.c += f.use === 'lamp' ? work / M.gem : f.use === 'side' ? work / (M.every * o.t) : 1 / M.every;
    while (f.c >= 1) { f.c -= 1; if (f.use === 'lamp') { const g = Q.weighted(D.GEM_WEIGHTS); Q.grant(g); ST.say(`Something glints under the lamps in your mine: ${Q.aN(lc(nm(g)))}.`); } else if (o && o.item) Q.grant(o.item, 1); } }
  const nx = Q.mineNext(); if (lvl() < nx.lvl) return; z.g += work; if (z.g >= nx.need) { through(z); news++; }
  if (news && !ST.quiet()) Q.emit && Q.emit('mine'); };
{ const c0 = Q.depthCycle; if (c0) Q.depthCycle = (a, made, extra) => { const key = a && !Q.forecasting && S() ? ((extra && extra.key) || Q.depthKey(a)) : null; c0(a, made, extra); if (key && made > 0 && key.startsWith('mine:')) Q.mineDig(key.slice(5), ST.work(key)); }; }

/* ---------- your say ---------- */
Q.mineWhy = (i, use) => { const z = mine(), f = z.f[i]; if (!f) return 'You haven’t dug that far yet.'; return f.use === use ? '' : Q.buildReason ? Q.buildReason(M.cost[i]) || '' : ''; };
Q.mineSet = (i, use) => { const f = on() && mine().f[i]; if (!f || !M.uses.includes(use) || f.use === use) return false; const why = Q.mineWhy(i, use); if (why) { Q.toast && Q.toast(why, true); return false; }
  return ST.atomic(() => { const g = mine().f[i]; for (const [id, n] of Object.entries(M.cost[i])) Q.take(id, n); g.use = use; g.c = 0; Q.depthUse && Q.depthUse('mining', 'mine'); return true; }, 'That couldn’t be saved, so nothing was spent.'); };
Q.mineOre = (i, id) => { const f = on() && mine().f[i]; return !!f && (id === 'best' || ST.open('mine').some(n => n.id === id)) && ST.atomic(() => { mine().f[i].ore = id === 'best' ? '' : id; return true; }); };
const spot = () => (Q.act && Q.act.kind === 'mine' ? Q.act.id : (best() || { id: 'copper' }).id);
Q.mineLeft = () => { const nx = Q.mineNext(); return ST.takes(Math.max(0, nx.need - mine().g), 'mine', spot()); };

/* ---------- the page ---------- */
if (!UI.V || typeof document === 'undefined' || !ST.tab) return;
const esc = Q.esc, A = Q.pixelArt, ART = () => A && A.MINE;
const sel = () => { const z = mine(), v = UI.tab.mineAt; return v !== undefined && v !== null && +v <= z.f.length && +v < N ? +v : Math.max(0, z.f.length - 1); };
const useName = { cart: 'Cart track', side: 'Side tunnel', lamp: 'Lamps' };
const digSay = () => { const nx = Q.mineNext(); return lvl() < nx.lvl ? `Level ${nx.lvl}` : `${Math.min(99, Math.floor(mine().g / nx.need * 100))}% dug`; };
const subOf = i => { const z = mine(), f = z.f[i]; return f ? (f.use === 'side' ? `To ${lc(nm(rock(oreOf(f)).item)).replace(/ ore$/, '')}` : useName[f.use]) : i === z.f.length ? digSay() : `Level ${M.open[i]}`; };
UI.B = UI.B || {}; UI.B.minesub = (el, i) => { const t = subOf(+i); if (el.textContent !== t) el.textContent = t; };
const leftSay = () => { const nx = Q.mineNext(), z = mine(); if (lvl() < nx.lvl) return `The rock under here is too hard to dig until Mining ${nx.lvl}.`; const span = ST.span(Q.mineLeft()); return nx.floor === null ? `Another stretch of the seam after about ${span} of mining.` : `${nx.floor === N - 1 ? 'The bottom' : `The ${lc(ORD[nx.floor])} floor`} after about ${span} of mining.`; };
UI.B.mineleft = el => { const t = leftSay(); if (el.textContent !== t) el.textContent = t; };
const oreLook = f => { const n = rock(oreOf(f)); return n ? n.col : '#8b92a0'; };
const sceneHtml = () => { const z = mine(), a = ART(), cur = sel(), b = a.scene(), spots = [];
  for (let i = 0; i < N; i++) { const L = i % 2 === 0, row = i >> 1, f = z.f[i], dig = i === z.f.length, shut = !f && !dig, hard = dig && lvl() < M.open[i];
    const im = f ? a.floor(f.use, L, oreLook(f)) : dig && !hard ? a.dig(L, Math.min(2, Math.floor(z.g / Q.mineNext().need * 3))) : null;
    spots.push(ST.spot({ act: 'minepick', i, at: `${L ? 'right' : 'left'}:calc(50% + ${a.half}px);top:${a.top + row * a.step + (L ? 0 : a.drop)}px`, pic: im ? ST.img(im.url, im.w, im.h) : '', sign: i === N - 1 ? 'The bottom' : `${ORD[i]} floor`, sub: subOf(i), bind: 'minesub:' + i, lock: shut || hard, on: !!f && cur === i, cls: `mn-floor ${L ? 'mn-l' : 'mn-r'} ${shut ? 'mn-shut' : ''} ${dig ? 'mn-dig' : ''}`, name: `${i === N - 1 ? 'The bottom' : `${ORD[i]} floor`}, ${subOf(i)}` })); }
  const depth = a.shaft(Math.min(N, z.f.length + 1)); return ST.scene({ id: 'mine', url: b.url, w: b.w, h: b.h, spots, extra: ST.img(depth.url, depth.w, depth.h, 'mn-shaft') }); };
const perHour = i => { const f = mine().f[i], id = spot(); return f && f.use === 'side' ? rock(oreOf(f)) : rock(id); };
const cards = i => { const f = mine().f[i], a = ART(), side = rock(oreOf(f)), lines = { cart: 'One more ore for every sixty you mine, of whatever rock you’re at.', side: `${nm(side.item)} comes up as well, wherever you’re mining.`, lamp: 'You find a gem by them every few minutes of mining.' };
  return M.uses.map(u => { const im = a.card(u, oreLook(f)); return ST.card({ act: 'mineuse', a: u, on: (UI.tab.mineUse || f.use) === u, name: useName[u], line: lines[u], pic: ST.img(im.url, im.w, im.h) }); }).join(''); };
const oreHtml = i => { const f = mine().f[i], b = best(); if (!UI.dropdown || (UI.tab.mineUse || f.use) !== 'side') return ''; const icon = n => (Q.itemIco ? Q.itemIco(D.ITEMS[n.item]).replace(/data-tip="[^"]*"/, '') : '');
  return `<div class="stand-dd">${UI.dropdown({ id: 'mine-ore', label: 'Tunnel to', value: f.ore && rock(f.ore) ? f.ore : 'best', act: { do: 'mineore', a: String(i) }, options: [{ value: 'best', label: 'Best I can mine', icon: b ? icon(b) : '', note: b ? nm(b.item) : '' }, ...ST.open('mine').map(n => ({ value: n.id, label: nm(n.item).replace(/ ore$/, ''), icon: icon(n), note: `Level ${n.lvl}` }))] })}</div>`; };
/* picking a use shows what it takes; the gold button does it */
const doHtml = i => { const f = mine().f[i], u = UI.tab.mineUse; if (!u || u === f.use) return ''; const why = Q.mineWhy(i, u);
  return `<div class="stand-do"><div class="recipe-ingredients">${Object.entries(M.cost[i]).map(([id, n]) => UI.needTile(id, n, { live: true })).join('')}</div><button class="btn primary" data-do="minefit" data-a="${i}" data-b="${u}" ${why ? 'disabled' : ''}>${{ cart: 'Lay the track', side: 'Dig the tunnel', lamp: 'Hang the lamps' }[u]}</button></div>`; };
const side = () => { const z = mine(), i = sel(), f = z.f[i]; if (!f) return `<h2>Your first floor</h2><p class="stand-say">Keep mining, any rock you like. When the shaft gets deep enough you’ll break into the first floor, and then you can say what it’s for.</p><p class="stand-left" data-b="mineleft">${esc(leftSay())}</p>`;
  return `<h2>${i === N - 1 ? 'The bottom' : `${ORD[i]} floor`}</h2><p class="stand-say">It carries on like this until you say otherwise.</p><div class="stand-cards">${cards(i)}</div>${oreHtml(i)}${doHtml(i)}<p class="stand-left" data-b="mineleft">${esc(leftSay())}</p>`; };
ST.tab({ skill: 'mining', id: 'mine', sys: 'mine', label: 'Your mine', icon: 'ore', first: ['Rocks', 'mining'], page: () => { if (!ART()) return ''; return ST.page({ id: 'mine', title: 'Your mine', line: 'Every rock you mine digs this shaft deeper, whichever it is and wherever you are.', scene: sceneHtml(), side: side() }); } });
Object.assign(UI.DO, {
  minepick: i => { if (!mine().f[+i]) return; UI.tab.mineAt = +i; UI.tab.mineUse = null; Q.sfx && Q.sfx('tab'); UI.render(false); },
  mineuse: u => { const f = mine().f[sel()]; if (!f || !M.uses.includes(u)) return; UI.tab.mineUse = u === f.use ? null : u; Q.sfx && Q.sfx('tab'); UI.render(false); },
  minefit: (i, u) => { if (Q.mineSet(+i, u)) { UI.tab.mineUse = null; Q.sfx && Q.sfx('build'); UI.render(false); } },
  mineore: (i, id) => { if (Q.mineOre(+i, id)) { Q.sfx && Q.sfx('tab'); UI.render(false); } },
});
let seen = ''; const sig = () => { const z = mine(); return z.f.length + ':' + z.seam + ':' + Math.floor(z.g / Q.mineNext().need * 3); };
if (UI.upd) { const u0 = UI.upd; UI.upd = (...a) => { const r = u0(...a); if (UI.view === 'mining' && ST.on('mining') && document.querySelector('.stand-mine')) { const n = sig(); if (seen && n !== seen) { seen = n; UI.render(false); } seen = n; } else seen = ''; return r; }; }
})();
