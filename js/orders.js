/* Orders on the Notice board (owner, 24 Dec 2026, step 8 of docs/programme-2026-12-22.md: "Three notes", "New people's orders",
   "Small early orders"): people whose first job you've done ask for things, each in their own words (js/orders_data.js). They
   replace the three daily errands and the one order a skill kept from level 60 or 70.
   One small note at a time until a skill reaches 25, then three. Hand one in and somebody else asks; "Not this one" swaps a note,
   once every five minutes of play. Nothing runs out, nothing resets and there is no streak. Notes are drawn from a shuffled bag,
   so nobody asks for the same thing again until everything open has come round, and never two from one person at once.
   Nobody orders what a shop in reach already sells: an order is always for something you gathered or made.
   Saved in S.orders { slots, bag, n, swap, told }; nothing is drawn or paid in a forecast. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, fmt, ico } = Q;
const MIN = 60000, R = D.ORDER_RULE = { wide: 25 /* a skill at this level opens three notes */, slots: 3, wait: 5 * MIN, value: 1.25 /* the goods' worth, and a quarter on top */, xp: 1 /* the work's XP, once more */, big: { n: 3, coins: 3.4, one: 3 } };
const NOTES = D.ORDER_NOTES || (D.ORDER_NOTES = []), BY = Object.fromEntries(NOTES.map(n => [n.id, n])), DEEDS = D.ORDER_DEEDS || {}, WORDS = D.ORDER_WORDS || {}, WHO = Object.fromEntries((D.FOLK || []).map(f => [f.id, f]));
const quiet = () => !!(Q.forecasting || (Q.sim && Q.sim.on)), GT = () => S().gameTime || 0;
const lvl = sk => Math.max(1, Math.min(99, sk === 'combat' ? Q.combatLvl() - 2 /* a new hero is Combat 3 */ : Q.lvl(sk)));
const hash = (a, b = 0) => { let h = 2166136261 ^ Math.imul(b + 1, 374761393); for (const c of String(a)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1274126177); return (h ^ h >>> 16) >>> 0; };
const st = () => { const s = S(); if (!s.orders || typeof s.orders !== 'object') s.orders = {}; const o = s.orders; if (!Array.isArray(o.slots)) o.slots = []; if (!Array.isArray(o.bag)) o.bag = []; if (!Number.isFinite(o.n)) o.n = 0; return o; };

/* ---------- who asks ---------- */
let jobs = null, seenJobs = 0; const jobsOf = name => { if (seenJobs !== D.QUESTS.length) { seenJobs = D.QUESTS.length; jobs = {}; for (const q of D.QUESTS) if (!q.guild) (jobs[q.giver] = jobs[q.giver] || []).push(q.id); } return jobs[name] || []; };
const doneAny = (name, but) => jobsOf(name).some(id => id !== but && S().q[id] && S().q[id].s === 'done');
/* somebody asks once you've done a job for them. Two people have no jobs of their own: Mother Silt asks once her ledger is found,
   and Coach Marro once you're running laps and have been to Cold Edge */
const KNOWN = { silt: () => !!(S().q.bl_ledger && S().q.bl_ledger.s === 'done'), marro: () => Q.skillUnlocked('athletics') && Q.townUnlocked('ironpeak') };
Q.orderAsks = id => { const f = WHO[id]; return !!f && (KNOWN[id] ? KNOWN[id]() : doneAny(f.n)); };
const writes = new Set(NOTES.map(n => n.who));

/* ---------- what they can ask for ---------- */
const onSale = () => { const s = new Set(); for (const [t, L] of Object.entries(D.SHOPS || {})) if (Q.townUnlocked(t)) for (const i of L) s.add(i);
  for (const l of D.LOCAL_SUPPLIES || []) if (Q.townUnlocked(l.town) && (l.quest ? S().q[l.quest] && S().q[l.quest].s === 'done' : S().projects[l.project])) s.add(l.item); return s; };
const fits = (want, d) => { const p = (D.ORDER_POOLS || {})[want], it = D.ITEMS[d.item]; if (!p || !it) return false; if (p === 'any') return true; if (p === 'food') return it.heal > 0 && it.type === 'food'; return p.test(d.item); };
/* the best few things you make that somebody wants and no shop in reach sells */
const goods = (n, sale = onSale()) => { if (!Q.depthDeliverables || !Q.skillUnlocked(n.sk)) return []; const seen = new Set();
  return Q.depthDeliverables(n.sk, true).filter(d => fits(n.want, d) && !sale.has(d.item) && !seen.has(d.item) && seen.add(d.item)).slice(0, 4); };
