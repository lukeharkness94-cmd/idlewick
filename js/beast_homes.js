/* Idlewick: where the beasts live and which of them go out for you (programme step 10e; owner, 25 Dec 2026: "Who goes
   out"). Beasts of a kind live together: small ones in the burrows, winged ones on the crag, spirits in the warm pools,
   hoofed ones in the meadow and fierce ones in the den. The burrows are there from the start; the others are built once,
   from the level of the first beast that lives there, and until then everybody shares the burrows. One beast from each
   home goes out for you, two from Beastmastery 40 and three from 70: you say which, and any place you haven't filled goes
   to the most experienced beast at home, so none is ever wasted. Each brings back its own thing every half an hour of game
   time (D.BEAST_FIND), away too, and keeps up to six hours of it until you collect. A companion is with you, so it doesn't
   go out, and the beasts nobody captures (eggs, bonds, gifts) stay close to home. Farm animals and beasts are one yard: the
   same row of tabs over both (UI.yardStrip) and one button that collects the lot. Saved in S.homes ({ built: [home ids],
   pick: { home: [beasts you chose, oldest first] }, at: { beast: when it last came back empty-handed } }); nothing in a
   forecast. Rules first; the page needs a browser. tests/sailing-beasts.cjs. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S;
if (!D.PETS || !D.MYTHS) return;
D.HOMES = [
  { id: 'burrows', kind: 'small', name: 'Burrows', lvl: 1, k: 6, feet: [24, 104], line: 'Small beasts live in the hedge bank. One hole has a front door, and nobody’s seen who fitted it.' },
  { id: 'crag', kind: 'winged', name: 'The crag', lvl: 17, k: 4, feet: [24, 104], cost: { coins: 1500, plank_oak: 15, bar_iron: 6 }, line: 'Winged beasts nest up here, on whatever they could carry. Cold Edge would like its weathercock back.' },
  { id: 'pools', kind: 'spirit', name: 'Warm pools', lvl: 24, k: 4, feet: [16, 56], cost: { coins: 3000, plank_willow: 15 }, line: 'Spirits like the water hot. The mountain does that for nothing, and people still leave their towels.' },
  { id: 'meadow', kind: 'hoofed', name: 'The meadow', lvl: 27, k: 4, feet: [24, 104], cost: { coins: 4000, plank_willow: 25, string: 10 }, line: 'Hoofed beasts live here. The Highstairs farrier came once and won’t be coming again.' },
  { id: 'den', kind: 'fierce', name: 'The den', lvl: 57, k: 4, feet: [20, 72], cost: { coins: 25000, plank_yew: 30, bar_mithril: 10 }, line: 'The King kept his dogs here. The brass plate over the third arch says Trevor.' }];
const HOME = D.HOME = Object.fromEntries(D.HOMES.map(h => [h.id, h])), BY_KIND = Object.fromEntries(D.HOMES.map(h => [h.kind, h.id]));
/* what each brings back in half an hour (a companion's numbers never change with the bond; these don't either) */
D.BEAST_FIND = {
  thimblefox: ['string', 4], bellhare: ['crop_goldleaf', 1], candletoad: ['tallow', 4], tideglass: ['ore_quartz', 4], hearth_hare: ['crop_oats', 6], glassback: ['ore_jet', 3], moon_hare: ['ore_silver', 2], moonpearl_seal: ['raw_lobster', 3],
  cockatrice: ['feather', 12], prismkite: ['gem_sapphire', 1], storm_pegasus: ['raw_venison', 6], firebird: ['gem_ruby', 1], thunderbird: ['raw_mutton', 15], eclipse_roc: ['gem_diamond', 1],
  chimehorn: ['ore_iron', 4], kelpie: ['raw_tuna', 5], mirelight_stag: ['log_willow', 8], nimbusgrazer: ['wool', 10], kirin: ['antler', 8], twilight_unicorn: ['crop_sunbloom', 3], star_stag: ['log_magic', 2], celestial_unicorn: ['crop_starfruit', 2],
  will_o_wisp: ['shard_frost', 6], fire_salamander: ['ore_coal', 5], phoenix_hen: ['shard_fire', 20], sun_phoenix: ['ore_gold', 6],
  cinder_basilisk: ['bogscale', 2], griffin: ['raw_beef', 8], sphinx_cub: ['gem_emerald', 2], kraken_calf: ['raw_shark', 4] };
