/* Idlewick: your fish pots (Fishing 30; programme step 10b, 25 Dec 2026; tests/gathering-places.cjs). Three pots, and you say which
   water each one goes in: the shallows, the weed beds from 60 or deep water from 85. The deeper it is the better the fish
   and the more the pot has room for; a fish finds its way in every minute, by the game's clock, away too. A full basket is a mix of the three best fish you could
   catch in that water, for half the Fishing XP. Emptying them leaves them where they are. Saved in S.depth.pots
   ([{ w, at } or null] x 3); nothing in a forecast. The pot itself is made in Crafting and spent when it first goes in;
   taking it out gives it back. Before this they were three chips for six small fish each (30 Nov 2026). */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, ST = Q.standing;
if (!ST || !Q.depthSys || !Q.depthState) return;
const MIN = 60000, nm = id => (D.ITEMS[id] || {}).name || id, lc = s => String(s).toLowerCase(), fmt = Q.fmt || String, GT = () => (S() && +S().gameTime) || 0;
const has = l => l.filter(id => D.NODE && D.NODE['fish:' + id]);
const P = D.POT = { max: 3, xp: .5, best: 3, water: {
  shallow: { name: 'The shallows', lvl: 30, every: MIN, cap: 120, fish: has(['shrimp', 'minnow', 'sardine', 'perch', 'herring', 'trout', 'bream', 'mackerel']) },
  weed: { name: 'The weed beds', lvl: 60, every: MIN, cap: 240, fish: has(['carp', 'pike', 'lobster', 'catfish', 'char', 'grayling', 'bogpuffer', 'bogray']) },
  deep: { name: 'Deep water', lvl: 85, every: MIN, cap: 480, fish: has(['tuna', 'swordfish', 'monkfish', 'shark', 'anglerfish', 'basaltjaw', 'stormray', 'voideel', 'ghostfin']) } } };
const W = P.water, on = () => !!S() && Q.depthSys('fishing', 'pots');
const pots = () => { const z = Q.depthState(); if (!Array.isArray(z.pots) || z.pots.length !== P.max) { const L = Array.isArray(z.pots) ? z.pots.filter(Boolean) : []; z.pots = Array.from({ length: P.max }, (_, i) => L[i] || null); } return z.pots; };
Q.pots = () => pots();
(Q.saveChecks = Q.saveChecks || []).push(st => { const z = st.depth; if (!z || typeof z !== 'object') return; const L = Array.isArray(z.pots) ? z.pots : [];
  /* a pot from when each stood at one fish's spot: they were all small-fish spots, so it's in the shallows now */
  z.pots = Array.from({ length: P.max }, (_, i) => { const p = L[i]; if (!p || typeof p !== 'object') return null; const w = W[p.w] ? p.w : p.spot ? 'shallow' : null; return w && Number.isFinite(+p.at) ? { w, at: +p.at } : null; }); });
/* what lives in a water that you could catch: the best three */
Q.potFish = w => (W[w] ? W[w].fish : []).map(id => D.NODE['fish:' + id]).filter(n => n.lvl <= Q.lvl('fishing') && (!Q.nodeHere || Q.nodeHere(n))).sort((a, b) => b.lvl - a.lvl).slice(0, P.best);
Q.potReady = p => (p && W[p.w] ? Math.min(W[p.w].cap, Math.max(0, Math.floor((GT() - p.at) / W[p.w].every))) : 0);
Q.potOpen = w => on() && !!W[w] && Q.lvl('fishing') >= W[w].lvl;
/* tip one out: the fish, half the XP of catching them, and it goes on filling where it is */
const tip = p => { const n = Q.potReady(p), F = n ? Q.potFish(p.w) : []; if (!n || !F.length) return {}; const got = {}; let xp = 0;
  F.forEach((f, i) => { const k = Math.floor(n / F.length) + (i < n % F.length ? 1 : 0); if (!k) return; got[f.item] = (got[f.item] || 0) + k; xp += f.xp * k * P.xp; });
  for (const [id, k] of Object.entries(got)) Q.grant(id, k); Q.addXp('fishing', xp); Q.qev && Q.qev('potfish', '*', n); p.at = n >= W[p.w].cap ? GT() : p.at + n * W[p.w].every; return got; };