const deedOpen = k => k === 'kills' ? !(Q.openingCombatNeed && Q.openingCombatNeed()) && S().stats.kill > 0 : k === 'voyages' ? Q.skillUnlocked('sailing') && Object.values(S().boats || {}).some(Boolean) : Q.skillUnlocked(DEEDS[k].sk);
const deedOf = n => n.want[0] === '#' ? n.want.slice(1) : null;
Q.orderOpen = (n, sale) => Q.orderAsks(n.who) && (deedOf(n) ? !!DEEDS[deedOf(n)] && deedOpen(deedOf(n)) : goods(n, sale).length > 0);

/* ---------- how much, and what it pays: both grow with the skill (owner, 22 Dec 2026: "Grow with your level") ---------- */
const SIZE = { fishing: [8, 40, 15], woodcutting: [8, 40, 15], mining: [8, 40, 20], farming: [2, 8, 20], hunting: [3, 9, 25], cooking: [4, 20, 20], smithing: [4, 20, 20], crafting: [3, 12, 20], carpentry: [4, 20, 25], herbalism: [2, 8, 20], enchanting: [4, 20, 20], exploration: [2, 5, 25] };
const tidy = n => n < 100 ? Math.round(n / 5) * 5 : n < 1000 ? Math.round(n / 10) * 10 : Math.round(n / 50) * 50;
const grow = (a, b, L) => a + (b - a) * (L - 1) / 98, whole = n => Math.max(2, n > 20 ? Math.round(n / 5) * 5 : Math.round(n));
Q.orderPay = (base, L) => tidy(base * (1 + ((L - 1) / 5.5) ** 2));
const deedXp = k => { const best = (list, f) => Math.max(0, ...list.map(f)); /* the XP one of these pays */
  if (k === 'smith') return best((D.RLIST.smithing || []).filter(r => r.lvl <= lvl('smithing') && D.ITEMS[Object.keys(r.out)[0]] && D.ITEMS[Object.keys(r.out)[0]].slot), r => r.xp) * .75; if (k === 'lifts') return best((D.NODES.thieve || []).filter(n => n.lvl <= lvl('thieving') && n.job === 'pick'), n => n.xp || 0);
  if (k === 'studies') return Q.researchXp && D.TECH && D.TECH.field_notes ? Q.researchXp(D.TECH.field_notes) : 60; if (k === 'tries') return 6 * (5 + lvl('beastmastery') * .35); if (k === 'walks') return best((D.RLIST.exploration || []).filter(r => !r.long && r.lvl <= lvl('exploration') && !(Q.recipeGate && Q.recipeGate(r))), r => r.xp);
  if (k === 'laps') return best(Object.values(D.ATH || {}).flatMap(c => c.rows || []).filter(s => s.lvl <= lvl('athletics')), s => s.xp); if (k === 'voyages') return best((D.VOYAGES || []).filter(v => v.lvl <= lvl('sailing')), v => v.xp || 0); return 0; };
Q.orderBig = sk => !!(Q.depthReached && Q.depthReached(sk, 'commission') && D.DEPTH[sk]);
const make = (n, o = {}) => { const s = st(), L = lvl(n.sk), k = deedOf(n), taken = new Set((o.others || []).map(x => x.key)), big = Q.orderBig(n.sk) && hash('big' + n.id, s.n) % R.big.one === 0, base = { id: n.id, who: n.who, sk: n.sk, at: GT(), done: 0 };
  if (big) base.big = 1; const more = big ? R.big.n : 1, over = big ? R.big.coins : 1;
  if (k) { const d = DEEDS[k], c = whole(grow(d.n[0], d.n[1], L) * more); return Object.assign(base, { deed: k, n: c, coins: Math.round(Q.orderPay(25, L) * over), xp: Math.round(c * deedXp(k) * R.xp) }); }
  const all = goods(n), list = all.filter(d => !taken.has(d.item)), pool = list.length ? list : all; if (!pool.length) return null; const d = pool[hash(n.id, s.n) % pool.length], [a, b, pay] = SIZE[n.sk] || [3, 12, 20], few = /^gem_/.test(d.item);
  const acts = (few ? grow(2, 4, L) : grow(a, b, L)) * more, c = whole(acts * d.each), val = (D.ITEMS[d.item].val || 1) * c;
  return Object.assign(base, { key: d.item, n: c, coins: Math.round(val * R.value + Q.orderPay(pay, Math.min(L, d.lvl)) * over) /* easy goods pay as easy goods, whatever your level */, xp: Math.round(c / d.each * d.xp * R.xp) }); };