/* the ones nobody captures: where they'd rather be */
const CLOSE = { bubbles: 'pools', toast: 'pools', whiskers: 'pools', cinder: 'pools', bill: 'pools', bogwisp: 'pools', stormchick: 'crag', bond_owl: 'crag', acorn: 'meadow', bond_boar: 'meadow', nugget: 'den', frostling: 'den', wyrmling: 'den', hollowling: 'den', bond_wolf: 'den', bond_bear: 'den' };
Q.PEN_MS = 30 * 60000; Q.PEN_CAP = 12;
D.HOME_SLOTS = [1, 40, 70];
const GT = () => (S() && +S().gameTime) || 0, rec = v => !!v && typeof v === 'object' && !Array.isArray(v), blank = () => ({ built: [], pick: {}, at: {} });
const H = () => (rec(S().homes) ? S().homes : (S().homes = blank()));
const mythOf = id => { const p = D.PET[id]; return p && p.myth ? D.MYTH ? D.MYTH[p.myth] : D.MYTHS.find(m => m.id === p.myth) : null; };
const with1 = id => S().pets.active === id || (Q.secondPet ? Q.secondPet() === id : false);
/* the home a beast belongs in, and the one it's in */
Q.homeFor = id => { const m = mythOf(id); return (m && BY_KIND[m.kind]) || CLOSE[id] || 'burrows'; };
Q.homeBuilt = h => !!HOME[h] && (!HOME[h].cost || H().built.includes(h));
Q.homeOf = id => { const h = Q.homeFor(id); return Q.homeBuilt(h) ? h : 'burrows'; };
Q.homeBeasts = h => D.PETS.filter(p => S().pets.owned[p.id] && Q.homeOf(p.id) === h).map(p => p.id);
Q.homeSlots = () => D.HOME_SLOTS.filter(l => Q.lvl('beastmastery') >= l).length;
Q.beastFind = id => { const m = mythOf(id), f = m && D.BEAST_FIND[m.id]; return f && D.ITEMS[f[0]] ? { item: f[0], n: f[1] } : null; };
/* who goes out from a home: the ones you chose, the newest choice kept when there are too many, then the most experienced */
Q.homeOut = h => { if (!Q.homeBuilt(h)) return []; const can = Q.homeBeasts(h).filter(id => Q.beastFind(id) && !with1(id)), n = Q.homeSlots(), picks = (H().pick[h] || []).filter(id => can.includes(id)).slice(-n);
  const rest = can.filter(id => !picks.includes(id)).sort((a, b) => mythOf(b).bl - mythOf(a).bl); return [...picks, ...rest].slice(0, n); };
Q.goesOut = id => Q.homeOut(Q.homeOf(id)).includes(id);
Q.beastReady = id => { const at = H().at[id]; return Number.isFinite(at) && Q.beastFind(id) ? Math.max(0, Math.min(Q.PEN_CAP, Math.floor((GT() - at) / Q.PEN_MS))) : 0; };
Q.homeReady = h => Q.homeOut(h).reduce((n, id) => n + Q.beastReady(id) * Q.beastFind(id).n, 0);
/* take what one has brought back; the half hour it's in the middle of carries on unless it was full */
const empty = id => { const n = Q.beastReady(id), f = Q.beastFind(id), at = H().at; if (!n) return 0; at[id] = n >= Q.PEN_CAP ? GT() : at[id] + n * Q.PEN_MS; Q.give(f.item, n * f.n); return n * f.n; };
/* start the clock for anyone who has just started going out, and bring in what somebody had when they stopped */
const settle = () => { if (!S() || !S().pets || Q.forecasting) return; const h = H(), out = Q.skillUnlocked('beastmastery') ? D.HOMES.flatMap(x => Q.homeOut(x.id)) : [];
  for (const id of Object.keys(h.at)) if (!out.includes(id)) { empty(id); delete h.at[id]; } for (const id of out) if (!Number.isFinite(h.at[id])) h.at[id] = GT(); };
Q.settleHomes = settle;
{ const w0 = Q.advanceWorld; let wait = 0; if (w0) Q.advanceWorld = dt => { const r = w0(dt); if (!Q.forecasting && (wait += dt || 0) >= (Q.sim && Q.sim.on ? 60000 : 1000)) { wait = 0; settle(); } return r; }; }
const keep = (fn, sorry) => { if (Q.standing) return Q.standing.atomic(fn, sorry); return fn(); };
/* whose place it would take: the last one there you didn't choose, else the one you chose longest ago */
Q.outInstead = id => { const h = Q.homeOf(id), now = Q.homeOut(h); if (now.includes(id) || now.length < Q.homeSlots()) return null; const picks = H().pick[h] || []; return [...now].reverse().find(x => !picks.includes(x)) || now[0]; };
Q.sendOut = id => { if (!S().pets.owned[id] || !Q.beastFind(id) || Q.homeFor(id) !== Q.homeOf(id) || Q.goesOut(id)) return false;
  return keep(() => { settle(); if (S().pets.active === id) Q.setPet(null); else if (Q.secondPet && Q.secondPet() === id) Q.setPet2(null);
    const h = Q.homeOf(id), off = Q.outInstead(id); H().pick[h] = [...(H().pick[h] || []).filter(x => x !== off && x !== id && S().pets.owned[x]), id]; settle(); return true; }); };
/* a home, built once: { why } when it can't be yet */
Q.homeWhy = h => { const x = HOME[h]; return !x || Q.homeBuilt(h) ? 'This home is already built.' : Q.lvl('beastmastery') < x.lvl ? `Opens at Beastmastery ${x.lvl}` : Q.buildReason ? Q.buildReason(x.cost) : ''; };
Q.buildHome = h => { if (Q.homeWhy(h) || !Q.buildPay) return false; const ok = Q.buildPay(HOME[h].cost, () => { H().built.push(h); }); if (!ok) return false; settle(); Q.sfx && Q.sfx('build'); Q.log && Q.log(`${HOME[h].name} is ready, and they’ve moved in already.`, 'quest'); return true; };
Q.homesReady = () => (Q.skillUnlocked('beastmastery') ? D.HOMES.reduce((n, h) => n + Q.homeReady(h.id), 0) : 0);
/* everything in the yard: the farm's animals and whatever the beasts found */
Q.yardReady = () => { let n = 0; if (Q.skillUnlocked('farming')) for (const a of S().farm.animals) n += (a && a.stored) || 0; return n + Q.homesReady(); };
Q.yardCollect = () => { if (!Q.yardReady()) return 0; return keep(() => { let n = 0; if (Q.skillUnlocked('farming')) S().farm.animals.forEach((a, i) => { n += Q.collect(i) || 0; }); if (Q.skillUnlocked('beastmastery')) for (const h of D.HOMES) for (const id of Q.homeOut(h.id)) n += empty(id); return n; }) || 0; };
/* a save from before there were homes: every kind you have already has somewhere to live, and what was waiting in the old
   pens goes to the bank */
