/* Idlewick: skill depth, stage 2, batch 1 (owner, 30 Nov 2026; docs/skill-depth.md; the pots, long jobs and notoriety moved
   out on 25 Dec 2026 to js/fish_pots.js, js/grove.js, js/mine.js and js/thief_round.js). What stays here:
     bait       Fishing 10: each fish prefers one bait (deterministic from its id); learned after the first catch with a
                bait (S.depth.baitKnown); its favourite +10% double catch and rare finds x1.5, any other +3%; one a catch.
                Every fish keeps its own choice (S.depth.baitBy), away too: none, one bait, or 'try', which works through
                the baits you hold until it finds the favourite and then stays on it
     poles      Woodcutting 30: coppicing also cuts coppice poles (half the swings), for pots and traps
     farming    50 cross-breeding: two different crops side by side can give a hybrid seed (three real crops with art);
                60 livestock lines: animals raise young, two at a time, and you keep one (js/farm_young.js)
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
const Z = () => { const z = DQ.depthState(); if (!z.baitKnown || typeof z.baitKnown !== 'object') z.baitKnown = {}; if (!z.baitBy || typeof z.baitBy !== 'object') z.baitBy = {}; return z; };
DQ.depthGather = Z;
(DQ.saveChecks = DQ.saveChecks || []).push(result => { const z = result.depth; if (!z || typeof z !== 'object') return;
  for (const k of ['baitKnown', 'baitBy']) if (!z[k] || typeof z[k] !== 'object' || Array.isArray(z[k])) z[k] = {};
  /* a save from when there was one bait for every fish: each keeps it, unless it's known not to like it */
  if (z.bait && D.FISH_BAITS.includes(z.bait)) for (const n of D.NODES.fish) if (z.baitBy[n.id] === undefined && (z.baitKnown[n.id] || {})[z.bait] !== 0) z.baitBy[n.id] = z.bait;
  delete z.bait; for (const [f, b] of Object.entries(z.baitBy)) if (!D.NODE['fish:' + f] || !(b === 'try' || D.FISH_BAITS.includes(b))) delete z.baitBy[f];
  delete z.heist; delete z.heistAt; delete z.heists; });
/* one atomic step: change, save, or put everything back */
const atomic = (fn, fail) => { if (DQ.forecasting || !S()) return false; const before = JSON.parse(JSON.stringify(S())); let r;
  try { r = fn(); } catch (e) { r = false; }
  if (r === false || r == null) { restore(before); return false; }
  if (DQ.save && !DQ.save()) { restore(before); DQ.toast && DQ.toast(fail || 'That couldn’t be saved, so nothing has changed. Please try again.', true); return false; }
  return r; };
const restore = before => { DQ.S = before; DQ.xpAliases && DQ.xpAliases(DQ.S); DQ.fxDirty && DQ.fxDirty(); DQ.invDirty = true; };
const addItem = (id, o) => { if (!D.ITEMS[id]) D.ITEMS[id] = Object.assign({ id, buy: 0 }, o); return D.ITEMS[id]; };
const addRecipe = r => DQ.depthAddRecipe && DQ.depthAddRecipe(r);
/* the uses the every-item-has-a-use rule counts (tests/item-uses.cjs reads D.DEPTH_USES) */
const USES = D.DEPTH_USES = { bait: {}, pots: {}, season: { ground_pepper: 1 } }; /* Cooking's Pepper seasoning spends one a dish (js/depth.js) */

/* ================= Fishing: the bait each fish prefers ================= */
addItem('cut_bait', { name: 'Cut bait', type: 'craft', ic: 'fish', col: '#d8806a', val: 1, desc: 'Minnow, chopped small. Gulls will follow you.' });
addItem('bread_paste', { name: 'Bread paste', type: 'craft', ic: 'bread', col: '#e8d6a0', val: 1, desc: 'Bread worked into a ball with a little water. Carp like it.' });
addItem('feather_fly', { name: 'Feathered fly', type: 'craft', ic: 'feather', col: '#c87a4a', val: 2, desc: 'A hook with a twist of feather on it. From underneath it looks like a fly.' });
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
/* what a fish is set to: null, 'try' or a bait */
DQ.baitFor = fish => Z().baitBy[fish] || null;
const usable = b => D.FISH_BAITS.includes(b) && baitAllowed(b) && DQ.have(b) > 0;
/* the bait on the next catch: this fish's own choice, held, and the step reached */
DQ.depthBaitNow = (fish = DQ.act && DQ.act.kind === 'fish' ? DQ.act.id : null) => { if (!fish || !baitOn()) return null; const b = Z().baitBy[fish]; if (!b) return null; if (b !== 'try') return usable(b) ? b : null;
  const known = Z().baitKnown[fish] || {}, liked = D.FISH_BAITS.find(x => known[x] === 1); return liked ? (usable(liked) ? liked : null) : D.FISH_BAITS.find(x => known[x] === undefined && usable(x)) || null; };
