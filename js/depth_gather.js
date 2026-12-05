/* Idlewick: skill depth, stage 2, batch 1 (owner, 30 Nov 2026; docs/skill-depth.md). The gathering skills' own systems,
   built behind steps js/depth.js already names (a step's `sys`, DQ.depthSys):
     grades     fine and prize fish, logs, ore and crops are kept apart (S.depth.grade[item] = { fine, prize }, never more
                than you hold, pack and bank together); a recipe uses them first and each raises its masterwork chance
                (fine +3 points, prize +8, at most 20)
     bait       Fishing 10: each fish prefers one bait (deterministic from its id); learned after the first catch with a
                bait (S.depth.baitKnown); its favourite +10% double catch and rare finds x1.5, any other +3%; one a catch
     pots       Fishing 30: up to three fish pots at small-fish and shellfish spots, a catch every 10 minutes, up to 6
     poles      Woodcutting 30: coppicing also cuts coppice poles (half the swings), for pots and traps
     long goals Woodcutting 80 and Mining 80: an ancient tree and a deep shaft at your best spot, worked a swing at a time
                over about three hours (S.depth.long), then a big haul, an heirloom the first time, and a bigger one
     thieving   40 notoriety per town (cools off, away too), 50 stolen goods for a fence you have met (atomic sale),
                70 heists: case the town, gather the kit, one roll at the odds shown; big haul or a wanted poster
     farming    50 cross-breeding: two different crops side by side can give a hybrid seed (three real crops with art);
                60 livestock lines: animals raise young that carry a trait down the generations
   Rules: effects only through the depth wrappers; nothing in a forecast (DQ.forecasting); time away rolls like play
   (game time, js/systems.js advanceWorld); rolls use DQ.chance/pick; spends and claims save atomically or roll back. */