const OLD = { small: ['down', 1], winged: ['feather', 3], hoofed: ['wool', 1], spirit: ['rune', 3], fierce: ['horn', 1] };
(Q.saveChecks = Q.saveChecks || []).push(st => { const pets = rec(st.pets) && rec(st.pets.owned) ? st.pets : null; if (!pets) return;
  if (st.homes === undefined) { const z = st.homes = blank();
    for (const id of Object.keys(pets.owned)) { const o = pets.owned[id], m = mythOf(id), h = Q.homeFor(id); if (HOME[h].cost && !z.built.includes(h)) z.built.push(h);
      if (o && Number.isFinite(o.penAt) && m && pets.active !== id && pets.second !== id) { const n = Math.max(0, Math.min(12, Math.floor((Date.now() - o.penAt) / Q.PEN_MS))) * OLD[m.kind][1] * (1 + Math.floor(m.tier / 2)); if (n && rec(st.bank)) st.bank[OLD[m.kind][0]] = (+st.bank[OLD[m.kind][0]] || 0) + n; } } }
  for (const o of Object.values(pets.owned)) if (o) delete o.penAt;
  const z = rec(st.homes) ? st.homes : blank(), ids = v => (Array.isArray(v) ? [...new Set(v.filter(x => pets.owned[x] && Q.beastFind(x)))] : []);
  st.homes = { built: D.HOMES.filter(h => h.cost && Array.isArray(z.built) && z.built.includes(h.id)).map(h => h.id), pick: {}, at: {} };
  for (const h of D.HOMES) { const p = ids(rec(z.pick) ? z.pick[h.id] : null).filter(x => Q.homeFor(x) === h.id); if (p.length) st.homes.pick[h.id] = p; }
  for (const [id, t] of Object.entries(rec(z.at) ? z.at : {})) if (pets.owned[id] && Q.beastFind(id) && Number.isFinite(t)) st.homes.at[id] = Math.max(0, Math.min(t, +st.gameTime || 0)); });

/* ================= the page ================= */
const A = Q.pixelArt;
if (!UI.V || !D.BEAST_SPECIES || !A || typeof document === 'undefined') return;
const { esc, ico, fmt } = Q, MAX = 10, lc = s => String(s).toLowerCase(), first = s => s[0].toLowerCase() + s.slice(1);
const nameOf = id => { const o = S().pets.owned[id]; return o && o.evolved && Q.beastSpec && Q.beastSpec(id) ? Q.beastSpec(id).evolution : D.PET[id].name; };
/* "the kirin", "Biscuit": a mythical beast is one of its kind, the rest have names of their own */
const the = id => (mythOf(id) ? 'the ' + lc(nameOf(id)) : nameOf(id));
const lots = f => { const it = D.ITEMS[f.item], n = lc(it.name); return `${f.n} ${Q.countName ? Q.countName(f.n, n) : n}`; };
UI.beastFood = null;
const view = () => (UI.beastMode === 'capture' || UI.beastMode === 'shed') && UI.captureView ? 'capture' : 'yard';
const foodsHeld = () => (Q.foods ? Q.foods() : []).filter(id => Q.have(id) > 0 && D.ITEMS[id] && D.ITEMS[id].heal > 0);
const chosenFood = () => { const f = foodsHeld(); return UI.beastFood && f.includes(UI.beastFood) ? UI.beastFood : f[0] || null; };