Q.orderMake = make;

/* ---------- the bag and the board ---------- */
Q.orderRoom = () => D.SKILLS.some(k => S().unlocked[k.id] !== false && Q.skillUnlocked(k.id) && Q.lvl(k.id) >= R.wide) ? R.slots : 1;
/* a quest you've taken that counts one skill's orders (two of the guilds): somebody asks for that next */
const questWants = () => { const s = new Set(); for (const [id, st] of Object.entries(S().q)) if (st && st.s === 'active') { const q = D.QUESTS.find(x => x.id === id); (q ? q.obj : []).forEach((o, i) => { if (o.ev === 'order' && ((st.p || [])[i] || 0) < o.n) s.add(o.key); }); } return s; };
const draw = others => { const s = st(), sale = onSale(), who = new Set(others.map(x => x.who)), sk = new Set(others.map(x => x.sk)), can = new Map(), open = n => { if (!can.has(n.id)) can.set(n.id, !!n && Q.orderOpen(n, sale)); return can.get(n.id); };
  const pick = (strict, list) => { const ok = list.filter(id => BY[id] && !who.has(BY[id].who) && (!strict || !sk.has(BY[id].sk)) && open(BY[id])); return ok.length ? ok[hash('bag', s.n) % ok.length] : null; };
  const want = [...questWants()].filter(k => !sk.has(k)); let id = want.length ? pick(false, NOTES.filter(n => want.includes(n.sk)).map(n => n.id)) : null;
  const past = s.past || [], fresh = l => l.filter(x => !past.includes(x)); if (!id) id = pick(true, fresh(s.bag)) || pick(true, s.bag);
  if (!id) { const now = new Set(others.map(x => x.id)); s.bag = NOTES.filter(n => !now.has(n.id)).map(n => n.id); id = pick(true, fresh(s.bag)) || pick(false, fresh(s.bag)) || pick(false, s.bag) || pick(false, NOTES.map(n => n.id)); }
  if (!id) return null; s.bag = s.bag.filter(x => x !== id); s.past = (s.past || []).concat(id).slice(-8); /* the last few aren't asked again yet */ s.n++; return make(BY[id], { others }); };
const say = (o, q) => { if (Q.notify) Q.notify(Object.assign({ kind: 'info', icon: 'quest', col: '#7fb0d8' }, o)); };
/* the notes on the board now, filling any gap; the first one and the day three open are said once each */
Q.orderSlots = () => { if (!S()) return []; const s = st(); if (quiet()) return s.slots; const room = Q.orderRoom(); let fresh = false;
  s.slots = s.slots.filter(o => BY[o.id] || o.old).slice(0, R.slots);
  while (s.slots.length < room) { const o = draw(s.slots); if (!o) break; s.slots.push(o); fresh = true; }
  if (fresh) { if (!s.told) { s.told = 1; say({ key: 'orders:first', title: 'Somebody’s left you a note', text: `${Q.folkShort(WHO[s.slots[0].who].n)} has pinned a job to the Notice board. Hand the job in there whenever you like.` }); }
    if (room > 1 && s.told < 2 && s.slots.length > 1) { s.told = 2; say({ key: 'orders:three', title: 'More notes on the board', text: 'Three people can ask you for something at the same time now.' }); } }
  return s.slots; };