const words = got => { const L = Object.entries(got).map(([id, n]) => `${fmt(n)} ${lc(nm(id)).replace(/^raw /, '')}`); return L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} and ${L[L.length - 1]}`; };
Q.potsReady = () => pots().reduce((t, p) => t + (p ? Q.potReady(p) : 0), 0);
Q.potCollect = () => on() && Q.potsReady() > 0 && ST.atomic(() => { const got = {}; for (const p of pots()) if (p) for (const [id, n] of Object.entries(tip(p))) got[id] = (got[id] || 0) + n; ST.say(`Out of your pots: ${words(got)}.`); return got; });
/* put pot i in a water, move it, or take it out ('') */
Q.potWhy = (i, w) => { const p = pots()[i]; if (w && !Q.potOpen(w)) return `Needs Fishing ${W[w] ? W[w].lvl : 1}`; return !p && w && Q.have('fish_pot') < 1 ? 'Make a fish pot in Crafting first' : ''; };
Q.potSet = (i, w) => { i = +i; if (!on() || !(i >= 0 && i < P.max) || (w && !W[w])) return false; const p = pots()[i]; if ((p ? p.w : '') === (w || '')) return false; const why = Q.potWhy(i, w); if (why) { Q.toast && Q.toast(why, true); return false; }
  return ST.atomic(() => { const L = pots(), was = L[i]; if (was) { const got = tip(was); if (Object.keys(got).length) ST.say(`There were ${words(got)} in the pot.`); } if (!w) { L[i] = null; Q.grant('fish_pot', 1); return true; }
    if (!was) Q.take('fish_pot', 1); L[i] = { w, at: GT() }; Q.depthUse && Q.depthUse('fishing', 'pots'); return true; }); };

/* ---------- the page ---------- */
if (!UI.V || typeof document === 'undefined' || !ST.tab) return;
const esc = Q.esc, A = Q.pixelArt, ART = () => A && A.POTS, ORD = ['First pot', 'Second pot', 'Third pot'];
const sel = () => { const v = UI.tab.potAt; return v >= 0 && v < P.max ? +v : Math.max(0, pots().findIndex(p => !p)); };
const subOf = i => { const p = pots()[i]; if (!p) return 'On the quay'; const n = Q.potReady(p); return n >= W[p.w].cap ? `Full, ${n} fish` : `${n} of ${W[p.w].cap} fish`; };
UI.B = UI.B || {}; UI.B.potsub = (el, i) => { const t = subOf(+i); if (el.textContent !== t) el.textContent = t; };
const goSay = () => { const n = Q.potsReady(); return n ? `Empty the pots (${fmt(n)} fish)` : 'Empty the pots'; };
UI.B.potgo = el => { const t = goSay(); if (el.textContent !== t) el.textContent = t; const b = el.closest('button'), off = !Q.potsReady(); if (b && b.disabled !== off) b.disabled = off; };
const hours = ms => { const h = ms / 3600000; return `${Number.isInteger(h) ? h : String(h).replace('.5', '½')} hours`; };
/* each has its own place along the quay, on its own rope, as deep as you sent it */
const X = [18, 50, 82], sceneHtml = () => { const a = ART(), b = a.scene(), cur = sel(), spots = pots().map((p, i) => { const up = a.at[p ? p.w : 'bank'], im = a.pot(p ? Math.min(3, Math.ceil(Q.potReady(p) / W[p.w].cap * 3)) : 0), rope = p ? `<i class="pt-rope" style="height:${a.deck - up - im.h + 16}px" aria-hidden="true"></i>` : '';
    return ST.spot({ act: 'potpick', i, at: `left:${X[i]}%;bottom:${up}px`, pic: rope + ST.img(im.url, im.w, im.h), sign: ORD[i], sub: subOf(i), bind: 'potsub:' + i, on: cur === i, cls: 'pt-pot', name: `${ORD[i]}, ${p ? W[p.w].name.toLowerCase() : 'on the quay'}, ${subOf(i)}` }); });
  return ST.scene({ id: 'pots', url: b.url, w: b.w, h: b.h, spots }); };
const known = n => !Q.itemDiscovered || Q.itemDiscovered(n.item);
const cards = i => { const p = pots()[i], a = ART(); return Object.entries(W).map(([w, X]) => { const shut = !Q.potOpen(w), F = Q.potFish(w), names = F.filter(known).map(n => lc(nm(n.item)).replace(/^raw /, '')), im = a.card(w);
  const line = shut ? `Opens at Fishing ${X.lvl}.` : `${names.length ? `${names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`}. `.replace(/^./, c => c.toUpperCase()) : ''}Full after ${hours(X.every * X.cap)}, with ${X.cap} in it.`;
  return ST.card({ act: 'potwater', a: w, on: !!p && p.w === w, name: X.name, line, pic: ST.img(im.url, im.w, im.h), off: shut }); }).join(''); };
const side = () => { const i = sel(), p = pots()[i], held = Q.have('fish_pot'); return `<h2>${ORD[i]}</h2><p class="stand-say">${p ? 'The pot stays where it is and carries on filling, whatever you’re doing.' : held ? 'This pot is on the quay. Which water should you put it in?' : 'You need another fish pot first.'}</p>${!p && !held ? `<div class="recipe-ingredients">${UI.needTile('fish_pot', 1, { live: true })}</div>` : ''}<div class="stand-cards">${cards(i)}</div>${p ? '<button class="btn sm" data-do="potwater" data-a="">Take the pot out</button>' : ''}`; };
ST.tab({ skill: 'fishing', id: 'pots', sys: 'pots', label: 'Your pots', icon: 'fish', first: ['Fishing', 'fishing'], first2: 'Fish with bait once first', page: () => { if (!ART()) return '';
  return ST.page({ id: 'pots', title: 'Your pots', line: 'Fish find their own way in. Come back and empty them whenever you like.', scene: sceneHtml(), side: side(), foot: `<div class="stand-foot"><button class="btn primary" data-do="potempty" ${Q.potsReady() ? '' : 'disabled'}><span data-b="potgo">${goSay()}</span></button></div>` }); } });
Object.assign(UI.DO, {
  potpick: i => { UI.tab.potAt = +i; Q.sfx && Q.sfx('tab'); UI.render(false); },
  potwater: w => { const i = sel(); if (Q.potSet(i, w)) { UI.tab.potAt = i; Q.sfx && Q.sfx('wood'); UI.render(false); } },
  potempty: () => { if (Q.potCollect()) { Q.sfx && Q.sfx('fish'); UI.render(false); } },
});
/* while there's something in them, Fishing's own page says so in one quiet line */
if (UI.depthBlock) { const b0 = UI.depthBlock; UI.depthBlock = (sk, key, o = {}) => { const h = b0(sk, key, o); if (sk !== 'fishing' || !on() || o.part === 'choices' || !Q.potsReady()) return h; const line = `<button class="btn sm pt-line" data-do="crossview" data-a="fishing" data-b="pots">${fmt(Q.potsReady())} fish in your pots</button>`, r = h.indexOf('<div class="dp-row">'); return r > 0 ? h.slice(0, r + 20) + line + h.slice(r + 20) : h; }; }
})();