/* ---------- the row over the farm's pens and the beasts' homes ---------- */
const penSub = k => { const L = Q.penLayout()[k] || [], n = L.reduce((t, i) => t + (S().farm.animals[i].stored || 0), 0); return n ? `${fmt(n)} ready` : `${L.length} of ${D.PEN_CAP[k]}`; };
const homeSub = h => { const n = Q.homeReady(h), b = Q.homeBeasts(h).length; return !Q.homeBuilt(h) ? (Q.lvl('beastmastery') < HOME[h].lvl ? `Level ${HOME[h].lvl}` : 'Build this home') : n ? `${fmt(n)} ready` : b ? `${b} beast${b === 1 ? '' : 's'}` : 'Nobody yet'; };
UI.B.yardpen = (e, k) => { const t = penSub(+k); if (e.textContent !== t) e.textContent = t; };
UI.B.yardhome = (e, h) => { const t = homeSub(h); if (e.textContent !== t) e.textContent = t; };
const allText = n => (n ? `Collect everything<span class="ya-n"> (${fmt(n)})</span>` : 'Nothing to collect yet');
UI.B.yardall = e => { const n = Q.yardReady(); if (+e.dataset.n !== n) { e.dataset.n = n; e.innerHTML = allText(n); e.disabled = !n; } };
UI.yardStrip = cur => { const tab = (act, a, on, name, sub, bind, lock) => `<button class="btn ${on ? 'on' : ''}" role="tab" aria-selected="${on}" data-do="${act}" data-a="${a}"><b>${esc(name)}</b><small>${lock ? ico('lock') : ''}<span data-b="${bind}">${esc(sub)}</span></small></button>`;
  const pens = Q.skillUnlocked('farming') && Q.penLayout ? Q.penLayout().map((l, k) => tab('farmpen', k, cur === 'pen:' + k, D.PEN_KIND[k].name, penSub(k), 'yardpen:' + k)) : [];
  const homes = Q.skillUnlocked('beastmastery') ? D.HOMES.map(h => tab('homego', h.id, cur === 'home:' + h.id, h.name, homeSub(h.id), 'yardhome:' + h.id, !Q.homeBuilt(h.id) && Q.lvl('beastmastery') < h.lvl)) : [];
  const n = Q.yardReady();
  return `<div class="yard-strip"><div class="yard-tabs" role="tablist" aria-label="Your yard">${pens.join('')}${pens.length && homes.length ? '<i class="yard-gap" aria-hidden="true"></i>' : ''}${homes.join('')}</div><button class="btn yard-all" data-do="yardcollect" data-b="yardall" ${n ? '' : 'disabled'}>${allText(n)}</button></div>`; };

/* ---------- one home ---------- */
const sideUrl = id => { const k = Q.petArtKey ? Q.petArtKey(id) : id; return (A.creatureViewUrl && A.creatureViewUrl(k, 'side')) || (A.hasCreature && A.hasCreature(k) ? A.creatureUrl(k) : ''); };
UI.homePick = null; let shown = null;
const pickHome = () => { const own = D.PETS.filter(p => S().pets.owned[p.id]).map(p => p.id);
  if (UI.beastSelected && UI.beastSelected !== shown && own.includes(UI.beastSelected)) UI.homePick = Q.homeOf(UI.beastSelected);
  if (!HOME[UI.homePick]) UI.homePick = own.length ? Q.homeOf(own.includes(S().pets.active) ? S().pets.active : own[0]) : 'burrows';
  const here = Q.homeBuilt(UI.homePick) ? Q.homeBeasts(UI.homePick) : []; let sel = here.includes(UI.beastSelected) ? UI.beastSelected : null; if (!sel) sel = here.find(id => S().pets.active === id) || Q.homeOut(UI.homePick)[0] || here[0] || null;
  shown = UI.beastSelected = sel; return { home: UI.homePick, here, sel }; };