Q.orderHave = o => o.key ? Math.min(o.n, Q.have(o.key)) : Math.min(o.n, o.done || 0);
Q.orderReady = o => !!o && Q.orderHave(o) >= o.n;
Q.orderSwapWait = () => { const s = st(); return Number.isFinite(s.swap) ? Math.max(0, s.swap + R.wait - GT()) : 0; };
/* counted things: a clean lift, a study, a try at a beast (js/depth.js tells us), and what the game's own events say */
const bump = (k, by = 1) => { if (Q.forecasting || !S() || !S().orders) return; for (const o of st().slots) if (o.deed === k) o.done = Math.min(o.n, (o.done || 0) + by); };
Q.orderTick = (sk, key) => { if (sk === 'thieving' && String(key).startsWith('thieve:')) bump('lifts'); else if (sk === 'research') bump('studies'); else if (sk === 'beastmastery') bump('tries'); };
{ const q0 = Q.qev, EV = { smith: 'smith', walk: 'walks', lap: 'laps', sail: 'voyages' }; Q.qev = (ev, key, n = 1) => { const r = q0(ev, key, n); if (EV[ev]) bump(EV[ev], n); else if (ev === 'kill' && !(Q.isAnimal && Q.isAnimal(key))) bump('kills', n); return r; }; }
/* hand one over: the goods go, the coins and XP come, and somebody else asks, saved together or not at all */
Q.orderHand = i => { if (quiet() || !S()) return false; const s = st(), o = s.slots[i]; if (!Q.orderReady(o)) return false; const before = JSON.parse(JSON.stringify(S())), pay = Q.orderCoins(o), who = WHO[o.who];
  if (o.key && !Q.take(o.key, o.n)) return false; Q.addCoins(pay); if (o.xp && D.SK[o.sk]) Q.addXp(o.sk, o.xp, { raw: true });
  if (S().depth && S().depth.orders && D.DEPTH[o.sk]) S().depth.orders[o.sk] = (S().depth.orders[o.sk] || 0) + 1; Q.qev('order', o.sk);
  { const t = st(); t.slots.splice(i, 1); t.sent = (t.sent || 0) + 1; const nx = draw(t.slots); if (nx) t.slots.splice(i, 0, nx); }
  if (Q.save && Q.save() === false) { Q.S = before; Q.xpAliases && Q.xpAliases(Q.S); Q.fxDirty && Q.fxDirty(); Q.invDirty = true; Q.toast && Q.toast('That couldn’t be saved, so nothing was handed over. Please try again.', true); return false; }
  Q.log && Q.log(`${who.n} paid ${fmt(pay)} coins for an order.`, 'good'); return { who, pay }; };
Q.orderSwap = i => { if (quiet() || Q.orderSwapWait() > 0) return false; const s = st(), o = s.slots[i]; if (!o) return false; const others = s.slots.filter(x => x !== o), nx = draw(others.concat({ id: o.id, who: o.who, sk: null, key: o.key })); if (!nx) return false; s.slots[i] = nx; s.swap = GT(); if (Q.save) Q.save(); return true; };

/* ---------- the words ---------- */
const ONES = 'no one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
Q.numWord = n => n < 20 ? ONES[n] : n < 100 ? TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : '') : fmt(n);
const SAME = /(trout|salmon|mackerel|pike|perch|carp|bream|herring|tuna|fish|grayling|char|flounder|shrimp|cod)$/;
Q.orderThings = id => { if (WORDS[id]) return WORDS[id]; const it = D.ITEMS[id], n = (it ? it.name : id).toLowerCase(); if (/^ore_/.test(id)) return 'lumps of ' + (/^ore_(flint|quartz|amber|jet|jade|bloodstone|moonstone|obsidian|crystal|skyglass|voidstone)$/.test(id) ? n.replace(/ ore$/, '') : n);
  if (SAME.test(n)) return n; return (/staff$/.test(n) ? n.replace(/staff$/, 'staves') : /s$/.test(n) ? n : Q.countName ? Q.countName(5, n) : n + 's'); };
/* one carried over from the old board has no note of its own */
Q.orderSays = o => { const n = BY[o.id], t = n && !o.old ? n.say : o.key ? 'I could do with {n} {things}, if you’ve got the time. Would you bring them to me?' : 'Would you see that I get my {n}? You’d already started when I asked.'; return t.replace('{n}', Q.numWord(o.n)).replace('{things}', o.key ? Q.orderThings(o.key) : ''); };
Q.orderWhat = o => { if (o.key) { const t = Q.orderThings(o.key); return t[0].toUpperCase() + t.slice(1); } const d = DEEDS[o.deed]; const t = o.n === 1 ? d.one : d.many; return t[0].toUpperCase() + t.slice(1); };