/* ♥ liked, ✗ ignored, ? not tried yet: only what a catch with it has told you */
DQ.depthBaitVerdict = (fish, bait) => { const k = (Z().baitKnown[fish] || {})[bait]; return k === 1 ? 'like' : k === 0 ? 'no' : 'unknown'; };
const MARK = { like: '♥', no: '✗', unknown: '?' };
const baitBonus = key => { if (!key || !key.startsWith('fish:')) return null; const b = DQ.depthBaitNow(key.slice(5)); if (!b) return null; return DQ.fishBait(key.slice(5)) === b ? 'like' : 'other'; };
{ const x0 = DQ.depthDblExtra; DQ.depthDblExtra = (sk, key) => (x0 ? x0(sk, key) : 0) + (sk === 'fishing' ? ({ like: .10, other: .03 }[baitBonus(key)] || 0) : 0); }
{ const r0 = DQ.depthRareExtra; DQ.depthRareExtra = (sk, key) => (r0 ? r0(sk, key) : 1) * (sk === 'fishing' && baitBonus(key) === 'like' ? 1.5 : 1); }
/* after the catch (the double and the rare roll used the bait): one bait goes, and the fish's taste is learned */
const baitAfter = (key, made) => { if (!made || !key.startsWith('fish:')) return; const fish = key.slice(5), z = Z(), b = DQ.depthBaitNow(fish); if (!b) return;
  DQ.take(b, 1); const known = z.baitKnown[fish] || (z.baitKnown[fish] = {});
  if (known[b] === undefined) { const like = DQ.fishBait(fish) === b; known[b] = like ? 1 : 0; const fn = lc(nm((D.NODE['fish:' + fish] || {}).item) || fish).replace(/^raw /, '');
    if (like && z.baitBy[fish] === 'try') z.baitBy[fish] = b;
    say(like ? `The ${fn} loves ${lc(nm(b))}. ♥` : `The ${fn} ignores ${lc(nm(b))}. ✗`, like ? 'good' : '');
    note({ key: 'dpbait:' + fish, icon: 'fish', col: like ? '#e86a8a' : '#a8a8a8', title: like ? `${MARK.like} Its favourite bait` : `${MARK.no} Not its favourite`, text: `${nm(b)} at ${(D.NODE['fish:' + fish] || {}).name || fish}.` }); }
  if (DQ.have(b) < 1 && !DQ.supplyBait(b)) say(`You are out of ${lc(nm(b))}. Fishing on without bait.`, ''); };

/* ================= Fishing: the pots themselves (js/fish_pots.js sets them) ================= */
addItem('fish_pot', { name: 'Fish pot', type: 'craft', ic: 'basket', col: '#b8904a', val: 12, desc: 'A willow pot with a funnel at one end. Fish swim in and can’t find the way back.' });
USES.pots.fish_pot = 1;

/* ================= Woodcutting: coppice poles ================= */
addItem('coppice_pole', { name: 'Coppice pole', type: 'resource', ic: 'log', col: '#a88a5a', val: 3, desc: 'A young pole off a coppiced stump, straight and springy.' });
addRecipe({ id: 'craft_pole_pot', skill: 'crafting', tab: 'Field supplies', name: 'Fish pot', lvl: 30, xp: 30, t: 3000, in: { coppice_pole: 4, string: 2 }, out: { fish_pot: 1 }, ev: 'craft' });
addRecipe({ id: 'craft_hazel_pot', skill: 'crafting', tab: 'Field supplies', name: 'Hazel fish pot', lvl: 26, xp: 26, t: 3200, in: { log_hazel: 3, string: 2 }, out: { fish_pot: 1 }, ev: 'craft' });
addRecipe({ id: 'craft_pole_trap', skill: 'crafting', tab: 'Field supplies', name: 'Pole-frame traps', lvl: 33, xp: 18, t: 2600, in: { coppice_pole: 3, string: 1 }, out: { wooden_trap: 2 }, ev: 'craft' });