const stateWord = id => (S().pets.active === id ? 'With you' : Q.secondPet && Q.secondPet() === id ? 'With you too' : Q.goesOut(id) ? 'Goes out for you' : '');
const beastSpot = (id, sel) => { const p = D.PET[id], w = stateWord(id); return `<button type="button" class="stand-spot home-beast ${id === sel ? 'on' : ''} ${w ? 'says' : ''}" data-do="beastselect" data-a="${id}" aria-pressed="${id === sel}" aria-label="${esc(nameOf(id) + (w ? ', ' + first(w) : ''))}"><img src="${sideUrl(id)}" alt="" draggable="false"></button>`; };
/* the names stand over everybody, on a layer of their own, so nobody walking past in front hides one */
const beastSign = (id, sel) => { const w = stateWord(id); return `<span class="stand-sign home-sign ${id === sel ? 'on' : ''} ${w ? 'says' : ''}" data-for="${id}"><b>${esc(nameOf(id))}</b>${w ? `<small>${esc(w)}</small>` : ''}</span>`; };
/* the drill queue: three pips (a drill running, queued, or a free place) and the time left on the one running */
const drillRow = id => { const q = Q.beastDrills(id), max = Q.DRILL.max; return `<p class="rs-drills" aria-label="${q.length} of ${max} drills queued"><span class="rs-pips" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<i class="${i === 0 && q.length ? 'run' : i < q.length ? 'on' : ''}"></i>`).join('')}</span>${q.length ? `Drill done in <span data-drill-end="${q[0].ends}">${Q.fmtTime(Math.max(0, q[0].ends - GT()))}</span>` : 'Ten minutes each, three in a row'}</p>`; };
const drillHtml = id => { if (Q.petLevel(id) >= MAX) return ''; const f = foodsHeld(), food = chosenFood(), t = Q.beastTraining(id, food), nm = food ? lc(D.ITEMS[food].name) : '';
  const pick = f.length > 1 ? UI.dropdown({ id: 'beastfood', label: 'Food', value: food, act: 'beastfood', options: f.slice(0, 12).map(k => ({ value: k, label: D.ITEMS[k].name, note: `${fmt(Q.have(k))} in hand` })) }) : f.length ? `<span class="hb-food">Food: <b>${esc(D.ITEMS[food].name)}</b></span>` : '';
  return `<div class="stand-do hb-drill">${pick}<button class="btn primary" data-do="beastfeed" data-a="${id}" ${t.ok ? '' : `disabled`}>${t.ok ? `Drill with ${esc(nm)}, +${t.xp} bond` : esc(t.reason)}</button>${drillRow(id)}</div>`; };
const beastSide = id => { const p = D.PET[id], o = S().pets.owned[id], lv = Q.petLevel(id), next = D.BOND_XP[lv] || D.BOND_XP[MAX - 1], base = D.BOND_XP[lv - 1], pct = lv >= MAX ? 100 : Math.max(0, Math.min(100, 100 * (o.bondXp - base) / (next - base)));
  const active = S().pets.active === id, second = !!(Q.secondPet && Q.secondPet() === id), find = Q.beastFind(id), home = Q.homeFor(id), housed = Q.homeOf(id) === home, out = Q.goesOut(id), job = Q.beastJob && Q.beastJob(id), cur = S().pets.active, cards = [];
  if (find && housed) { const off = !out && Q.outInstead(id), it = D.ITEMS[find.item];
    cards.push(Q.standing.card({ act: 'beastout', a: id, on: out, name: out ? 'Goes out for you' : `Send ${esc(D.PET[id].name)} out`, pic: A.hasItemBig && A.hasItemBig(find.item) ? Q.artImage('item', find.item, 64) : Q.itemIco(it), line: out ? `It brings back ${lots(find)} every half hour.` : `It’d bring back ${lots(find)} every half hour${off ? `, in ${esc(the(off))}’s place` : active || second ? ' instead of coming with you' : ''}.` })); }
  cards.push(Q.standing.card({ act: active ? 'returnpet' : 'setpet', a: id, on: active, name: active ? `${esc(D.PET[id].name)} is with you` : `Take ${esc(D.PET[id].name)} with you`, pic: Q.petSprite(D.PET[id], 64), html: active ? `Pick this again to leave ${esc(D.PET[id].name)} at home.` : job && cur && cur !== id && Q.beastCompare ? Q.beastCompare(id) : cur && cur !== id && D.PET[cur] ? `It comes along instead of ${esc(the(cur))}.` : 'It comes along and helps with whatever you’re doing.' }));
  if (!active && cur && Q.secondSlotOpen && Q.secondSlotOpen()) cards.push(Q.standing.card({ act: 'setpet2', a: second ? '' : id, on: second, name: second ? `${esc(D.PET[id].name)} is with you too` : `Take ${esc(D.PET[id].name)} along as well`, pic: Q.petSprite(D.PET[id], 64), line: second ? `Pick this again to leave ${esc(D.PET[id].name)} at home.` : `Its bonus counts as well as ${the(cur)}’s.` }));
  const stay = !find ? 'It stays close to home and doesn’t go out looking for things.' : !housed ? `It’s sharing the burrows until ${first(HOME[home].name).replace(/^warm/, 'the warm')} ${home === 'pools' ? 'are' : 'is'} built, and it won’t go out from there.` : '';
  return `<div class="hb-head"><button class="lr-portrait rs-art hearth-spot lw-poke" data-poke="beast" data-do="poke" data-a="beast" data-b="${id}" aria-label="Pat ${esc(p.name)}" data-tip="text:${esc('Pat ' + p.name + (p.lore ? '. ' + p.lore : ''))}">${Q.petSprite(p, 64)}</button><div class="hb-who"><h2>${esc(nameOf(id))}</h2><span class="hb-bond" data-tip="text:${esc(lv >= MAX ? 'You two are as close as it gets.' : `Its bonus grows at bond 2, 4, 6 and 8, and at 10 it changes shape. ${fmt(o.bondXp)} of ${fmt(next)} bond XP.`)}">Bond ${lv} of ${MAX}${job ? ', ' + esc(lc(job.role)) : ''}</span><span class="bar" role="progressbar" aria-label="Bond" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></span></div></div>
    <p class="stand-say">${esc(Q.beastPassiveText(id))}${stay ? ' ' + esc(stay) : ''}</p><div class="stand-cards">${cards.join('')}</div>${drillHtml(id)}`; };
/* before the first beast (owner, 21 Dec 2026): the newest beasts the hero could try for now, each a card that picks it in
   Capture without starting a try; unnamed until tried, like Capture's own cards */
const firstTries = () => { const L = Q.lvl('beastmastery'), C = D.CAPTURE_KINDS || {}, ms = D.MYTHS.filter(m => m.bl <= L).sort((a, b) => b.bl - a.bl).slice(0, 3).reverse();
  return ms.map(m => { const seen = Q.mythSeen && Q.mythSeen(m.id), need = Q.captureNeed ? Q.captureNeed(m.id) : ''; return `<button type="button" class="illustrated-card stand-card home-try" data-do="capturepick" data-a="${m.id}"><span class="stand-art">${Q.artImage('creature', m.id, 64, '', seen ? m.name : '')}</span><span class="stand-words"><b>${seen ? esc(m.name) : '???'}</b><small>Level ${m.bl}. ${need ? esc(need.replace(/^Needs ([A-Z].*)$/, (x, c) => 'Needs ' + (Q.aN ? Q.aN(lc(c)) : lc(c)))) : 'Ready to try.'}</small></span></button>`; }).join(''); };
const firstSide = () => `<div class="phead"><h2>Your first companion</h2></div><p class="stand-say">Nobody lives here yet. Catch a beast in Capture and it comes home with you: it’ll go out and find things for you, or come along and help.</p><div class="stand-do"><button class="btn primary" data-do="beastmode" data-a="capture">Open Capture</button></div><div class="stand-cards">${firstTries()}</div>`;
const buildSide = h => { const x = HOME[h], low = Q.lvl('beastmastery') < x.lvl, why = Q.homeWhy(h), who = D.PETS.filter(p => S().pets.owned[p.id] && Q.homeFor(p.id) === h).map(p => p.id), title = first(x.name).replace(/^warm/, 'the warm');
  return `<div class="phead"><h2>Build ${esc(title)}</h2></div><p class="stand-say">${low ? `The first beast that’d live here can be caught at Beastmastery ${x.lvl}.` : who.length ? `${esc(the(who[0]).replace(/^./, c => c.toUpperCase()))}${who.length > 1 ? ` and ${who.length - 1} more are` : ' is'} sharing the burrows. Build this and ${who.length > 1 ? 'they’ll move in' : 'it’ll move in'}${who.some(id => Q.beastFind(id)) ? ` and start going out for you` : ''}.` : 'Whoever you catch for this home moves straight in, and one of them goes out for you.'}</p><div class="stand-do"><div class="recipe-ingredients">${Object.entries(x.cost).filter(([k]) => k !== 'coins').map(([k, n]) => UI.needTile(k, n, { live: true })).join('')}</div><button class="btn primary" data-do="homebuild" data-a="${h}" ${why ? `disabled data-tip="text:${esc(why)}"` : ''}>${low ? esc(why) : `Build for ${UI.money(x.cost.coins)}`}</button></div>`; };
const eggsFoot = () => { const j = S().pets.expedition, hatch = UI.hatcheryHtml ? UI.hatcheryHtml() : ''; return `<div class="home-foot">${hatch}${j && D.PET[j.species] ? `<p class="stand-say"><b>An old trap is out:</b> ${esc(D.PET[j.species].name)}, <span data-beast-due="${j.due}">${Q.fmtTime(Math.max(0, j.due - Date.now()))}</span> left</p>` : ''}<button class="linkish ranch-eggs-link" data-do="eggways">Where eggs come from</button></div>`; };
const yard = () => { if (Q.migrateBeasts && Object.values(S().pets.owned).some(o => !Number.isFinite(o.bondXp))) Q.migrateBeasts(S());
  settle(); const { home, here, sel } = pickHome(), x = HOME[home], built = Q.homeBuilt(home), n = Q.homeSlots(), art = A.HOMES && A.HOMES.scene(home), next = D.HOME_SLOTS.find(l => l > Q.lvl('beastmastery'));
  const go = here.some(id => Q.beastFind(id)) || !here.length ? ` ${['One beast goes out', 'Two beasts go out', 'Three beasts go out'][n - 1]} for you at a time${next ? `, ${['', 'two', 'three'][n]} from level ${next}` : ''}.` : '';
  const none = !Object.keys(S().pets.owned).length;
  return UI.yardStrip('home:' + home) + Q.standing.page({ id: 'home', title: home === 'burrows' ? 'The burrows' : home === 'pools' ? 'The warm pools' : x.name, line: esc(x.line) + (built ? go : ''),
    scene: art ? Q.standing.scene({ id: 'home' + (built ? '' : ' empty'), url: art.url, w: art.w, h: art.h, spots: here.map(id => beastSpot(id, sel)), extra: `<div class="home-signs" aria-hidden="true">${here.map(id => beastSign(id, sel)).join('')}</div>` }) : `<div class="stand-scene">${here.map(id => beastSpot(id, sel)).join('')}</div>`,
    foot: eggsFoot(), side: !built ? buildSide(home) : sel ? beastSide(sel) : none ? firstSide() : `<div class="phead"><h2>Nobody’s moved in</h2></div><p class="stand-say">It’s ready for ${lc((D.CAPTURE_KINDS || {})[x.kind] || 'a beast')}. Catch one in Capture and it’ll come straight here.</p><div class="stand-do"><button class="btn" data-do="homecatch" data-a="${home}">See who you could catch</button></div>` }); };
const tabs = v => `<div class="beast-tabs btnrow ranch-tabs" role="tablist">${[['yard', 'The yard'], ['capture', 'Capture']].map(([k, l]) => `<button class="btn ${v === k ? 'on' : ''}" role="tab" aria-selected="${v === k}" data-do="beastmode" data-a="${k}">${l}</button>`).join('')}</div>`;
UI.V.beastmastery = () => { if (!Q.skillUnlocked('beastmastery')) return UI.lockedPage('beastmastery'); if (!Q.standing || !Q.standing.page) return UI.captureView ? UI.captureView() : ''; const v = view(); return tabs(v) + (v === 'capture' ? UI.captureView() : yard()); };

/* ---------- what the buttons do ---------- */
const sel0 = UI.DO.beastselect;
Object.assign(UI.DO, {
  beastmode: a => { UI.beastMode = a === 'capture' || a === 'shed' ? 'capture' : 'beasts'; UI.render(false); },
  beastselect: a => { if (!S().pets.owned[a]) return sel0 && sel0(a); UI.beastSelected = a; UI.homePick = Q.homeOf(a); if (view() !== 'yard') UI.beastMode = 'beasts'; Q.sfx && Q.sfx('tab'); UI.render(false); document.querySelector(`#view .home-beast[data-a="${CSS.escape(a)}"]`)?.focus({ preventScroll: true }); },
  homego: a => { if (!HOME[a]) return; UI.homePick = a; UI.beastSelected = shown = null; UI.beastMode = 'beasts'; if (UI.view === 'beastmastery') UI.render(false); else Q.go('beastmastery'); document.querySelector(`#view [data-do="homego"][data-a="${a}"]`)?.focus({ preventScroll: true }); },
  homebuild: a => { if (Q.buildHome(a)) UI.render(false); },
  homecatch: a => { const m = D.MYTHS.filter(m => BY_KIND[m.kind] === a && m.bl <= Q.lvl('beastmastery')).pop(); if (m && UI.DO.capturepick) UI.DO.capturepick(m.id); else UI.DO.beastmode('capture'); },
  beastout: a => { if (Q.sendOut(a)) { Q.sfx && Q.sfx('tab'); UI.renderHud && UI.renderHud(); UI.render(false); } },
  returnpet: a => { if (S().pets.active !== a) return; Q.setPet(null); if (!Q.save()) Q.setPet(a); UI.renderHud(); UI.render(false); },
  yardcollect: () => { const n = Q.yardCollect(); if (!n) return Q.toast('Nothing to collect yet'); Q.sfx && Q.sfx('gem'); UI.render(false); },
  beastfood: a => { UI.beastFood = a; UI.render(false); } });