/* ---------- the page: three notes (js/notice_board.js shows it) ---------- */
const pic = (o, px = 64) => o.key ? Q.artImage('item', o.key, px, '', D.ITEMS[o.key].name) : Q.artImage('skill', o.sk === 'combat' ? 'melee' : o.sk, px, '', '');
const waitTxt = ms => ms >= MIN ? `${Math.ceil(ms / MIN)}m` : `${Math.max(1, Math.ceil(ms / 1000))}s`;
const card = (o, i) => { const f = WHO[o.who], have = Q.orderHave(o), ready = have >= o.n, wait = Q.orderSwapWait(), what = Q.orderWhat(o), inner = `<span class="on-pic">${pic(o)}</span><span class="on-count"><b>${esc(what)}</b><small><span data-b="orderhave:${i}">${fmt(have)}</span> of ${fmt(o.n)}</small><span class="bar"><i data-b="orderbar:${i}" style="width:${Math.round(100 * have / o.n)}%"></i></span></span>`;
  const want = o.key && UI.needLink ? UI.needLink(o.key, inner, { cls: 'on-want', count: `${fmt(Q.have(o.key))} / ${fmt(o.n)}` }) : `<button type="button" class="on-want need-link nt-go" data-do="orderroute" data-a="${i}" data-tip="text:${esc(D.SK[o.sk] ? D.SK[o.sk].name : 'Combat')}. Click to go there.">${inner}</button>`;
  return `<article class="order-note ${ready ? 'ready' : ''}" data-order="${esc(o.id)}" data-sk="${o.sk}"><div class="on-top"><span class="on-face">${Q.folkPortrait ? Q.folkPortrait(f.n, 128, 'on-f2') + Q.folkPortrait(f.n, 64, 'on-f1') : ''}</span><div><h3>${esc(f.n)}</h3><small>${esc(D.TOWN[f.town].name)}</small>${o.big ? '<span class="on-big" data-tip="text:Three times as much as usual, and paid to match">Big order</span>' : ''}</div></div>
    <p class="on-say">“${esc(Q.orderSays(o))}”</p><div class="on-box">${want}</div><div class="on-pay">${UI.money(Q.orderCoins(o))}${o.xp && D.SK[o.sk] ? `<span>${ico(o.sk)}${fmt(o.xp)} <i class="on-sk">${esc(D.SK[o.sk].name)}</i> XP</span>` : ''}</div>
    <div class="on-acts"><button class="btn ${ready ? 'primary' : ''}" data-do="orderhand" data-a="${i}" ${ready ? '' : 'disabled'}>${o.key ? `Hand over ${esc(Q.nameOr(Q.orderWhat(o).toLowerCase(), 'the goods', 16))}` : 'Claim payment'}</button><button class="btn" data-do="orderswap" data-a="${i}" data-b="${esc(o.id)}" ${wait ? 'disabled' : ''} data-tip="text:Somebody else asks instead. You can do this once every five minutes."><span data-b="orderwait">${wait ? `Again in ${waitTxt(wait)}` : 'Not this job'}</span></button></div></article>`; };
UI.ordersHtml = () => { const L = Q.orderSlots(); if (!L.length) return UI.emptyState('board', 'Nothing on the board but pins.', 'Finish somebody’s first job and they’ll start asking for things here.');
  return `<p class="nb-lede">People you’ve worked for ask for things. Do them in any order, whenever you like.${Q.specCraft && Q.specCraft() ? ` ${Q.specCraftSays()}` : ''}</p><div class="order-notes">${L.map(card).join('')}</div>${Q.orderRoom() < R.slots ? `<p class="nb-none on-wide">${ico('lock')} Three people can ask at once when one of your skills reaches ${R.wide}.</p>` : ''}`; };