/* ================= the two heirlooms: the ancient oak's (js/grove.js) and the one at the bottom of the mine (js/mine.js) ================= */
addItem('heir_ring_slab', { name: 'Ancient ring slab', type: 'curio', ic: 'log', col: '#c8945a', val: 900, rare: true, desc: 'A slice off the ancient tree. You got to four hundred rings and lost count.' });
addItem('heir_deep_lamp', { name: 'Lamp from the deep', type: 'curio', ic: 'gem', col: '#e8b84a', val: 900, rare: true, desc: 'It was burning at the bottom of the shaft when you got there.' });
if (D.DEPTH_RARE) for (const [id, sk] of [['heir_ring_slab', 'woodcutting'], ['heir_deep_lamp', 'mining']]) D.DEPTH_RARE[id] = { item: id, spot: null, skill: sk, heir: true };

/* ================= Farming: cross-breeding and livestock lines ================= */
const HYB = [
  { id: 'butterspud', name: 'Butterspud', a: 'potato', b: 'pumpkin', col: '#e0a83a', lvl: 53, secs: 450, yld: [3, 6], pxp: 85, hxp: 140, sell: 75, desc: 'A potato that’s orange inside. It tastes of pumpkin, and already of butter.' },
  { id: 'rosehead', name: 'Rosehead cabbage', a: 'cabbage', b: 'strawberry', col: '#d86a8a', lvl: 57, secs: 480, yld: [3, 5], pxp: 95, hxp: 150, sell: 90, desc: 'A pink cabbage that smells of strawberries. The slugs leave it alone.' },
  { id: 'honeyberry', name: 'Honeyberry', a: 'strawberry', b: 'goldleaf', col: '#f0b030', lvl: 61, secs: 510, yld: [3, 6], pxp: 100, hxp: 165, sell: 110, desc: 'Golden berries that taste of honey and stick to your fingers.' }];
D.HYBRIDS = HYB;
for (const h of HYB) { if (D.CROP && D.CROP[h.id]) continue;
  const c = { id: h.id, name: h.name, col: h.col, lvl: h.lvl, secs: h.secs * 4, yld: h.yld, pxp: h.pxp * 6, hxp: h.hxp * 6, hybrid: [h.a, h.b] };
  D.CROPS.push(c); D.CROP[h.id] = c;
  addItem('seed_' + h.id, { name: h.name + ' seeds', ic: 'seed', col: h.col, val: Math.floor(h.sell / 2), type: 'seed', hybrid: true });
  addItem('crop_' + h.id, { name: h.name, ic: 'crop', col: h.col, val: h.sell, type: 'crop', desc: h.desc });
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
  if (linesOn()) { a.dpCol = (a.dpCol || 0) + n; if (a.dpCol >= D.LINE.young) { a.dpCol -= D.LINE.young; a.dpGen = (a.dpGen || 1) + 1; DQ.qev && DQ.qev('generation', '*');
    if (!a.dpTrait) a.dpTrait = DQ.pick(Object.keys(D.LINE.traits));
    /* two young: one takes after its mother and stays unless you say otherwise, the other has a trait of its own (js/farm_young.js) */
    if (DQ.youngBorn && DQ.youngBorn(a, i)) return got;
    say(`${a.name} raised young: generation ${a.dpGen}, ${lc(D.LINE.traits[a.dpTrait].name)}.`, 'good');
    note({ key: 'dpline:' + i, icon: 'paw', col: A.col, title: `${a.name}’s line: generation ${a.dpGen}`, text: `${D.LINE.traits[a.dpTrait].name}: ${lc(D.LINE.traits[a.dpTrait].text)}.` }); } }
  return got; }; }
if (DQ.animalPeriod) { const p0 = DQ.animalPeriod; DQ.animalPeriod = a => p0(a) * (a && a.dpTrait === 'calm' && linesOn() ? .85 : 1); }
if (DQ.advanceWorld) { const w0 = DQ.advanceWorld; DQ.advanceWorld = dt => { const F = S() && S().farm, before = F ? F.animals.map(a => a.stored) : [];
  const r = w0(dt);
  if (F && linesOn()) F.animals.forEach((a, k) => { if (a.dpTrait !== 'hardy') return; const made = Math.max(0, a.stored - (before[k] || 0)); if (!made) return; a.dpFeed = (a.dpFeed || 0) + made * .25; while (a.dpFeed >= 1) { a.dpFeed--; F.feed++; } });
  return r; }; }

/* ================= one cycle: the systems that follow a catch, a swing or a lift ================= */
{ const c0 = DQ.depthCycle; DQ.depthCycle = (a, made, extra) => { const key = a && !DQ.forecasting ? ((extra && extra.key) || DQ.depthKey(a)) : null;
  c0(a, made, extra);
  if (!key || DQ.forecasting || !S()) return;
  try {
    if (key.startsWith('fish:')) baitAfter(key, made);
    else if (key.startsWith('wood:')) { if (made && DQ.depthMethod('woodcutting').id === 'coppice' && chance(.5)) DQ.grant('coppice_pole', 1); }
  } catch (e) { if (window.console) console.warn('depth stage 2', e); } }; }