/* a pen's tab on the beasts' page opens the farm at that pen */
UI.openPen = k => { UI.farmPen = +k; UI.farmSel = (Q.penLayout()[+k] || [])[0] ?? null; UI.farmMarket = false; Q.go('farming'); UI.estateSection = 'pens'; UI.estateTab = 'animals'; UI.render(false); document.querySelector(`#view [data-do="farmpen"][data-a="${+k}"]`)?.focus({ preventScroll: true }); };
/* feeding: hearts over the beast, and "Drill queued" */
const calm = () => !!(S().settings.reduceFx || document.documentElement.classList.contains('calm') || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches));
const px = v => v / (Q.zoom || 1);
const float = (x, y, text, cls) => { const e = document.createElement('div'); e.className = 'yard-float ' + cls; e.textContent = text; e.style.cssText = `position:fixed;left:${px(x)}px;top:${px(y)}px;z-index:430;pointer-events:none`; document.body.appendChild(e); e.animate([{ transform: 'translate(-50%,0)', opacity: 0 }, { transform: 'translate(-50%,-14px)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-64px)', opacity: 0 }], { duration: 1600, easing: 'ease-out', fill: 'both' }).onfinish = () => e.remove(); };
UI.DO.beastfeed = id => { const food = chosenFood(), t = Q.beastTraining(id, food); if (!t.ok) { Q.toast && Q.toast(t.reason, true); return; }
  const ok = Q.trainBeast(id, food); UI.render(false); if (!ok || calm()) return;
  requestAnimationFrame(() => { const im = document.querySelector(`#view .home-beast[data-a="${CSS.escape(id)}"]>img`); if (!im) return; const r = im.getBoundingClientRect(), x = r.left + r.width / 2; if (Q.personality && Q.personality.hop) Q.personality.hop(im);
    float(x, r.top + r.height * .3, 'Drill queued', 'xp'); for (let i = 0; i < 4; i++) setTimeout(() => float(x + (i - 1.5) * 26, r.top + r.height * .4, '♥', 'heart'), 200 + i * 140); }); };