UI.B = UI.B || {};
const at = i => st().slots[+i];
UI.B.orderhave = (el, i) => { const o = at(i); if (o) { const t = fmt(Q.orderHave(o)); if (el.textContent !== t) { el.textContent = t; const c = el.closest('.order-note'); if (c && Q.orderReady(o) !== c.classList.contains('ready') && UI.view === 'noticeboard') UI.render(false); } } };
UI.B.orderbar = (el, i) => { const o = at(i); if (o) el.style.width = Math.round(100 * Q.orderHave(o) / o.n) + '%'; };
UI.B.orderwait = el => { const w = Q.orderSwapWait(), t = w ? `Again in ${waitTxt(w)}` : 'Not this job'; if (el.textContent !== t) { el.textContent = t; const b = el.closest('button'); if (b) b.disabled = !!w; } };
Object.assign(UI.DO, {
  orderhand: i => { const o = at(i), r = Q.orderHand(+i); if (!r) return; Q.sfx && Q.sfx('coin'); Q.toast && Q.toast(`${Q.folkShort(r.who.n)}: “${(D.ORDER_THANKS || {})[r.who.id] || 'Thank you.'}”`); UI.renderHud && UI.renderHud(); UI.render(false); },
  orderswap: i => { if (Q.orderSwap(+i)) { Q.sfx && Q.sfx('tab'); UI.render(false); } },
  /* to where it's done, picking nothing up and starting nothing */
  orderroute: i => { const o = at(i); if (!o) return; UI.returnTo = { page: 'noticeboard', label: 'Notice board' }; if (o.deed === 'walks') { const t = S().town; return UI.focusTask('exploration', 'observe_' + t, 'Walks', 'exploration'); } Q.go(o.sk === 'combat' ? 'combat' : D.SK[o.sk].page || o.sk); }
});
/* a skill's page keeps one quiet line for a note that wants its work (js/notice_board.js) */
Q.orderFor = sk => Q.orderSlots().find(o => o.sk === sk) || null;
Q.ordersReady = () => S() ? Q.orderSlots().filter(Q.orderReady).length : 0;
/* a person's first job says that they'll start asking (js/quest_people.js, the quest's card and its hand-in) */
{ const l0 = Q.questLeaves; Q.questLeaves = q => { const out = l0 ? l0(q) : [], f = q && !q.guild && (D.FOLK || []).find(x => x.n === q.giver); if (!f || !writes.has(f.id) || doneAny(f.n, q.id)) return out;
    const n = Q.folkShort(f.n); return out.concat({ ic: ico('quest'), art: Q.artImage ? Q.artImage('icon', 'quest', 64) : ico('quest'), name: `${n}’s orders on the Notice board`, text: `${n} will start asking you for things there.` }); }; }

/* ---------- saves ---------- */
(Q.saveChecks = Q.saveChecks || []).push(s => { delete s.dailyErrands; /* the daily errands went on 24 Dec 2026 */
  const o = s.orders && typeof s.orders === 'object' && !Array.isArray(s.orders) ? s.orders : {}, num = (v, a, b) => Number.isFinite(v) && v >= a && v <= b, good = x => x && typeof x === 'object' && WHO[x.who] && (D.SK[x.sk] || x.sk === 'combat') && num(x.n, 1, 1e5) && num(x.coins, 0, 1e8) && num(x.xp, 0, 1e8) && (x.key ? !!D.ITEMS[x.key] : !!DEEDS[x.deed]);
  let slots = (Array.isArray(o.slots) ? o.slots : []).filter(good).map(x => Object.assign({}, x, { n: Math.round(x.n), done: num(x.done, 0, x.n) ? x.done : 0, at: num(x.at, 0, 1e15) ? x.at : 0 }));
  /* the old board kept one order a skill: the three furthest along move over, so nothing half done is lost */
  const comm = s.depth && s.depth.comm && typeof s.depth.comm === 'object' ? s.depth.comm : {}, old = [];
  for (const [sk, c] of Object.entries(comm)) { if (!c || !['deliver', 'count'].includes(c.type)) continue; delete comm[sk]; const f = (D.FOLK || []).find(x => x.n === c.giver), deed = { thieving: 'lifts', research: 'studies', beastmastery: 'tries' }[sk]; if (!f) continue;
    const have = c.type === 'deliver' ? ((s.inv || {})[c.item] || 0) + ((s.bank || {})[c.item] || 0) : c.done || 0, x = { id: 'old_' + sk, old: 1, who: f.id, sk, n: c.n, coins: c.coins || 0, xp: c.xp || 0, at: 0, done: c.type === 'count' ? c.done || 0 : 0 }; if (c.type === 'deliver') x.key = c.item; else x.deed = deed; if (good(x)) old.push([Math.min(1, have / c.n), x]); }
  if (old.length) slots = slots.concat(old.sort((a, b) => b[0] - a[0]).map(e => e[1]));
  const seen = new Set(); slots = slots.filter(x => !seen.has(x.id) && seen.add(x.id)).slice(0, R.slots);
  s.orders = { slots, bag: (Array.isArray(o.bag) ? o.bag : []).filter(id => BY[id]), n: num(o.n, 0, 1e9) ? Math.floor(o.n) : 0, told: num(o.told, 0, 2) ? o.told : slots.length ? 2 : 0, sent: num(o.sent, 0, 1e9) ? Math.floor(o.sent) : 0 };
  if (Array.isArray(o.past)) s.orders.past = o.past.filter(id => BY[id]).slice(-8); if (num(o.swap, 0, 1e15)) s.orders.swap = o.swap; });
})();