/* ================= the page ================= */
const A = DQ.pixelArt;
const pic = (name, size = 32) => { const H = A && A.HANDMADE, hand = H && H.CONDS && H.CONDS[name], draw = hand ? () => H.sprOf(hand(), 16, 16) : PIC[name]; /* by hand, js/hand_places_4.js */
  const fk = size >= 32 && size % 16 === 0 ? size / 16 : 1, u = draw && A && A.url ? (fk > 1 && A.fineUrl ? A.fineUrl('dg:' + name, fk, draw) : A.url('dg:' + name, draw)) : ''; /* drawn at the detail it is shown */ return u ? `<img class="px ${size >= 32 ? 'dp-cpic ' : ''}dg-pic" src="${u}" width="${size}" height="${size}" alt="">` : ico('star'); };
const itemPic = (id, dim) => `<span class="activity-item-art dp-ipic ${dim ? 'blackout' : ''}" style="--art-size:32px">${DQ.itemIco && D.ITEMS[id] ? DQ.itemIco(D.ITEMS[id]).replace(/data-tip="[^"]*"/, '') : ''}</span>`;
const pips = (v, n = 5) => `<span class="dp-pips">${Array.from({ length: n }, (_, i) => `<i class="${i < v ? 'on' : ''}"></i>`).join('')}</span>`;
const dur = ms => { const m = Math.ceil(ms / MIN); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`; };
/* Fishing: the bait (a toggle with one bait known, a labelled dropdown with two or more) */
const knownBaits = () => D.FISH_BAITS.filter(b => baitAllowed(b) && (DQ.have(b) > 0 || DQ.itemDiscovered(b)));
const baitHtml = key => { const fish = key && key.startsWith('fish:') ? key.slice(5) : null; if (!baitOn() || !fish) return ''; const known = knownBaits(), set = DQ.baitFor(fish), cur = set === 'try' || known.includes(set) ? set : null;
  const verdict = b => DQ.depthBaitVerdict(fish, b), left = known.filter(b => verdict(b) === 'unknown').length, found = known.some(b => verdict(b) === 'like');
  const baitNote = b => { const n = DQ.have(b); return n ? `${fmt(n)} held, ${({ like: '10% extra catch', no: '3% extra catch', unknown: 'try it and see' })[verdict(b)]}` : 'None held'; };
  const tipOf = b => `${nm(b)}: ${fmt(DQ.have(b))} held.${({ like: ' Its favourite: chance of a double catch +10%, chance of finding a rare ×1.5.', no: ' Not its favourite: chance of a double catch +3%.', unknown: ' Try it to learn whether this fish likes it.' })[verdict(b)]} One a catch.`;
  if (!known.length) return `<span class="dp-chip dp-bait idle" data-dpk="bait" data-tip="text:${esc('Bait: each fish prefers one. Bait is made in Cooking and Crafting.')}">${pic('bait')}<b>No bait</b></span>`;
  const plain = b => DQ.itemIco ? DQ.itemIco(D.ITEMS[b]).replace(/data-tip="[^"]*"/, '') : '';
  return `<div class="dp-methods dp-baitdd" data-dpk="bait">${UI.dropdown({ id: 'bait-fishing', label: 'Bait', value: cur || 'none', act: { do: 'depthbait', a: fish },
    options: [{ value: 'none', label: 'No bait', icon: pic('bait', 16), note: 'Fish bite anyway', tip: 'No bait: fishing works as usual' },
      ...(found || known.length < 2 ? [] : [{ value: 'try', label: 'Try them all', icon: pic('bait', 16), note: left ? 'Until you find its favourite' : 'Its favourite is one you haven’t got', tip: 'One bait after another, until you find the one this fish likes. Then you stay on it.' }]),
      ...known.map(b => ({ value: b, label: `${nm(b)} ${MARK[verdict(b)]}`, icon: plain(b), note: baitNote(b), tip: tipOf(b) }))] })}</div>`; };
UI.DO = UI.DO || {};
/* each fish keeps its own (away too) */
UI.DO.depthbait = (fish, id) => { if (!D.NODE['fish:' + fish] || !(id === 'none' || id === 'try' || (D.FISH_BAITS.includes(id) && baitAllowed(id)))) return; if (id === 'none') delete Z().baitBy[fish]; else Z().baitBy[fish] = id; DQ.sfx && DQ.sfx('tab'); DQ.save && DQ.save(); UI.render && UI.render(false); };
/* Farming: what can cross, as one quiet chip */
const crossHtml = () => { if (!sys('farming', 'cross')) return ''; const known = HYB.filter(h => DQ.itemDiscovered ? DQ.itemDiscovered('seed_' + h.id) : DQ.have('seed_' + h.id));
  const tip = `Two different crops in neighbouring plots can cross: harvest one when the other is at least half grown. ${known.length ? `Found: ${known.map(h => `${h.name} (${D.CROP[h.a].name} × ${D.CROP[h.b].name})`).join(', ')}. ` : ''}${HYB.length - known.length ? `${HYB.length - known.length} still to find.` : 'You’ve found all three.'}`;
  return `<span class="dp-chip dp-cross" data-dpk="cross" data-tip="text:${esc(tip)}">${pic('cross')}<b>${known.length}/${HYB.length}</b></span>`; };
/* everything above goes into the skill's band (js/depth.js UI.depthBlock): choices beside the method, the rest in its row */
if (UI.depthBlock) { const b0 = UI.depthBlock; UI.depthBlock = (sk, key, o = {}) => { let h = b0(sk, key, o); if (!S() || (DQ.skillUnlocked && !DQ.skillUnlocked(sk))) return h;
  let top = '', row = '';
  try {
    if (sk === 'fishing') top = baitHtml(key);
    else if (sk === 'farming') row = crossHtml();
  } catch (e) { if (window.console) console.warn('depth stage 2 page', e); }
  if (o.part === 'choices') return h + top;
  if (o.part === 'notes') top = '';
  if (!top && !row) return h;
  if (!h) return `<div class="depth ${o.cls || ''}" data-skill="${sk}">${top ? `<div class="dp-tools">${top}</div>` : ''}<div class="dp-row">${row}</div></div>`;
  if (top) { const s = h.indexOf('>') + 1, r = h.indexOf('<div class="dp-row">'); if (r > 0) h = h.slice(0, s) + `<div class="dp-tools">${h.slice(s, r)}${top}</div>` + h.slice(r); }
  if (row) { const r = h.indexOf('<div class="dp-row">'); if (r > 0) h = h.slice(0, r + 20) + row + h.slice(r + 20); }
  return h; }; }
/* the fish cards: each fish's own bait, with a heart once you know it's the favourite (passive, the tooltip says what it means) */
const baitMarks = () => { try { if (UI.view !== 'fishing' || !baitOn() || typeof document === 'undefined') return;
  for (const el of document.querySelectorAll('#view .illustrated-choices [data-task-id]')) { const id = el.dataset.taskId, n = D.NODE['fish:' + id]; el.querySelector('.dp-bmark')?.remove(); const b = n && DQ.baitFor(id), now = b === 'try' ? DQ.depthBaitNow(id) : b; if (!now || el.classList.contains('locked') || lvl('fishing') < n.lvl) continue;
    const v = DQ.depthBaitVerdict(id, now); el.insertAdjacentHTML('beforeend', `<span class="dp-bmark ${v}" aria-label="${esc(`${nm(now)}: ${v === 'like' ? 'its favourite' : v === 'no' ? 'not its favourite' : 'not tried yet'}`)}">${MARK[v]}</span>`); } } catch (e) {} };
/* the pens: a line's generation and trait */
const penLines = () => { try { if (UI.view !== 'farming' || !linesOn() || typeof document === 'undefined') return; const F = S().farm;
  for (const el of document.querySelectorAll('#view .farm-sel[data-i]')) { const a = F.animals[+el.dataset.i]; el.querySelector('.dp-line')?.remove(); if (!a) continue; const t = a.dpTrait && D.LINE.traits[a.dpTrait], left = D.LINE.young - (a.dpCol || 0);
    const name = el.querySelector('.fs-t b'); if (!name) continue;
    name.insertAdjacentHTML('afterend', `<span class="dp-line" data-tip="text:${esc(`${t ? `${t.name}: ${lc(t.text)}. ` : ''}Raises young after ${left} more ${lc(nm(D.ANIMAL[a.id].prod))}; the young carry the line on.`)}">Gen ${a.dpGen || 1}${t ? `, ${t.name}` : ''}</span>`); } } catch (e) {} };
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
    cross: P(s => { const a = ramp('#c9a46a'), b = ramp('#ef8a3a'), l = ramp('#5a9a3a'); s.line(8, 14, 8, 8, l); s.ell(5, 5, 3, 2.6, a); s.ell(11, 5, 3, 2.6, b); s.line(5, 7, 8, 9, l); s.line(11, 7, 8, 9, l); s.ell(8, 12, 1.8, 1.4, ramp('#e0a83a')); }),
  });
}
})();