/* drills count down on game time; the page redraws when one ends (beastmastery.js settles it) */
let ticks = 0; Q.on('ui', () => { if (UI.view !== 'beastmastery' || ++ticks % 4 || view() !== 'yard') return; const now = GT(); document.querySelectorAll('[data-drill-end]').forEach(e => { e.textContent = Q.fmtTime(Math.max(0, +e.dataset.drillEnd - now)); }); });

/* ---------- they wander: each at its real size on the ground, a hero pixel to a home's own scale; still under calm ---------- */
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; };
const life = new Map(), STAY = { wild_kraken_calf: [.8, 92] }; /* the calf is too big for anywhere but the water */
/* a stretch of the ground each: the ones with a name over them are spread out among the rest so the names keep apart */
const laneOf = els => { const out = new Map(), far = els.some(e => STAY[e.dataset.a]) ? .62 : .97, go = els.filter(e => !STAY[e.dataset.a]), n = go.length, slot = Array(n).fill(null), says = go.filter(e => e.matches('.says,.on')), rest = go.filter(e => !e.matches('.says,.on'));
  says.forEach((e, j) => { let k = Math.floor((j + .5) * n / says.length); while (slot[k % n]) k++; slot[k % n] = e; }); for (let k = 0; k < n; k++) if (!slot[k]) slot[k] = rest.shift();
  slot.forEach((e, k) => out.set(e.dataset.a, [.03 + (k + .5) / n * (far - .03), (far - .03) / n * .42])); for (const e of els) if (STAY[e.dataset.a]) out.set(e.dataset.a, [STAY[e.dataset.a][0], 0]); return out; };