(() => {
const DQ = window.DQ, D = DQ.data, S = () => DQ.S;
const UI = DQ.ui || (DQ.ui = {});
const esc = DQ.esc || (s => String(s)), fmt = DQ.fmt || (n => String(n)), ico = DQ.ico || (() => '');
if (!DQ.depthState || !D.DEPTH) return;
const hash = s => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const chance = p => (DQ.chance ? DQ.chance(p) : false);
const lvl = sk => (DQ.lvl ? DQ.lvl(sk) : 1);
const GT = () => (S() && S().gameTime) || 0;
const MIN = 60000, HOUR = 60 * MIN;
const sys = (sk, id) => !!(S() && DQ.depthSys && DQ.depthSys(sk, id));
const silent = () => (DQ.sim && DQ.sim.on) || DQ.forecasting;
const say = (m, k) => { if (!silent() && DQ.log) DQ.log(m, k || 'good'); };
const note = o => { if (!silent() && DQ.notify) DQ.notify(Object.assign({ kind: 'info', sound: false, ttl: 7000 }, o)); };
const nm = id => (D.ITEMS[id] || {}).name || id;
const lc = s => String(s).toLowerCase();
/* the saved state, beside stage 1's in S.depth */
const Z = () => { const z = DQ.depthState(); if (!z.grade || typeof z.grade !== 'object') z.grade = {}; if (!z.baitKnown || typeof z.baitKnown !== 'object') z.baitKnown = {};
  if (!Array.isArray(z.pots)) z.pots = []; if (!z.long || typeof z.long !== 'object') z.long = {}; if (!z.noto || typeof z.noto !== 'object') z.noto = {}; return z; };
DQ.depthGather = Z;
(DQ.saveChecks = DQ.saveChecks || []).push(result => { const z = result.depth; if (!z || typeof z !== 'object') return;
  for (const k of ['grade', 'baitKnown', 'long', 'noto']) if (!z[k] || typeof z[k] !== 'object' || Array.isArray(z[k])) z[k] = {};
  z.pots = Array.isArray(z.pots) ? z.pots.filter(p => p && typeof p === 'object' && D.NODE && D.NODE['fish:' + p.spot] && Number.isFinite(p.at)).slice(0, 3) : [];
  for (const [id, g] of Object.entries(z.grade)) if (!D.ITEMS[id] || !g || typeof g !== 'object') delete z.grade[id]; else { g.fine = Math.max(0, Math.floor(+g.fine || 0)); g.prize = Math.max(0, Math.floor(+g.prize || 0)); }
  if (z.bait != null && !D.ITEMS[z.bait]) z.bait = null;
  if (z.heist && (typeof z.heist !== 'object' || !HEIST_OF[z.heist.id])) z.heist = null; });
/* one atomic step: change, save, or put everything back */
const atomic = (fn, fail) => { if (DQ.forecasting || !S()) return false; const before = JSON.parse(JSON.stringify(S())); let r;
  try { r = fn(); } catch (e) { r = false; }
  if (r === false || r == null) { restore(before); return false; }
  if (DQ.save && !DQ.save()) { restore(before); DQ.toast && DQ.toast(fail || 'Could not save. Nothing changed; please try again.', true); return false; }
  return r; };
const restore = before => { DQ.S = before; DQ.xpAliases && DQ.xpAliases(DQ.S); DQ.fxDirty && DQ.fxDirty(); DQ.invDirty = true; };
const addItem = (id, o) => { if (!D.ITEMS[id]) D.ITEMS[id] = Object.assign({ id, buy: 0 }, o); return D.ITEMS[id]; };
const addRecipe = r => DQ.depthAddRecipe && DQ.depthAddRecipe(r);
/* the uses the every-item-has-a-use rule counts (tests/item-uses.cjs reads D.DEPTH_USES) */
const USES = D.DEPTH_USES = { bait: {}, pots: {}, fence: {}, heist: {} };

/* ================= grades carry into making ================= */
D.DEPTH_GRADE_PTS = { fine: 3, prize: 8, cap: 20 };
const ITEM_SKILL = {};
for (const [kind, sk] of [['fish', 'fishing'], ['wood', 'woodcutting'], ['mine', 'mining']]) for (const n of (D.NODES && D.NODES[kind]) || []) if (n.item) ITEM_SKILL[n.item] = sk;
for (const c of D.CROPS || []) ITEM_SKILL['crop_' + c.id] = 'farming';
/* the pool, never more than you hold: selling, banking or eating plain ones first keeps it; once fewer are left than
   are graded, the fine ones go before the prize ones */
DQ.depthGrade = id => { const z = Z(), g = z.grade[id]; if (!g) return { fine: 0, prize: 0 }; const held = DQ.have ? DQ.have(id) : 0;
  let f = g.fine | 0, p = g.prize | 0; if (f + p > held) { let over = f + p - held; const cf = Math.min(f, over); f -= cf; over -= cf; p = Math.max(0, p - over); }
  if (!f && !p) { delete z.grade[id]; return { fine: 0, prize: 0 }; } g.fine = f; g.prize = p; return { fine: f, prize: p }; };
DQ.depthGradeAdd = (id, grade) => { if (DQ.forecasting || !S() || !ITEM_SKILL[id]) return; const z = Z(), g = z.grade[id] || (z.grade[id] = { fine: 0, prize: 0 }); if (grade === 2) g.prize++; else g.fine++; DQ.depthGrade(id); };
const gradeWords = id => (DQ.depthGradeWords ? DQ.depthGradeWords(ITEM_SKILL[id] || 'farming') : ['fine', 'prize']);
DQ.depthGradeText = id => { const g = DQ.depthGrade(id); if (!g.fine && !g.prize) return ''; const [w1, w2] = gradeWords(id); return [g.fine ? `${fmt(g.fine)} ${w1}` : '', g.prize ? `${fmt(g.prize)} ${w2}` : ''].filter(Boolean).join(', '); };
/* a recipe being made: its graded inputs go first (only once that craft has masterworks) and raise the roll */
let making = null, gradePts = 0;
DQ.depthGradeBonus = () => Math.min(D.DEPTH_GRADE_PTS.cap, gradePts) / 100;
{ const b0 = DQ.depthBegin; DQ.depthBegin = a => { b0(a); gradePts = 0; const r = a && a.kind === 'recipe' && D.RECIPES[a.id]; making = !DQ.forecasting && r && !r.once && DQ.depthReached(r.skill, 'quality') ? r : null; }; }
{ const t0 = DQ.take; DQ.take = (id, n = 1) => {
  if (making && making.in[id] && n > 0 && S() && DQ.have(id) >= n) { const g = DQ.depthGrade(id);
    if (g.fine + g.prize) { const p = Math.min(n, g.prize), f = Math.min(n - p, g.fine), z = Z(); gradePts += p * D.DEPTH_GRADE_PTS.prize + f * D.DEPTH_GRADE_PTS.fine;
      const left = z.grade[id]; left.prize -= p; left.fine -= f; } }
  const ok = t0(id, n); return ok; }; }
/* the item's tooltip and a recipe's ingredient tile show the graded count */
if (DQ.tips && DQ.tips.item) { const tip0 = DQ.tips.item; DQ.tips.item = id => { const h = tip0(id), t = h && S() ? DQ.depthGradeText(id) : ''; return t ? h + `<div class="dp-gline">${ico('star')}${fmt(DQ.have(id))} · ${esc(t)}<small>Used first in eligible recipes. Fine adds ${D.DEPTH_GRADE_PTS.fine} points and prize adds ${D.DEPTH_GRADE_PTS.prize} to the masterwork chance, up to ${D.DEPTH_GRADE_PTS.cap} points.</small></div>` : h; }; }
if (UI.needTile) { const nt0 = UI.needTile; UI.needTile = (id, n, o = {}) => { const h = nt0(id, n, o); if (!h || id === 'coins' || !S()) return h; const g = DQ.depthGrade(id), k = g.fine + g.prize; if (!k) return h;
  return h.replace('<span class="nt-art">', `<span class="nt-art"><i class="dp-gpip" aria-hidden="true">${fmt(k)}</i>`).replace(/aria-label="([^"]*)"/, (m, a) => `aria-label="${a} · ${esc(DQ.depthGradeText(id))}"`); }; }

/* ================= Fishing: the bait each fish prefers ================= */
addItem('cut_bait', { name: 'Cut bait', type: 'craft', ic: 'fish', col: '#d8806a', val: 1, desc: 'Minnow, chopped small. The gulls have opinions about it.' });
addItem('bread_paste', { name: 'Bread paste', type: 'craft', ic: 'bread', col: '#e8d6a0', val: 1, desc: 'Bread worked into a ball with a little water. Carp adore it, for some reason.' });
addItem('feather_fly', { name: 'Feathered fly', type: 'craft', ic: 'feather', col: '#c87a4a', val: 2, desc: 'A hook dressed in a twist of feather. Looks like lunch, from underneath.' });
addRecipe({ id: 'cook_cut_bait', skill: 'cooking', tab: 'Fishing bait', name: 'Cut bait', lvl: 4, xp: 6, t: 1800, in: { raw_minnow: 2 }, out: { cut_bait: 10 }, ev: 'cook' });
addRecipe({ id: 'cook_bread_paste', skill: 'cooking', tab: 'Fishing bait', name: 'Bread paste', lvl: 3, xp: 9, t: 1800, in: { bread: 1 }, out: { bread_paste: 10 }, ev: 'cook' });
addRecipe({ id: 'craft_feather_fly', skill: 'crafting', tab: 'Field supplies', name: 'Feathered fly', lvl: 12, xp: 12, t: 2200, in: { feather: 1, string: 1 }, out: { feather_fly: 10 }, ev: 'craft' });
D.FISH_BAITS = ['cut_bait', 'bread_paste', 'feather_fly', 'fishoil_bait'].filter(id => D.ITEMS[id]);
for (const id of D.FISH_BAITS) USES.bait[id] = 1;
/* every fish secretly prefers one, the same every time */
for (const n of (D.NODES && D.NODES.fish) || []) n.bait = D.FISH_BAITS[hash('bait:' + n.id) % D.FISH_BAITS.length];
DQ.fishBait = id => ((D.NODE && D.NODE['fish:' + id]) || {}).bait || null;
const baitAllowed = id => id === 'bread_paste' || sys('fishing', 'bait');
const baitOn = () => sys('fishing', 'bait') || DQ.have('bread_paste') > 0 || DQ.itemDiscovered('bread_paste');
/* the bait laid on the next catch: chosen, held, and the step reached */
DQ.depthBaitNow = () => { if (!baitOn()) return null; const b = Z().bait; return b && D.FISH_BAITS.includes(b) && baitAllowed(b) && DQ.have(b) > 0 ? b : null; };
/* ♥ liked, ✗ ignored, ? not tried yet: only what a catch with it has told you */
DQ.depthBaitVerdict = (fish, bait) => { const k = (Z().baitKnown[fish] || {})[bait]; return k === 1 ? 'like' : k === 0 ? 'no' : 'unknown'; };
const MARK = { like: '♥', no: '✗', unknown: '?' };
const baitBonus = key => { if (!key || !key.startsWith('fish:')) return null; const b = DQ.depthBaitNow(); if (!b) return null; return DQ.fishBait(key.slice(5)) === b ? 'like' : 'other'; };
{ const x0 = DQ.depthDblExtra; DQ.depthDblExtra = (sk, key) => (x0 ? x0(sk, key) : 0) + (sk === 'fishing' ? ({ like: .10, other: .03 }[baitBonus(key)] || 0) : 0); }
{ const r0 = DQ.depthRareExtra; DQ.depthRareExtra = (sk, key) => (r0 ? r0(sk, key) : 1) * (sk === 'fishing' && baitBonus(key) === 'like' ? 1.5 : 1); }
/* after the catch (the double and the rare roll used the bait): one bait goes, and the fish's taste is learned */
const baitAfter = (key, made) => { if (!made || !key.startsWith('fish:')) return; const b = DQ.depthBaitNow(); if (!b) return; const fish = key.slice(5), z = Z();
  DQ.take(b, 1); const known = z.baitKnown[fish] || (z.baitKnown[fish] = {});
  if (known[b] === undefined) { const like = DQ.fishBait(fish) === b; known[b] = like ? 1 : 0; const fn = lc(nm((D.NODE['fish:' + fish] || {}).item) || fish).replace(/^raw /, '');
    say(like ? `The ${fn} loves ${lc(nm(b))}. ♥` : `The ${fn} ignores ${lc(nm(b))}. ✗`, like ? 'good' : '');
    note({ key: 'dpbait:' + fish, icon: 'fish', col: like ? '#e86a8a' : '#a8a8a8', title: like ? `${MARK.like} Its favourite bait` : `${MARK.no} Not its favourite`, text: `${nm(b)} at ${(D.NODE['fish:' + fish] || {}).name || fish}.` }); }
  if (DQ.have(b) < 1) say(`You are out of ${lc(nm(b))}. Fishing on without bait.`, ''); };

/* ================= Fishing: pots, set and collected later ================= */
addItem('fish_pot', { name: 'Fish pot', type: 'craft', ic: 'basket', col: '#b8904a', val: 12, desc: 'A willow-work pot with a funnel at one end. Fish swim in and cannot work out the way back.' });
USES.pots.fish_pot = 1;
D.POT_SPOTS = ['shrimp', 'minnow', 'sardine', 'perch', 'herring', 'carp', 'bream', 'lobster'].filter(id => D.NODE && D.NODE['fish:' + id]);
D.POT = { max: 3, cap: 6, every: 10 * MIN, xp: .5 };
const potsOn = () => sys('fishing', 'pots');
const potNode = p => D.NODE['fish:' + p.spot];
DQ.potReady = p => p ? Math.min(D.POT.cap, Math.max(0, Math.floor((GT() - p.at) / D.POT.every))) : 0;
DQ.potCanSet = spot => { if (!potsOn() || !D.POT_SPOTS.includes(spot)) return false; const n = D.NODE['fish:' + spot], z = Z(); return !!n && lvl('fishing') >= n.lvl && (!DQ.nodeHere || DQ.nodeHere(n)) && z.pots.length < D.POT.max && !z.pots.some(p => p.spot === spot) && DQ.have('fish_pot') > 0; };
DQ.potSet = spot => atomic(() => { if (!DQ.potCanSet(spot)) return false; DQ.take('fish_pot', 1); Z().pots.push({ spot, at: GT() }); say(`You set a pot at ${lc(D.NODE['fish:' + spot].name)}.`, ''); return true; });
/* collect what is in it (fish and half the Fishing XP of catching them); lift brings the pot home too */
DQ.potCollect = (i, lift) => atomic(() => { const z = Z(), p = z.pots[i]; if (!p) return false; const n = DQ.potReady(p), node = potNode(p); if (!n && !lift) return false;
  if (n && node) { DQ.grant(node.item, n); DQ.addXp('fishing', node.xp * D.POT.xp * n); }
  p.at = n >= D.POT.cap ? GT() : p.at + n * D.POT.every;
  if (lift) { z.pots.splice(i, 1); DQ.give('fish_pot', 1); }
  say(lift ? `You lift the pot${n ? ` with ${n} ${lc(nm(node.item))}` : ''}.` : `${n} ${lc(nm(node.item))} from your pot.`, ''); return n || true; });

/* ================= Woodcutting: coppice poles ================= */
addItem('coppice_pole', { name: 'Coppice pole', type: 'resource', ic: 'log', col: '#a88a5a', val: 3, desc: 'A straight young pole off a coppiced stool. Bends before it breaks.' });
addRecipe({ id: 'craft_pole_pot', skill: 'crafting', tab: 'Field supplies', name: 'Fish pot', lvl: 30, xp: 30, t: 3000, in: { coppice_pole: 4, string: 2 }, out: { fish_pot: 1 }, ev: 'craft' });
addRecipe({ id: 'craft_hazel_pot', skill: 'crafting', tab: 'Field supplies', name: 'Hazel fish pot', lvl: 26, xp: 26, t: 3200, in: { log_hazel: 3, string: 2 }, out: { fish_pot: 1 }, ev: 'craft' });
addRecipe({ id: 'craft_pole_trap', skill: 'crafting', tab: 'Field supplies', name: 'Pole-frame traps', lvl: 33, xp: 18, t: 2600, in: { coppice_pole: 3, string: 1 }, out: { wooden_trap: 2 }, ev: 'craft' });

/* ================= Woodcutting 80 and Mining 80: an ancient tree and a deep shaft ================= */
addItem('heir_ring_slab', { name: 'Ancient ring slab', type: 'curio', ic: 'log', col: '#c8945a', val: 900, rare: true, desc: 'A slice off the ancient tree. You counted the rings to four hundred and gave up.' });
addItem('heir_deep_lamp', { name: 'Lamp from the deep', type: 'curio', ic: 'gem', col: '#e8b84a', val: 900, rare: true, desc: 'Found burning at the bottom of the shaft. Nobody will say who lit it.' });
const LONG = {
  woodcutting: { kind: 'wood', sys: 'ancient', heir: 'heir_ring_slab', by: ['resin', 'sap'], what: n => `Ancient ${lc(n.name).replace(/ tree$/, '')}`, verb: 'fell', unit: 'swings' },
  mining: { kind: 'mine', sys: 'shaft', heir: 'heir_deep_lamp', by: ['ore_dust'], what: n => `Deep ${lc(n.name).replace(/ (rock|ore|deposit|vein)$/, '')} shaft`, verb: 'break through', unit: 'swings' } };
for (const [sk, L] of Object.entries(LONG)) if (D.DEPTH_RARE) D.DEPTH_RARE[L.heir] = { item: L.heir, spot: null, skill: sk, heir: true };
D.LONG_HOURS = 3;
/* your best spot: the highest you can work now */
DQ.depthTopNode = sk => { const L = LONG[sk]; if (!L) return null; const lv = lvl(sk); return ((D.NODES && D.NODES[L.kind]) || []).filter(n => n.item && n.lvl <= lv && (!DQ.nodeHere || DQ.nodeHere(n))).sort((a, b) => b.lvl - a.lvl)[0] || null; };
const swingsFor = (sk, n, size) => { const t = Math.max(1500, (DQ.durFor ? DQ.durFor(LONG[sk].kind, n.id) : 3000) || 3000); return Math.round(Math.max(1200, Math.min(6000, D.LONG_HOURS * HOUR / t)) * (1 + .25 * (size - 1)) / 50) * 50; };
DQ.depthLong = sk => { if (!LONG[sk] || !S()) return null; const z = Z(), cur = z.long[sk]; if (cur) return cur; if (DQ.forecasting) return null; const n = DQ.depthTopNode(sk); if (!n) return null;
  return (z.long[sk] = { prog: 0, need: swingsFor(sk, n, 1), size: 1, n: 0 }); };
const longOn = sk => !!LONG[sk] && sys(sk, LONG[sk].sys);
const longTick = (sk, key, made) => { if (!made || !longOn(sk)) return; const L = LONG[sk], top = DQ.depthTopNode(sk); if (!top || key !== L.kind + ':' + top.id) return;
  const g = DQ.depthLong(sk); if (!g) return; g.prog++; if (g.prog < g.need) return;
  /* done: the haul, the heirloom the first time, the record; a bigger one grows back */
  const haul = Math.round(g.need * .06), first = !g.n; DQ.grant(top.item, haul); for (const id of L.by) if (D.ITEMS[id]) DQ.grant(id, 5);
  if (first) DQ.grant(L.heir, 1); g.n++; g.best = Math.max(g.best || 0, g.size); g.last = Date.now(); g.size++; g.prog = 0; g.need = swingsFor(sk, top, g.size);
  const what = L.what(top); say(`${sk === 'mining' ? 'You break through the' : 'You fell the'} ${lc(what)}: ${fmt(haul)} ${lc(nm(top.item))}${first ? ` and ${lc(nm(L.heir))}` : ''}!`, 'quest');
  note({ key: 'dplong:' + sk, kind: 'unlock', icon: sk === 'mining' ? 'mining' : 'woodcutting', col: '#f3d58a', title: sk === 'mining' ? 'Broke through!' : 'Timber!', text: `${what}: ${fmt(haul)} ${lc(nm(top.item))}${first ? `, and ${nm(L.heir)} for the museum` : ''}. A bigger one waits.`, ttl: 12000, burst: true }); };

/* ================= Thieving: notoriety, the fence, heists ================= */
D.NOTO = { max: 10, cool: 4 * MIN, per: .015 };
const markTown = id => ((D.NODE && D.NODE['thieve:' + id]) || {}).town || null;
DQ.notoOf = town => { const o = (Z().noto || {})[town]; return o ? Math.max(0, o.v - (GT() - o.t) / D.NOTO.cool) : 0; };
const notoAdd = (town, k) => { if (!town) return; const z = Z(); z.noto[town] = { v: Math.min(D.NOTO.max, DQ.notoOf(town) + k), t: GT() }; };
if (DQ.successChance) { const sc0 = DQ.successChance; DQ.successChance = (kind, n) => { const p = sc0(kind, n); return kind === 'thieve' && n && sys('thieving', 'notoriety') ? Math.max(.2, p - D.NOTO.per * DQ.notoOf(n.town)) : p; }; }
/* stolen goods: only a fence buys them */
D.STOLEN = [{ id: 'stolen_candlestick', name: 'Silver candlestick', price: 70, col: '#c8ccd4', desc: 'Engraved “To Mother, from all of us”. Best not to read that twice.' },
  { id: 'stolen_snuffbox', name: 'Enamel snuffbox', price: 190, col: '#4a8ac8', desc: 'Still smells faintly of snuff and smugness.' },
  { id: 'stolen_ledger', name: 'Second ledger', price: 420, col: '#8a3a3a', desc: 'The books a merchant keeps for himself. Somebody will pay to have it, and somebody else to lose it.' }];
for (const g of D.STOLEN) { addItem(g.id, { name: g.name, type: 'curio', ic: 'bag', col: g.col, val: 0, stolen: true, desc: g.desc }); USES.fence[g.id] = g.price; }
D.STOLEN_CHANCE = .04;
const stolenFor = n => D.STOLEN[n.lvl >= 76 ? 2 : n.lvl >= 40 ? 1 : 0].id;
/* the fence: a townsperson you have met who buys quietly (never an unmet one) */
D.FENCE_FOLK = ['whisper', 'silt'];
DQ.depthFence = () => { const met = DQ.folkMet ? DQ.folkMet() : []; for (const id of D.FENCE_FOLK) { const f = met.find(x => x.id === id); if (f) return f; } return null; };
DQ.depthStolenHeld = () => D.STOLEN.filter(g => DQ.have(g.id) > 0).map(g => ({ id: g.id, n: DQ.have(g.id), price: g.price }));
DQ.depthFenceValue = () => DQ.depthStolenHeld().reduce((t, g) => t + g.n * g.price, 0);
DQ.depthFenceSell = () => { const f = DQ.depthFence(), goods = DQ.depthStolenHeld(); if (!f || !goods.length || !sys('thieving', 'fence')) return false;
  const coins = atomic(() => { let c = 0; for (const g of goods) { if (!DQ.take(g.id, g.n)) return false; c += g.n * g.price; } DQ.addCoins(c); return c; }, 'Could not save. The goods stay with you; please try again.');
  if (coins) { say(`${f.n} takes the goods, no questions asked: ${fmt(coins)} coins.`, 'quest'); DQ.sfx && DQ.sfx('coin'); } return coins; };
if (DQ.sellable) { const s0 = DQ.sellable; DQ.sellable = id => !(D.ITEMS[id] && D.ITEMS[id].stolen) && s0(id); }
if (DQ.sell) { const s0 = DQ.sell; DQ.sell = (id, ...a) => { if (D.ITEMS[id] && D.ITEMS[id].stolen) { DQ.toast && DQ.toast('No shop will touch stolen goods. A fence will.', true); return; } return s0(id, ...a); }; }
/* heists: one job per town, from Thieving 70 */
const H = (town, name, l, kit) => ({ id: town, town, name, lvl: l, kit, case: 30 });
D.HEISTS = [H('willowbrook', 'The miller’s strongbox', 70, { string: 6, bar_iron: 3, bread: 4 }), H('mossbarrow', 'The harvest-fair takings', 72, { string: 8, bar_iron: 4, bread: 6 }),
  H('saltmere', 'The harbour office safe', 75, { string: 10, bar_steel: 3, bread: 6 }), H('ironpeak', 'The assay vault', 79, { string: 12, bar_steel: 5, bread: 8 }),
  H('gloomfen', 'The cult’s reliquary', 83, { string: 12, bar_mithril: 3, rune: 20 }), H('emberfall', 'The counting house', 87, { string: 14, bar_mithril: 5, rune: 30 }),
  H('skyreach', 'The monastery treasury', 91, { string: 16, bar_adamant: 3, rune: 40 }), H('hollow', 'The castle’s last vault', 95, { string: 18, bar_adamant: 5, rune: 50 })].filter(h => D.TOWN && D.TOWN[h.town]);
const HEIST_OF = Object.fromEntries(D.HEISTS.map(h => [h.id, h]));
for (const h of D.HEISTS) for (const [id, n] of Object.entries(h.kit)) USES.heist[id] = Math.max(USES.heist[id] || 0, n);
D.HEIST_COOL = 2 * HOUR;
const heistOn = () => sys('thieving', 'heist');
DQ.depthHeist = () => Z().heist || null;
DQ.depthHeistWait = () => Math.max(0, (Z().heistAt || -1e15) + D.HEIST_COOL - GT());
DQ.depthHeistFor = town => HEIST_OF[town] || null;
DQ.depthHeistOpen = h => !!h && heistOn() && lvl('thieving') >= h.lvl && (!DQ.townUnlocked || DQ.townUnlocked(h.town));
/* the odds shown on the button are the odds used */
DQ.depthHeistOdds = (h = DQ.depthHeist() && HEIST_OF[DQ.depthHeist().id]) => !h ? 0 : Math.max(.25, Math.min(.9, .45 + .015 * (lvl('thieving') - h.lvl) - .03 * DQ.notoOf(h.town)));
DQ.depthHeistStage = () => { const p = DQ.depthHeist(), h = p && HEIST_OF[p.id]; if (!h) return null; const cased = Math.min(h.case, p.cased || 0), kit = Object.entries(h.kit).every(([id, n]) => DQ.have(id) >= n);
  return { h, cased, kit, stage: cased < h.case ? 'case' : !kit ? 'kit' : 'run' }; };
DQ.depthHeistPlan = town => { const h = HEIST_OF[town]; if (!DQ.depthHeistOpen(h) || DQ.depthHeist() || DQ.depthHeistWait() > 0 || DQ.forecasting) return false; Z().heist = { id: h.id, cased: 0, at: GT() }; say(`You start planning ${lc(h.name)}.`, ''); DQ.save && DQ.save(); return true; };
DQ.depthHeistDrop = () => { if (!DQ.depthHeist() || DQ.forecasting) return false; Z().heist = null; DQ.save && DQ.save(); return true; };
DQ.depthHeistRun = () => { const st = DQ.depthHeistStage(); if (!st || st.stage !== 'run' || !heistOn()) return false; const h = st.h, p = DQ.depthHeistOdds(h);
  let won = null; const r = atomic(() => { for (const [id, n] of Object.entries(h.kit)) if (!DQ.take(id, n)) return false;
    won = chance(p); const z = Z(); z.heist = null; z.heistAt = GT(); z.heists = z.heists || { won: 0, lost: 0 };
    if (won) { const c = Math.round(h.lvl * 60 * (DQ.rnd ? DQ.rnd(85, 115) : 100) / 100); DQ.addCoins(c); DQ.grant(D.STOLEN[2].id, 2); DQ.addXp('thieving', h.lvl * 40); z.heists.won++; return { c }; }
    notoAdd(h.town, 6); z.heists.lost++; return { c: 0 }; }, 'Could not save. The job is off for now; nothing was spent.');
  if (!r) return false;
  if (won) { say(`${h.name}: the job goes like clockwork. ${fmt(r.c)} coins and two ledgers.`, 'quest'); DQ.sfx && DQ.sfx('coin'); }
  else { say(`${h.name}: a dog barks, a lamp goes on, and you run. Wanted in ${D.TOWN[h.town].name}.`, 'bad'); DQ.sfx && DQ.sfx('hurt'); }
  return { won, coins: r.c }; };
/* a successful lift: stolen goods now and then, and casing a planned job; a caught one: notoriety */
const thieveAfter = (key, made) => { const id = key.slice(7), n = D.NODE['thieve:' + id]; if (!n) return;
  if (!made) { if (sys('thieving', 'notoriety') && !(DQ.unattended ? DQ.unattended() : DQ.sim && DQ.sim.on)) { const was = DQ.notoOf(n.town); notoAdd(n.town, 1); if (was < 6 && DQ.notoOf(n.town) >= 6) say(`They are putting up posters of you in ${D.TOWN[n.town].name}.`, 'bad'); } return; }
  if (sys('thieving', 'fence') && chance(D.STOLEN_CHANCE)) { const g = stolenFor(n); DQ.grant(g, 1); say(`You also lift ${lc(nm(g))}. Only a fence will want it.`); }
  const hp = Z().heist; if (hp && HEIST_OF[hp.id] && HEIST_OF[hp.id].town === n.town && (hp.cased || 0) < HEIST_OF[hp.id].case) hp.cased = (hp.cased || 0) + 1; };

/* ================= Farming: cross-breeding and livestock lines ================= */
const HYB = [
  { id: 'butterspud', name: 'Butterspud', a: 'potato', b: 'pumpkin', col: '#e0a83a', lvl: 53, secs: 450, yld: [3, 6], pxp: 85, hxp: 140, sell: 75, desc: 'A potato that wanted to be a pumpkin. Tastes of both, and butter.' },
  { id: 'rosehead', name: 'Rosehead cabbage', a: 'cabbage', b: 'strawberry', col: '#d86a8a', lvl: 57, secs: 480, yld: [3, 5], pxp: 95, hxp: 150, sell: 90, desc: 'A pink cabbage that smells faintly of strawberries. The slugs are baffled.' },
  { id: 'honeyberry', name: 'Honeyberry', a: 'strawberry', b: 'goldleaf', col: '#f0b030', lvl: 61, secs: 510, yld: [3, 6], pxp: 100, hxp: 165, sell: 110, desc: 'Golden berries that taste of honey. The bees think they are theirs.' }];
D.HYBRIDS = HYB;
for (const h of HYB) { if (D.CROP && D.CROP[h.id]) continue;
  const c = { id: h.id, name: h.name, col: h.col, lvl: h.lvl, secs: h.secs * 4, yld: h.yld, pxp: h.pxp * 6, hxp: h.hxp * 6, hybrid: [h.a, h.b] };
  D.CROPS.push(c); D.CROP[h.id] = c;
  addItem('seed_' + h.id, { name: h.name + ' seeds', ic: 'seed', col: h.col, val: Math.floor(h.sell / 2), type: 'seed', hybrid: true });
  addItem('crop_' + h.id, { name: h.name, ic: 'crop', col: h.col, val: h.sell, type: 'crop', desc: h.desc }); ITEM_SKILL['crop_' + h.id] = 'farming';
  if (DQ.depthAddCropSpot) DQ.depthAddCropSpot(c); }
addRecipe({ id: 'cook_butterspud_roast', skill: 'cooking', tab: 'Farmhouse', name: 'Butterspud honey roast', lvl: 71, xp: 160, t: 3200, in: { crop_butterspud: 1, honey: 1, truffle: 1 }, out: { honey_roast: 1 }, ev: 'cook', burn: true });
addRecipe({ id: 'cook_rosehead_wraps', skill: 'cooking', tab: 'Farmhouse', name: 'Rosehead ray wraps', lvl: 74, xp: 170, t: 3200, in: { crop_rosehead: 1, bogray: 1 }, out: { ray_wraps: 2 }, ev: 'cook', burn: true });
addRecipe({ id: 'cook_honeyberry_cake', skill: 'cooking', tab: 'Farmhouse', name: 'Honeyberry cake', lvl: 61, xp: 140, t: 3200, in: { crop_honeyberry: 2, crop_wheat: 1, egg: 1 }, out: { berry_cake: 2 }, ev: 'cook', burn: true });
D.CROSS_CHANCE = .25;
const hybridOf = (a, b) => HYB.find(h => (h.a === a && h.b === b) || (h.a === b && h.b === a)) || null;
DQ.depthHybridOf = hybridOf;
/* a neighbour that grew beside it this cycle: a different crop, at least half grown */
const crossAt = (i, cid) => { const plots = S().farm.plots, out = [];
  for (const j of [i - 1, i + 1]) { const q = plots[j]; if (!q || !q.crop || q.crop === cid) continue; if (!DQ.plotRipe(q) && (DQ.plotPct ? DQ.plotPct(q) : 0) < .5) continue; const h = hybridOf(cid, q.crop); if (h) out.push(h); } return out; };
DQ.depthCrossAt = crossAt;
if (DQ.harvest) { const h0 = DQ.harvest; DQ.harvest = (i, o = {}) => { const F = S().farm, p = F && F.plots[i], cid = p && p.crop;
  const can = !o.by && !DQ.forecasting && cid && DQ.plotRipe(p) && sys('farming', 'cross'), cross = can ? crossAt(i, cid) : [];
  const ok = h0(i, o); if (!ok || o.by || DQ.forecasting) return ok;
  /* a hybrid gives some of its seed back, so a line you started can carry on */
  const hy = HYB.find(h => h.id === cid); if (hy && chance(.5)) DQ.grant('seed_' + hy.id, 1);
  for (const h of cross) if (chance(D.CROSS_CHANCE)) { const first = !DQ.have('seed_' + h.id) && !(S().seen && S().seen.items && S().seen.items['seed_' + h.id]); DQ.grant('seed_' + h.id, 1);
    say(`Your ${lc(D.CROP[h.a].name)} and ${lc(D.CROP[h.b].name)} crossed: a seed of ${lc(h.name)}!`, 'quest');
    note({ key: 'dpcross:' + h.id, kind: first ? 'discovery' : 'info', icon: 'farming', col: h.col, title: first ? 'A new crop!' : 'Another cross', text: `${h.name} seeds. Plant them at Farming ${h.lvl}.`, ttl: 10000 }); break; }
  return ok; }; }
/* livestock lines: every 40 produce collected, an animal raises young that take its place and carry a trait on */
D.LINE = { young: 40, traits: { productive: { name: 'Productive', text: 'One extra produce each time you collect' }, hardy: { name: 'Hardy', text: 'Eats a quarter less feed' }, calm: { name: 'Calm', text: 'Makes its produce 15% faster' } } };
const linesOn = () => sys('farming', 'lines');
if (DQ.collect) { const c0 = DQ.collect; DQ.collect = (i, o = {}) => { const a = S().farm.animals[i], n = c0(i, o); if (!n || !a || DQ.forecasting) return n;
  const A = D.ANIMAL[a.id]; let got = n;
  if (a.dpTrait === 'productive' && linesOn()) { DQ.grant(A.prod, 1); got++; }
  if (linesOn()) { a.dpCol = (a.dpCol || 0) + n; if (a.dpCol >= D.LINE.young) { a.dpCol -= D.LINE.young; a.dpGen = (a.dpGen || 1) + 1;
    if (!a.dpTrait) a.dpTrait = DQ.pick(Object.keys(D.LINE.traits));
    say(`${a.name} raised young: generation ${a.dpGen}, ${lc(D.LINE.traits[a.dpTrait].name)} like the last.`, 'good');
    note({ key: 'dpline:' + i, icon: 'paw', col: A.col, title: `${a.name}’s line: generation ${a.dpGen}`, text: `${D.LINE.traits[a.dpTrait].name}: ${lc(D.LINE.traits[a.dpTrait].text)}.` }); } }
  return got; }; }
if (DQ.animalPeriod) { const p0 = DQ.animalPeriod; DQ.animalPeriod = a => p0(a) * (a && a.dpTrait === 'calm' && linesOn() ? .85 : 1); }
if (DQ.advanceWorld) { const w0 = DQ.advanceWorld; DQ.advanceWorld = dt => { const F = S() && S().farm, before = F ? F.animals.map(a => a.stored) : [];
  const r = w0(dt);
  if (F && linesOn()) F.animals.forEach((a, k) => { if (a.dpTrait !== 'hardy') return; const made = Math.max(0, a.stored - (before[k] || 0)); if (!made) return; a.dpFeed = (a.dpFeed || 0) + made * .25; while (a.dpFeed >= 1) { a.dpFeed--; F.feed++; } });
  return r; }; }

/* ================= one cycle: the systems that follow a catch, a swing or a lift ================= */
{ const c0 = DQ.depthCycle; DQ.depthCycle = (a, made, extra) => { const key = a && !DQ.forecasting ? ((extra && extra.key) || DQ.depthKey(a)) : null;
  try { c0(a, made, extra); } finally { making = null; gradePts = 0; }
  if (!key || DQ.forecasting || !S()) return;
  try {
    if (key.startsWith('fish:')) baitAfter(key, made);
    else if (key.startsWith('wood:')) { if (made && DQ.depthMethod('woodcutting').id === 'coppice' && chance(.5)) DQ.grant('coppice_pole', 1); longTick('woodcutting', key, made); }
    else if (key.startsWith('mine:')) longTick('mining', key, made);
    else if (key.startsWith('thieve:')) thieveAfter(key, made);
  } catch (e) { if (window.console) console.warn('depth stage 2', e); } }; }

/* ================= the page ================= */
const A = DQ.pixelArt;
const pic = (name, size = 32) => { const fk = size >= 32 && size % 16 === 0 ? size / 16 : 1, u = PIC[name] && A && A.url ? (fk > 1 && A.fineUrl ? A.fineUrl('dg:' + name, fk, PIC[name]) : A.url('dg:' + name, PIC[name])) : ''; /* drawn at the detail it is shown */ return u ? `<img class="px ${size >= 32 ? 'dp-cpic ' : ''}dg-pic" src="${u}" width="${size}" height="${size}" alt="">` : ico('star'); };
const itemPic = (id, dim) => `<span class="activity-item-art dp-ipic ${dim ? 'blackout' : ''}" style="--art-size:32px">${DQ.itemIco && D.ITEMS[id] ? DQ.itemIco(D.ITEMS[id]).replace(/data-tip="[^"]*"/, '') : ''}</span>`;
const pips = (v, n = 5) => `<span class="dp-pips">${Array.from({ length: n }, (_, i) => `<i class="${i < v ? 'on' : ''}"></i>`).join('')}</span>`;
const dur = ms => { const m = Math.ceil(ms / MIN); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`; };
/* Fishing: the bait (a toggle with one bait known, a labelled dropdown with two or more) */
const knownBaits = () => D.FISH_BAITS.filter(b => baitAllowed(b) && (DQ.have(b) > 0 || DQ.itemDiscovered(b)));
const baitHtml = key => { if (!baitOn()) return ''; const fish = key && key.startsWith('fish:') ? key.slice(5) : null, known = knownBaits(), cur = Z().bait && known.includes(Z().bait) ? Z().bait : null;
  const verdict = b => fish ? DQ.depthBaitVerdict(fish, b) : 'unknown';
  const mk = b => fish ? MARK[verdict(b)] : '';
  const baitNote = b => {
    const n = DQ.have(b);
    if (!n) return 'None held · fish plain';
    const effect = { like:'10% extra catch', no:'3% extra catch', unknown:'Try to learn its taste' }[verdict(b)];
    return `${fmt(n)} held · ${effect}`;
  };
  const tipOf = b => `${nm(b)}: ${fmt(DQ.have(b))} held.${fish ? ({ like: ' Its favourite: chance of a double catch +10%, chance of finding a rare ×1.5.', no: ' Not its favourite: chance of a double catch +3%.', unknown: ' Try it to learn whether this fish likes it.' }[DQ.depthBaitVerdict(fish, b)]) : ''} One a catch.`;
  if (!known.length) return `<span class="dp-chip dp-bait idle" data-dpk="bait" data-tip="text:${esc('Bait: each fish prefers one. Bait is made in Cooking and Crafting.')}">${pic('bait')}<b>No bait</b></span>`;
  if (known.length === 1) { const b = known[0], on = cur === b;
    return `<button class="btn sm dp-m dp-bait ${on ? 'on' : ''}" data-dpk="bait" data-do="depthbait" data-a="${on ? 'none' : b}" aria-pressed="${on}" data-tip="text:${esc(tipOf(b))}">${itemPic(b)}<span><b>${esc(nm(b))} ${mk(b)}</b><small>${on ? baitNote(b) : 'Off · save bait'}</small></span></button>`; }
  return `<div class="dp-methods dp-baitdd" data-dpk="bait">${UI.dropdown({ id: 'bait-fishing', label: 'Bait', value: cur || 'none', act: { do: 'depthbait', a: 'fishing' },
    options: [{ value: 'none', label: 'No bait', icon: pic('bait', 16), note: 'Fish bite anyway', tip: 'No bait: fishing works as usual' },
      ...known.map(b => ({ value: b, label: `${nm(b)} ${mk(b)}`, icon: DQ.itemIco ? DQ.itemIco(D.ITEMS[b]).replace(/data-tip="[^"]*"/, '') : '', note: baitNote(b), tip: tipOf(b) }))] })}</div>`; };
UI.DO = UI.DO || {};
UI.DO.depthbait = (a, b) => { const id = b === undefined ? a : b; if (id !== 'none' && (!D.FISH_BAITS.includes(id) || !baitAllowed(id))) return; Z().bait = id === 'none' ? null : id; DQ.sfx && DQ.sfx('tab'); DQ.save && DQ.save(); UI.render && UI.render(false); };
/* Fishing: the pots, each with its count; set one at this spot */
const potsHtml = key => { if (!potsOn()) return ''; const z = Z(), spot = key && key.startsWith('fish:') ? key.slice(5) : null;
  const tiles = z.pots.map((p, i) => { const n = DQ.potReady(p), node = potNode(p); if (!node) return ''; const next = n >= D.POT.cap ? 'full' : `next in ${dur(D.POT.every - ((GT() - p.at) % D.POT.every))}`;
    return `<button class="dp-pot ${n ? 'ready' : ''}" data-do="depthpot" data-a="${i}" data-tip="text:${esc(`Pot at ${node.name}: ${n} of ${D.POT.cap} ${lc(nm(node.item))}, ${next}. ${n ? 'Collect them.' : 'Empty: click to lift the pot back into your pack.'}`)}" aria-label="${esc(`Pot at ${node.name}, ${n} ready`)}">${itemPic(node.item)}<span class="mono">${n ? `${n}/${D.POT.cap}` : 'Lift'}</span></button>`; }).join('');
  const canSet = spot && DQ.potCanSet(spot), here = spot && D.POT_SPOTS.includes(spot);
  const set = here && !z.pots.some(p => p.spot === spot) ? `<button class="btn sm dp-own dp-potset" data-do="depthpotset" data-a="${spot}" ${canSet ? '' : 'disabled'} data-tip="text:${esc(z.pots.length >= D.POT.max ? 'All three pots are out. Lift one first.' : DQ.have('fish_pot') < 1 ? 'You need a fish pot (Crafting).' : 'Set a pot here: a catch every 10 minutes, up to 6, while you are away too.')}">${itemPic('fish_pot')}Set pot</button>` : '';
  if (!tiles && !set) return `<span class="dp-chip dp-pots idle" data-dpk="pots" data-tip="text:${esc('Fish pots go at small-fish and shellfish spots. Make one in Crafting.')}">${itemPic('fish_pot')}<b>${fmt(DQ.have('fish_pot'))}</b></span>`;
  return `<span class="dp-potrow" data-dpk="pots" data-b="depthpots">${tiles}${set}</span>`; };
UI.B = UI.B || {};
UI.B.depthpots = el => { const h = potsHtml(DQ.depthKey && UI.taskChoice && UI.taskChoice.fishing != null ? 'fish:' + UI.taskChoice.fishing : null); const m = /^<span class="dp-potrow"[^>]*>([\s\S]*)<\/span>$/.exec(h), inner = m ? m[1] : ''; if (el.dataset.sig !== inner) { el.dataset.sig = inner; el.innerHTML = inner; } };
UI.DO.depthpot = i => { const z = Z(), p = z.pots[+i]; if (!p) return; const n = DQ.potReady(p); if (DQ.potCollect(+i, !n)) { DQ.sfx && DQ.sfx(n ? 'fish' : 'wood'); UI.render && UI.render(false); } };
UI.DO.depthpotset = spot => { if (DQ.potSet(spot)) { DQ.sfx && DQ.sfx('wood'); UI.render && UI.render(false); } };
/* Woodcutting and Mining: the long goal, one card */
const longHtml = (sk, key) => { const L = LONG[sk]; if (!L) return ''; const step = DQ.depthSysStep(sk, L.sys); if (!step) return '';
  if (!longOn(sk)) { if (lvl(sk) < step.lvl - 10 || !(DQ.skillUnlocked ? DQ.skillUnlocked(sk) : true)) return '';
    return `<span class="dp-chip dp-long dp-soon" data-dpk="long" data-tip="text:${esc(`${D.DEPTH_SKILL_NAME(sk)} ${step.lvl}: ${sk === 'mining' ? 'Deep shafts' : 'Ancient trees'}`)}" aria-label="Something new at level ${step.lvl}">${pic(sk === 'mining' ? 'shaft' : 'ancient')}${ico('lock', 'dp-lk')}<b>Lv ${step.lvl}</b></span>`; }
  const top = DQ.depthTopNode(sk), g = DQ.depthLong(sk); if (!top || !g) return ''; const here = key === L.kind + ':' + top.id, what = L.what(top), pct = Math.min(100, Math.round(g.prog / g.need * 100));
  const tip = `${what}${g.size > 1 ? ` (size ${g.size})` : ''}: ${fmt(g.prog)} of ${fmt(g.need)} swings. Every swing at ${top.name} counts, away too. ${sk === 'mining' ? 'Breaking through' : 'Felling it'} gives about ${fmt(Math.round(g.need * .06))} ${lc(nm(top.item))}${g.n ? '' : ` and ${nm(L.heir)}`}, then a bigger one${sk === 'mining' ? ' opens' : ' grows back'}.${g.n ? ` Done ${g.n} time${g.n > 1 ? 's' : ''}; biggest size ${g.best}.` : ''}`;
  return `<span class="dp-chip dp-long ${here ? 'on' : ''}" data-dpk="long" data-tip="text:${esc(tip)}">${pic(sk === 'mining' ? 'shaft' : 'ancient')}<span class="dp-lt"><b>${esc(what)}</b><span class="bar dp-lbar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(what)}"><i style="width:${pct}%"></i></span></span><span class="mono" data-b="depthlong:${sk}">${fmt(g.prog)}/${fmt(g.need)}</span></span>`; };
UI.B.depthlong = (el, sk) => { const g = Z().long[sk]; if (!g) return; const t = `${fmt(g.prog)}/${fmt(g.need)}`; if (el.textContent !== t) { el.textContent = t; const bar = el.parentElement && el.parentElement.querySelector('.dp-lbar i'); if (bar) bar.style.width = Math.min(100, Math.round(g.prog / g.need * 100)) + '%'; } };
/* Thieving: the wanted poster, the fence and the heist */
const notoHtml = key => { if (!sys('thieving', 'notoriety') || !key || !key.startsWith('thieve:')) return ''; const town = markTown(key.slice(7)); if (!town) return ''; const v = DQ.notoOf(town), tn = (D.TOWN[town] || {}).name || town;
  const tip = v < .5 ? `Nobody in ${tn} is looking for you.` : `Wanted in ${tn}: lifts there succeed ${Math.round(D.NOTO.per * v * 100)}% less often. It cools off over time; marks in other towns don’t know your face.`;
  return `<span class="dp-chip dp-noto ${v >= 6 ? 'hot' : v >= .5 ? 'on' : ''}" data-dpk="noto" data-tip="text:${esc(tip)}">${pic('wanted')}${pips(Math.ceil(v / 2))}</span>`; };
const fenceHtml = () => { if (!sys('thieving', 'fence')) return ''; const f = DQ.depthFence(), goods = DQ.depthStolenHeld(), val = DQ.depthFenceValue();
  if (!f) return goods.length ? `<span class="dp-chip dp-fence idle" data-dpk="fence" data-tip="text:${esc('Only a fence buys stolen goods. Somebody in town buys quietly; you have not met them yet.')}">${goods.map(g => itemPic(g.id)).join('')}</span>` : '';
  if (!goods.length) return `<span class="dp-chip dp-fence idle" data-dpk="fence" data-tip="text:${esc(`${f.n} buys stolen goods, no questions asked. Lifts turn some up now and then.`)}">${DQ.folkPortrait ? DQ.folkPortrait(f.n, 32, 'dp-face') : ''}</span>`;
  return `<div class="dp-order dp-fence" data-dpk="fence" data-tip="text:${esc(`${f.n} buys them all: ${goods.map(g => `${g.n} ${lc(nm(g.id))} at ${fmt(g.price)}`).join(', ')}.`)}">${DQ.folkPortrait ? DQ.folkPortrait(f.n, 32, 'dp-face') : ''}${goods.map(g => `${itemPic(g.id)}<span class="mono">${fmt(g.n)}</span>`).join('')}<button class="btn sm primary" data-do="depthfence" aria-label="Sell the stolen goods to ${esc(f.n)} for ${fmt(val)} coins">Sell ${UI.money ? UI.money(val) : fmt(val)}</button></div>`; };
UI.DO.depthfence = () => { if (DQ.depthFenceSell()) UI.render && UI.render(false); };
const heistHtml = key => { if (!heistOn()) return ''; const st = DQ.depthHeistStage(), wait = DQ.depthHeistWait();
  if (st) { const h = st.h, odds = Math.round(DQ.depthHeistOdds(h) * 100), tn = D.TOWN[h.town].name;
    const s1 = `<span class="dp-hs ${st.cased >= h.case ? 'done' : 'now'}" data-tip="text:${esc(`Case the place: ${h.case} lifts at marks in ${tn}.`)}">${pic('case')}<span class="mono">${fmt(st.cased)}/${h.case}</span></span>`;
    const s2 = `<span class="dp-hs ${st.kit ? 'done' : st.stage === 'kit' ? 'now' : ''}">${UI.needTiles ? UI.needTiles(h.kit, { compact: true, noRoute: true }) : ''}</span>`;
    const s3 = `<button class="btn sm ${st.stage === 'run' ? 'primary' : ''}" data-do="depthheist" ${st.stage === 'run' ? '' : 'disabled'} data-tip="text:${esc(`One roll at ${odds}%. Success: about ${fmt(h.lvl * 60)} coins and two ledgers. Failure: the kit is lost and ${tn} puts up posters.`)}">Run the job · ${odds}%</button>`;
    return `<div class="dp-heist" data-dpk="heist" aria-label="${esc(h.name)}"><span class="dp-hp" data-tip="text:${esc(`${h.name}, ${tn}`)}">${pic('heist')}</span><b class="dp-hn">${esc(h.name)}</b>${s1}<span class="dp-arr" aria-hidden="true">›</span>${s2}<span class="dp-arr" aria-hidden="true">›</span>${s3}<button class="btn sm dp-new" data-do="depthheistdrop" aria-label="Call off the job" data-tip="text:Call off the job">✕</button></div>`; }
  if (wait > 0) return `<span class="dp-chip dp-heist idle" data-dpk="heist" data-tip="text:${esc('Lying low after the last job.')}">${pic('heist')}<b>Lying low · ${dur(wait)}</b></span>`;
  const town = key && key.startsWith('thieve:') ? markTown(key.slice(7)) : null, h = town && HEIST_OF[town];
  if (!h) return '';
  if (!DQ.depthHeistOpen(h)) return `<span class="dp-chip dp-heist dp-soon" data-dpk="heist" data-tip="text:${esc(`${h.name} (${D.TOWN[h.town].name}) needs Thieving ${h.lvl}.`)}">${pic('heist')}${ico('lock', 'dp-lk')}<b>Lv ${h.lvl}</b></span>`;
  return `<button class="btn sm dp-own dp-heistplan" data-dpk="heist" data-do="depthheistplan" data-a="${h.town}" data-tip="text:${esc(`Plan ${lc(h.name)}: case it with ${h.case} lifts in ${D.TOWN[h.town].name}, gather the kit, then run it.`)}">${pic('heist', 16)}Plan: ${esc(h.name)}</button>`; };
UI.DO.depthheistplan = town => { if (DQ.depthHeistPlan(town)) { DQ.sfx && DQ.sfx('tab'); UI.render && UI.render(false); } };
UI.DO.depthheistdrop = () => { if (DQ.depthHeistDrop()) UI.render && UI.render(false); };
UI.DO.depthheist = () => { const r = DQ.depthHeistRun(); if (r) { DQ.toast && DQ.toast(r.won ? `The job pays ${fmt(r.coins)} coins.` : 'The job goes wrong. You get away, just.', !r.won); UI.render && UI.render(false); } };
/* Farming: what can cross, as one quiet chip */
const crossHtml = () => { if (!sys('farming', 'cross')) return ''; const known = HYB.filter(h => DQ.itemDiscovered ? DQ.itemDiscovered('seed_' + h.id) : DQ.have('seed_' + h.id));
  const tip = `Two different crops in neighbouring plots can cross: harvest one when the other is at least half grown. ${known.length ? `Found: ${known.map(h => `${h.name} (${D.CROP[h.a].name} × ${D.CROP[h.b].name})`).join(', ')}. ` : ''}${HYB.length - known.length ? `${HYB.length - known.length} still to find.` : 'You have found them all.'}`;
  return `<span class="dp-chip dp-cross" data-dpk="cross" data-tip="text:${esc(tip)}">${pic('cross')}<b>${known.length}/${HYB.length}</b></span>`; };
/* everything above goes into the skill's band (js/depth.js UI.depthBlock): choices beside the method, the rest in its row */
if (UI.depthBlock) { const b0 = UI.depthBlock; UI.depthBlock = (sk, key, o = {}) => { let h = b0(sk, key, o); if (!S() || (DQ.skillUnlocked && !DQ.skillUnlocked(sk))) return h;
  let top = '', row = '';
  try {
    if (sk === 'fishing') { top = baitHtml(key); row = potsHtml(key); }
    else if (sk === 'woodcutting' || sk === 'mining') row = longHtml(sk, key);
    else if (sk === 'thieving') { row = notoHtml(key) + fenceHtml(); const hh = heistHtml(key); if (hh) row += hh; }
    else if (sk === 'farming') row = crossHtml();
  } catch (e) { if (window.console) console.warn('depth stage 2 page', e); }
  if (o.part === 'choices') return h + top;
  if (o.part === 'notes') top = '';
  if (!top && !row) return h;
  if (!h) return `<div class="depth ${o.cls || ''}" data-skill="${sk}">${top ? `<div class="dp-tools">${top}</div>` : ''}<div class="dp-row">${row}</div></div>`;
  if (top) { const s = h.indexOf('>') + 1, r = h.indexOf('<div class="dp-row">'); if (r > 0) h = h.slice(0, s) + `<div class="dp-tools">${h.slice(s, r)}${top}</div>` + h.slice(r); }
  if (row) { const r = h.indexOf('<div class="dp-row">'); if (r > 0) h = h.slice(0, r + 20) + row + h.slice(r + 20); }
  return h; }; }
/* the fish cards: the chosen bait's verdict for each fish, ♥ ✗ or ? (passive, the tooltip says what it means) */
const baitMarks = () => { try { if (UI.view !== 'fishing' || !baitOn() || typeof document === 'undefined') return; const b = DQ.depthBaitNow();
  for (const el of document.querySelectorAll('#view .illustrated-choices [data-task-id]')) { const id = el.dataset.taskId, n = D.NODE['fish:' + id]; el.querySelector('.dp-bmark')?.remove(); if (!n || !b || el.classList.contains('locked') || lvl('fishing') < n.lvl) continue;
    const v = DQ.depthBaitVerdict(id, b); el.insertAdjacentHTML('beforeend', `<span class="dp-bmark ${v}" aria-label="${esc(`${nm(b)}: ${v === 'like' ? 'its favourite' : v === 'no' ? 'not its favourite' : 'not tried yet'}`)}">${MARK[v]}</span>`); } } catch (e) {} };
/* the pens: a line's generation and trait */
const penLines = () => { try { if (UI.view !== 'farming' || !linesOn() || typeof document === 'undefined') return; const F = S().farm;
  for (const el of document.querySelectorAll('#view .pen[data-i]')) { const a = F.animals[+el.dataset.i]; el.querySelector('.dp-line')?.remove(); if (!a) continue; const t = a.dpTrait && D.LINE.traits[a.dpTrait], left = D.LINE.young - (a.dpCol || 0);
    const name = el.querySelector('.pen-t b'); if (!name) continue;
    name.insertAdjacentHTML('afterend', `<span class="dp-line" data-tip="text:${esc(`${t ? `${t.name}: ${lc(t.text)}. ` : ''}Raises young after ${left} more ${lc(nm(D.ANIMAL[a.id].prod))}; the young carry the line on.`)}">Gen ${a.dpGen || 1}${t ? ` · ${t.name}` : ''}</span>`); } } catch (e) {} };
if (UI.render) { const r0 = UI.render; UI.render = function (...a) { const r = r0.apply(this, a); baitMarks(); penLines(); return r; }; }

/* ================= art: drawn in code, 16 x 16 ================= */
const PIC = {};
if (A && A.itemSprite && A.Spr && A.ramp) {
  const { Spr, ramp } = A;
  const ART = {
    cut_bait: s => { const f = ramp('#d8806a'), w = ramp('#f0d8c8'); for (const [x, y] of [[4, 6], [10, 5], [7, 10], [12, 11], [4, 12]]) { s.ell(x, y, 2.4, 1.8, f); s.dot(x - 1, y, w); } s.fix(3, 5, '#ffe8e0'); s.fix(9, 4, '#ffe8e0'); },
    bread_paste: s => { const d = ramp('#e8d6a0'); s.ell(8, 9, 5.5, 5, d); s.ell(6, 7, 2, 1.6, ramp('#f6ead0')); s.fix(10, 11, '#b8945a'); s.fix(5, 11, '#c8a46a'); s.fix(11, 7, '#c8a46a'); },
    feather_fly: s => { const h = ramp('#a8b0bc'), f = ramp('#c87a4a'), g = ramp('#e8c040'); s.line(4, 3, 4, 11, h); s.line(4, 11, 6, 13, h); s.line(6, 13, 8, 12, h); s.ell(9, 6, 3.5, 2.2, f); s.line(7, 4, 13, 2, f); s.line(7, 7, 14, 9, g); s.ell(6, 6, 1.4, 1.4, g); },
    fish_pot: s => { const w = ramp('#b8904a'), d = ramp('#7a5a2a'); s.ell(8, 9, 6.5, 5, w); for (const x of [4, 7, 10, 13]) s.line(x, 5, x, 13, null, d.base); for (const y of [7, 10, 12]) s.line(2, y, 14, y, null, w.hi); s.ell(3, 9, 1.6, 2.6, d); s.fix(3, 9, '#2a1c10'); s.line(6, 3, 10, 3, d); },
    coppice_pole: s => { const p = ramp('#a88a5a'), b = ramp('#6a8a3a'); for (const [x0, y0, x1, y1] of [[2, 14, 13, 1], [4, 15, 15, 3], [1, 11, 10, 1]]) s.line(x0, y0, x1, y1, p); s.dot(13, 1, b); s.dot(15, 3, b); s.dot(10, 1, b); s.fix(3, 13, '#e8d0a0'); s.fix(5, 14, '#e8d0a0'); },
    stolen_candlestick: s => { const sv = ramp('#c8ccd4', { gl: .85 }); s.rect(7, 4, 2, 9, sv); s.ell(8, 13.5, 4.5, 1.6, sv); s.ell(8, 4, 3, 1.2, sv); s.rect(7, 1, 2, 3, ramp('#f2ecd8')); s.fix(8, 0, '#ffb040'); s.fix(6, 8, '#ffffff'); },
    stolen_snuffbox: s => { const e = ramp('#4a8ac8'), g = ramp('#e0b040'); s.rect(2, 6, 12, 7, e); s.rect(2, 5, 12, 2, g); s.ell(8, 9.5, 2.4, 2, g); s.fix(8, 9, '#fff4c0'); s.fix(3, 5, '#fff4c0'); },
    stolen_ledger: s => { const c = ramp('#8a3a3a'), pg = ramp('#efe2c0'); s.rect(3, 2, 10, 12, c); s.rect(12, 3, 2, 10, pg); s.rect(5, 5, 6, 1, ramp('#e0b040')); s.rect(5, 8, 6, 1, ramp('#e0b040')); s.fix(4, 3, '#c86a6a'); },
    heir_ring_slab: s => { const w = ramp('#c8945a'), r = ramp('#7a4a2a'); s.ell(8, 8, 7, 6.5, w); for (const k of [5, 3.4, 1.8]) for (let a = 0; a < 24; a++) { const x = Math.round(8 + Math.cos(a / 24 * 6.283) * k), y = Math.round(8 + Math.sin(a / 24 * 6.283) * k * .93); s.fix(x, y, r.base); } s.fix(8, 8, '#4a2a14'); s.fix(4, 4, '#f0c890'); },
    heir_deep_lamp: s => { const ir = ramp('#6a6a74'), gl = ramp('#ffd060', { gl: .9 }); s.rect(5, 4, 6, 9, ir); s.rect(6, 6, 4, 5, gl); s.fix(8, 7, '#fff8d0'); s.rect(4, 13, 8, 2, ir); s.line(6, 4, 8, 1, ir); s.line(10, 4, 8, 1, ir); s.fix(2, 8, '#ffe8a0'); s.fix(13, 6, '#ffe8a0'); },
    crop_butterspud: s => { const p = ramp('#e0a83a'); s.ell(8, 9.5, 6, 4.6, p); s.ell(5, 8, 2, 1.6, ramp('#f0c860')); for (const [x, y] of [[10, 8], [7, 11], [12, 11]]) s.fix(x, y, '#9a6a20'); s.line(8, 5, 8, 3, ramp('#6a8a3a')); s.fix(9, 2, '#8ab04a'); },
    crop_rosehead: s => { const r = ramp('#d86a8a'), l = ramp('#7ab06a'); s.ell(8, 9, 6.5, 5.5, l); s.ell(8, 8.5, 4.6, 4, r); s.line(8, 5, 8, 12, null, r.lo); s.line(5, 7, 11, 11, null, r.lo); s.fix(6, 6, '#ffd0e0'); },
    crop_honeyberry: s => { const b = ramp('#f0b030', { gl: .85 }), l = ramp('#5a9a3a'); s.poly([[6, 2], [10, 2], [8, 5]], l); for (const [x, y] of [[6, 7], [10, 7], [8, 10], [5, 11], [11, 11], [8, 13]]) { s.ell(x, y, 2, 2, b); s.fix(x - 1, y - 1, '#fff0b0'); } },
  };
  for (const h of HYB) ART['seed_' + h.id] = s => { const p = ramp('#d8c49a'), c = ramp(h.col); s.rect(3, 2, 10, 13, p); s.rect(3, 2, 10, 2, ramp('#8a6a3a')); s.ell(8, 9, 3.4, 3, c); s.fix(7, 8, '#fff4d0');
    /* a hybrid packet is tied with string and stamped with a cross */
    s.line(3, 5, 12, 5, null, '#6a4a2a'); s.fix(4, 12, h.col); s.fix(6, 14, h.col); s.fix(5, 13, h.col); s.fix(11, 12, '#6a4a2a'); s.fix(12, 13, '#6a4a2a'); };
  const cache = new Map(), item0 = A.itemSprite;
  A.itemSprite = id => { if (!ART[id]) return item0(id); if (A.scaleNow && A.scaleNow() > 1) { const sp = Spr(16, 16); ART[id](sp); return sp; } /* at a finer detail (A.fineUrl) drawn there, never cached */ if (!cache.has(id)) { const sp = Spr(16, 16); ART[id](sp); cache.set(id, sp.render()); } const arr = cache.get(id), sp = Spr(16, 16); arr.forEach((v, i) => { if (v) sp.fix(i % 16, (i / 16) | 0, v); }); sp.render = () => arr.slice(); return sp; };
  const mi0 = A.materialItem; if (mi0) A.materialItem = id => !!ART[id] || mi0(id);
  /* the hybrids standing in the plot: young (2) and ready (3); sown and sprouting are any crop's */
  const ps0 = A.plantStage; if (ps0) { A.plantStage = (stage, crop) => { const h = HYB.find(x => x.id === crop); if (!h) return ps0(stage, crop); if (stage <= 1) return ps0(stage, 'potato');
    const s = ps0(1, 'potato'), c = ramp(h.col), leaf = ramp(h.id === 'rosehead' ? '#7ab06a' : '#5a9a3a');
    if (stage === 2) { s.ell(5, 8, 2.4, 1.8, leaf); s.ell(11, 8, 2.4, 1.8, leaf); s.line(8, 12, 8, 6, leaf); s.ell(8, 6, 1.6, 1.4, c); return s; }
    if (h.id === 'butterspud') { s.line(3, 11, 13, 10, leaf); s.ell(5, 7, 2.4, 1.8, leaf); s.ell(11, 6, 2.4, 1.8, leaf); s.ell(8, 11, 4.4, 3, c); s.fix(6, 10, '#f8e0a0'); }
    else if (h.id === 'rosehead') { s.ell(8, 10, 6, 3.6, leaf); s.ell(8, 9, 4, 3.2, c); s.line(8, 7, 8, 12, null, c.lo); s.fix(6, 8, '#ffd0e0'); }
    else { s.line(8, 13, 8, 4, leaf); s.ell(5, 6, 2.6, 2, leaf); s.ell(11, 5, 2.6, 2, leaf); for (const [x, y] of [[5, 9], [11, 9], [8, 7]]) { s.ell(x, y, 1.6, 1.6, c); s.fix(x, y - 1, '#fff0b0'); } }
    return s; }; A.plantUrl = (stage, crop) => A.url('plant2:' + stage + ':' + crop, () => A.plantStage(stage, crop)); }
  /* the page's small pictures */
  const P = f => () => { const s = Spr(16, 16); f(s); return s; };
  Object.assign(PIC, {
    bait: P(s => { const h = ramp('#a8b0bc'), w = ramp('#d8806a'); s.line(8, 1, 8, 9, h); s.line(8, 9, 6, 12, h); s.line(6, 12, 4, 11, h); s.ell(7, 6, 2.4, 1.8, w); s.fix(8, 0, '#e8eef4'); }),
    ancient: P(s => { const t = ramp('#7a5a3a'), l = ramp('#3a7a3a'); s.ell(8, 5, 7, 4.6, l); s.ell(4, 7, 3, 2.4, l); s.ell(12, 7, 3, 2.4, l); s.rect(6, 8, 4, 7, t); s.line(4, 15, 12, 15, t); s.fix(7, 10, '#4a2e18'); s.fix(9, 12, '#4a2e18'); s.fix(5, 3, '#8ac86a'); }),
    shaft: P(s => { const w = ramp('#8a6a3a'), dk = ramp('#3a3440'), st = ramp('#8c8478'); s.ell(8, 12, 7, 3, st); s.ell(8, 12, 4.4, 1.8, dk); s.rect(3, 2, 2, 10, w); s.rect(11, 2, 2, 10, w); s.rect(2, 2, 12, 2, w); s.line(8, 4, 8, 11, null, '#c8b890'); s.fix(8, 11, '#ffd060'); }),
    wanted: P(s => { const pp = ramp('#e8d8b0'), ink = '#4a3020'; s.rect(3, 1, 10, 14, pp); s.ell(8, 7, 2.6, 2.8, ramp('#b88a6a')); s.rect(5, 10, 6, 2, ramp('#6a5a4a')); for (const x of [5, 6, 7, 9, 10, 11]) s.fix(x, 3, ink); s.fix(7, 7, ink); s.fix(9, 7, ink); s.rect(5, 13, 6, 1, ramp('#a83a2a')); }),
    case: P(s => { s.ell(8, 8, 6.5, 4, ramp('#f0ece0'), { flat: true }); s.ell(8, 8, 2.6, 2.6, ramp('#5a8ac8')); s.dot(8, 8, ramp('#1a1a28')); s.fix(7, 7, '#ffffff'); s.line(2, 3, 5, 5, ramp('#6a5a4a')); s.line(14, 3, 11, 5, ramp('#6a5a4a')); }),
    heist: P(s => { const bag = ramp('#8a6a4a'); s.ell(8, 10, 5.5, 5, bag); s.rect(6, 3, 4, 3, bag); s.line(5, 5, 11, 5, ramp('#4a3020')); s.fix(7, 10, '#f0d070'); s.fix(8, 9, '#f0d070'); s.fix(9, 10, '#f0d070'); s.fix(8, 11, '#f0d070'); }),
    cross: P(s => { const a = ramp('#c9a46a'), b = ramp('#ef8a3a'), l = ramp('#5a9a3a'); s.line(8, 14, 8, 8, l); s.ell(5, 5, 3, 2.6, a); s.ell(11, 5, 3, 2.6, b); s.line(5, 7, 8, 9, l); s.line(11, 7, 8, 9, l); s.ell(8, 12, 1.8, 1.4, ramp('#e0a83a')); }),
  });
}
})();