const box = () => document.querySelector('#view .stand-scene-home');
const put = (el, st, W) => { const img = el.firstElementChild, s = +(img && img.dataset.realScale) || 0, b = s && Q.spriteBox ? Q.spriteBox(img) : null; if (!b) return false;
  const mid = ((b.x0 + b.x1 + 1) / 2 - b.cw / 2) * s * (st.face < 0 ? -1 : 1), half = (b.x1 - b.x0 + 1) * s / 2, x = Math.max(half + 6, Math.min(W - half - 6, st.x * W));
  el.style.transform = `translate(${Math.round(x - mid)}px,${-Math.round(st.y)}px)`; img.style.marginBottom = -((b.ch - 1 - b.y1) * s) + 'px'; img.style.scale = st.face < 0 ? '-1 1' : ''; el.style.zIndex = 200 - Math.round(st.y);
  const g = el.parentElement.querySelector(`.home-sign[data-for="${CSS.escape(el.dataset.a)}"]`); if (g) { const w = st.gw || (st.gw = g.offsetWidth); g.style.transform = `translate(${Math.round(Math.max(4, Math.min(W - w - 4, x - w / 2)))}px,${-Math.round(st.y + (b.y1 - b.y0 + 1) * s + 6)}px)`; } return true; };
const fit = () => { const sc = box(); if (!sc || !A.HOMES) return; const x = HOME[UI.homePick] || D.HOMES[0], W = sc.clientWidth, els = [...sc.querySelectorAll('.home-beast')], lanes = laneOf(els), short = sc.clientHeight < 440, K = short ? Math.max(3, x.k - (x.k > 4 ? 2 : 1)) : x.k;
  els.forEach((el, i) => { const id = el.dataset.a, img = el.firstElementChild, key = x.id + ':' + id; let st = life.get(key); const lane = lanes.get(id);
    if (!st) { const at = STAY[id], u = at ? at[0] : lane[0], y = at ? at[1] : x.feet[0] + ((i * 37 + 11) % 100) / 100 * (x.feet[1] - x.feet[0]); st = { x: u, y, tx: u, ty: y, wait: 1 + hash(id) * 4, n: 0, face: hash(id + 'f') < .5 ? -1 : 1, stay: !!at }; life.set(key, st); }
    st.lane = lane; st.gw = 0; if (!st.stay && Math.abs(st.tx - lane[0]) > lane[1]) { st.tx = lane[0]; st.wait = Math.min(st.wait, .4); }
    if (Q.realFit) Q.realFit(img, { kind: 'beast', id, heroK: K, maxPx: short ? 190 : 250, maxW: 330, art: Q.petArtKey ? Q.petArtKey(id) : id, view: 'side' });
    if (!put(el, st, W)) img.addEventListener('load', () => put(el, st, W), { once: true }); });
  if (!calm()) wake(); };
let live = null;
const step = sc => dt => { if (!sc.isConnected || live !== sc || calm()) { if (live === sc) live = null; return false; } const x = HOME[UI.homePick] || D.HOMES[0], W = sc.clientWidth; if (!W) return true;
  for (const el of sc.querySelectorAll('.home-beast')) { const id = el.dataset.a, st = life.get(x.id + ':' + id); if (!st || st.stay || el.matches(':hover,:focus-visible')) continue; if (st.wait > 0) { st.wait -= dt; continue; }
    const dx = (st.tx - st.x) * W, dy = st.ty - st.y, d = Math.hypot(dx, dy); if (d < 1) { st.n++; st.tx = st.lane[0] + (hash(id + 'x' + st.n) - .5) * 2 * st.lane[1]; st.ty = x.feet[0] + hash(id + 'y' + st.n) * (x.feet[1] - x.feet[0]); st.wait = 2 + hash(id + 'w' + st.n) * 7; continue; }
    const m = Math.min(d, (22 + hash(id) * 16) * dt); st.x += dx / d * m / W; st.y += dy / d * m; if (Math.abs(dx) > 1) st.face = dx < 0 ? -1 : 1; put(el, st, W); }
  return true; };
const wake = () => { const sc = box(); if (!sc || live === sc || !Q.frame) return; live = sc; Q.frame.add(step(sc)); };
if (UI.render) { const r0 = UI.render; UI.render = function (...a) { const r = r0.apply(this, a); if (UI.view === 'beastmastery') { try { fit(); } catch (e) { console.error('homes', e); } } return r; }; }
/* a click that kept the painting (js/steady.js): the beasts in it carry on from where they were */
if (Q.on) Q.on('steady', () => { if (UI.view === 'beastmastery') { try { fit(); } catch (e) { console.error('homes', e); } } });
/* a name shows while you point at somebody, or reach them by keyboard */
for (const [ev, on] of [['pointerover', 1], ['pointerout', 0], ['focusin', 1], ['focusout', 0]]) document.addEventListener(ev, e => { const el = UI.view === 'beastmastery' && e.target.closest && e.target.closest('.home-beast'), g = el && el.parentElement.querySelector(`.home-sign[data-for="${CSS.escape(el.dataset.a)}"]`); if (g) g.classList.toggle('look', !!on); });
addEventListener('resize', () => { if (UI.view === 'beastmastery') requestAnimationFrame(() => { try { fit(); } catch (e) { /* the next render fits them */ } }); });
})();
