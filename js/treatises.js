/* Treatises (programme step 5, 24 Dec 2026: "A new way to do something"): from Scholarship 40 the hero writes books. Each
   takes eight hours of one study slot, stands on the bookshelf by the hearth when it is done (js/remember.js draws the
   spines, js/hand_library_1.js the covers) and lets the hero do one new thing about its subject, for good:
   - a town (40, 50): its local supplies are sold to you in any shop (DQ.supplyAnywhere, js/local_standing.js);
   - a family of creatures (60, 70): when you track one you say which of its ordinary drops you are after. That one turns
     up twice as often and the other ordinary ones half as often (DQ.dropPull, js/engine.js); coins, chests and named
     things keep their odds;
   - a material (80, 90): a new recipe, or melting smithed gear back into bars;
   - and at 99 a book about yourself, with a title to wear.
   Everything is a row of D.TREATISES. Saved: S.research.done like any study, and S.after { creature: drop }. The two hooks
   and recipes have safe defaults in js/util.js, so leaving this file out leaves Scholarship ending at Tier IV. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, ico } = Q;
if (!D.TECHS || !D.STUDY_SHELVES) return;
const HOURS = 8;
const town = (id, name, line) => ({ id: 'town_' + id, shelf: 5, town: id, name, line });
const kin = (id, lvl, name, of, line, ids) => ({ id: 'kin_' + id, shelf: 6, lvl, name, of, line, kin: ids.trim().split(/\s+/) });
const T40 = ['willowbrook', 'mossbarrow', 'saltmere', 'ironpeak'];
D.TREATISES = [
  town('willowbrook', 'Withy Green, Street by Street', 'There is only the one street, so it’s mostly about the ducks.'),
  town('mossbarrow', 'Market Days of Mossbarrow', 'Who sells what, and who says they do.'),
  town('saltmere', 'Saltmere and Its Smells', 'Forty pages. Thirty-one of them are fish.'),
  town('ironpeak', 'Who Lives in the Cold Edge', 'You knocked on every door in the cliff. Two of them were cupboards.'),
  town('gloomfen', 'Mucklefen on Stilts', 'The first draft fell in.'),
  town('emberfall', 'Smeltham: Mind the Lava', 'It says so on the back as well.'),
  town('skyreach', 'Every Step in Highstairs', 'Four thousand and eleven. You counted them twice to be sure.'),
  town('hollow', 'The Hollow Crown, Room by Room', 'Three hundred rooms, and one with a kettle on.'),
  kin('goblins', 60, 'Goblins at Home', 'goblins and kobolds', 'They keep a very tidy cave, as it happens.', 'goblin goblin_slinger goblin_hexer goblin_raider goblin_brute kobold'),
  kin('small', 60, 'Rats: The Facts', 'rats, moths, spiders and mites', 'Fact one is that they’ve had a corner of the book.', 'rat lanternmoth thicket_spider mossback_spider furnacemite'),
  kin('plants', 60, 'Plants That Bite', 'things with roots', 'Best read at arm’s length.', 'tattercap rootbound reedstalker nullbloom brambleback'),
  kin('water', 60, 'Leeches, a Personal Account', 'whatever lives in the water', 'You went in up to the knee for this one.', 'rilljaw reef_serpent giant_leech bogsnapper'),
  kin('robbers', 60, 'Pirates, Poachers and Worse', 'robbers, pirates and witches', 'Written from memory, because they took the notes.', 'poacher grave_robber bramble_witch tide_thief bandit smuggler pirate_bosun sea_hag pirate raider bog_hag ash_cultist emberlord sky_pirate galehermit'),
  kin('cold', 70, 'What the Yeti Eats', 'wolves, bats and things with thick coats', 'Turnips, mainly. Nobody was more surprised than you.', 'wolf dire_wolf icewolf yeti bat rimewing harpy'),
  kin('dead', 70, 'Ghosts and How to Tell', 'the dead who got up again', 'If you can see the wallpaper through them, that’s one.', 'scarecrow barrow_ghoul drowned_sailor kelplantern snowcoil ice_wight zombie murkbell skeleton fen_ghoul wraith ashveil ember_wraith voidknight echohusk shade paleorbit threadsaint hollow_wight'),
  kin('stone', 70, 'Walking Rocks', 'golems, giants and trolls', 'The hard part was telling them from the other rocks.', 'mudling wreckling cairnmimic troll siltmarionette cinderloom magma_golem golem storm_elemental thunderloom cloud_giant'),
  kin('dragons', 70, 'Dragons, Mostly from a Distance', 'dragons and their relations', 'There’s one chapter from close up. It’s short.', 'imp hound drake wyvern void_stalker horror'),
  { id: 'mat_metal', shelf: 7, lvl: 80, name: 'The Second Melt', line: 'A bad sword is only a good bar that’s been talked into something.', cost: { bar_adamant: 20 },
    does: 'You can melt smithed weapons and armour back into half their bars, from the backpack or the bank.' },
  { id: 'mat_wood', shelf: 7, lvl: 80, name: 'Two Planks Are Better', line: 'Glue, patience, and something heavy to stand on it.', cost: { plank_yew: 40 }, tab: 'Layered planks',
    does: 'Carpentry can press two planks of one wood into a plank of the next.' },
  { id: 'mat_cloth', shelf: 7, lvl: 80, name: 'Felt, and How It Is Felted', line: 'You get it wet and lose your temper with it.', cost: { wolf_pelt: 40 }, tab: 'Felt',
    does: 'Crafting can beat pelts into cloth.' },
  { id: 'mat_gems', shelf: 7, lvl: 90, name: 'Splitting Stones', line: 'Hold it to the light, find the line, and then don’t sneeze.', cost: { gem_ruby: 10 }, tab: 'Split gems',
    does: 'Crafting can split a gem into two of the kind below it.' },
  { id: 'mat_seeds', shelf: 7, lvl: 90, name: 'Save Your Seeds', line: 'All that money at the seed merchant’s, and they were in there the whole time.', cost: { crop_moonmelon: 20 }, tab: 'Seeds',
    does: 'The farm’s processing bench can take a seed out of any crop you’ve grown, hybrids too.' },
  { id: 'memoir', shelf: 7, lvl: 99, name: 'Nobody Asked', line: 'Your life in Idlewick, by you. Peg says there’s a chapter she’d like taken out.', title: 'Author of Idlewick',
    does: 'A title to wear, “Author of Idlewick”, and the last space on the shelf by the fire.' }
];
const COST = { 5: { coins: 40000, feather: 40, cloth: 5 }, 6: { coins: 80000, feather: 60, cloth: 8 }, 7: { coins: 150000, feather: 80, cloth: 10 } };
/* the three new shelves, under the four tiers */
D.STUDY_SHELVES.push({ n: 5, name: 'Towns', title: 'Treatises on towns', lvl: 40, book: 'town_saltmere' }, { n: 6, name: 'Creatures', title: 'Treatises on creatures', lvl: 60, book: 'kin_goblins' }, { n: 7, name: 'Materials', title: 'Treatises on materials', lvl: 80, book: 'mat_wood' });
/* a cover (js/hand_library_1.js, _2.js) at the card's 64, the desk's 128 or half size on a shelf's row */
const A = Q.pixelArt, H = A && A.HANDMADE, spr = new Map(), sprite = (id, lw) => { const k = id + '@' + lw; if (!spr.has(k)) spr.set(k, H.spr(H.made.pic['book:' + id], 64, 64, lw, lw)); return spr.get(k); };
const art = (id, px) => { if (!H || !H.made.pic['book:' + id]) return Q.artImage('skill', 'research', px); if (px < 64) return A.img(A.url('booksmall:' + id, sprite(id, 32)), 32, 32, 32); return A.img(px >= 128 && A.fineUrl ? A.fineUrl('book:' + id, 2, sprite(id, 64)) : A.url('book:' + id, sprite(id, 64)), 64, 64, px, 'px-big'); };
for (const s of D.STUDY_SHELVES) if (s.book) s.art = px => art(s.book, px);
const beaten = m => ((S().beast || {}).kills || {})[m] > 0;
for (const b of D.TREATISES) {
  if (b.town) { b.lvl = T40.includes(b.town) ? 40 : 50; b.does = `Any shop will sell you ${D.TOWN[b.town].name}’s local supplies, once the building they come from is mended.`; b.gate = () => (S().towns[b.town] && (S().towns[b.town].visited || Q.townUnlocked(b.town)) ? '' : `Reach ${D.TOWN[b.town].name}`); }
  if (b.kin) { b.does = `When you track ${b.of}, you can say which of their ordinary drops you’re after. It turns up twice as often, and the others half as often.`; b.gate = () => (b.kin.some(beaten) ? '' : 'Beat one of these creatures first'); }
  const t = { id: b.id, br: 'trade', tier: b.shelf, lvl: b.lvl, name: b.name, desc: b.does, line: b.line, fx: {}, cost: Object.assign({}, COST[b.shelf], b.cost), mins: HOURS * 60, req: [], treatise: true, gate: b.gate, art: px => art(b.id, px) };
  if (b.title) t.cost.coins = 250000; b.tech = t; D.TECHS.push(t); D.TECH[b.id] = t;
}
const BY = Object.fromEntries(D.TREATISES.map(b => [b.id, b])), written = id => !!S() && Q.techDone(id);
Q.treatisesWritten = () => (S() ? D.TREATISES.filter(b => written(b.id)).map(b => ({ id: b.id, name: b.name, shelf: b.shelf })) : []);
/* the first book a level opened that isn't written yet: where its note leads */
Q.treatiseNext = (shelf, lvl) => { const L = D.TREATISES.filter(b => b.shelf === shelf && b.lvl === lvl), b = L.find(b => !written(b.id)) || L[0]; return b ? b.id : null; };
/* what a level opens, said at the level */
{ const U = D.UNL.research = D.UNL.research || {}, say = (l, t) => { (U[l] = U[l] || []).push(t); }; say(40, 'Write books on towns'); say(50, 'Write four more books on towns'); say(60, 'Write books on creatures'); say(70, 'Write four more books on creatures'); say(80, 'Write books on materials'); say(90, 'Write books on gems and seeds'); say(99, 'Write a book about yourself'); }

/* ---------- towns ---------- */
Q.supplyAnywhere = id => written('town_' + id);

/* ---------- creatures: S.after { creature: drop } ---------- */
const kinOf = {}; for (const b of D.TREATISES) if (b.kin) for (const m of b.kin) kinOf[m] = b.id;
const GEAR = 'gear', plainGear = it => !!it && (it.type === 'gear' || it.type === 'ammo') && !it.unique, material = it => !!it && !['gear', 'ammo', 'container', 'relic'].includes(it.type) && !it.unique && !it.keepsake;
/* the choices for a creature: each ordinary material of its own you have found, and its town's plain gear as one */
Q.dropChoices = m => { if (!m || !m.drops || m.boss || m.mini) return []; const seen = (S().seen && S().seen.items) || {}, ids = [...new Set(m.drops.map(d => d[0]))];
  return ids.filter(id => material(D.ITEMS[id]) && seen[id]).map(id => ({ id, name: D.ITEMS[id].name })).concat(ids.some(id => plainGear(D.ITEMS[id])) ? [{ id: GEAR, name: 'Weapons and armour' }] : []); };
Q.dropAfter = m => { const id = m && kinOf[m.id]; if (!id || !written(id)) return null; const a = (S().after || {})[m.id]; return a && Q.dropChoices(m).some(c => c.id === a) ? a : null; };
Q.dropPull = (m, id) => { if (!Q.act || !Q.act.track || Q.act.id !== m.id) return 1; const a = Q.dropAfter(m); if (!a) return 1; const it = D.ITEMS[id], k = plainGear(it) ? GEAR : material(it) ? id : null; return !k ? 1 : k === a ? 2 : .5; };
UI.afterPick = id => { const m = D.MON[id]; if (!m || !kinOf[id] || !written(kinOf[id])) return ''; const list = Q.dropChoices(m); if (!list.length) return '';
  const pic = c => `<span class="lw-dd-pic">${c.id === GEAR ? ico('sword') : Q.itemIco(D.ITEMS[c.id])}</span>`;
  return UI.dropdown({ id: 'after-' + id, label: 'Looking for', value: Q.dropAfter(m) || '', act: { do: 'dropafter', a: id }, options: [{ value: '', label: 'Anything', note: 'Every drop at its usual chance' }].concat(list.map(c => ({ value: c.id, label: c.name, icon: pic(c), note: 'Twice as often while you track it, the rest half as often' }))) }); };
UI.DO.dropafter = (id, v) => { const m = D.MON[id]; if (!m || !kinOf[id]) return; const A = S().after = S().after || {}; if (v && Q.dropChoices(m).some(c => c.id === v)) A[id] = v; else delete A[id]; Q.sfx && Q.sfx('tab'); Q.save && Q.save(); UI.render(false); };

/* ---------- materials: recipes that do not exist until the book is written, so nothing names them before (sync) ---------- */
const RECS = {}, add = (book, skill, id, name, lvl, xp, t, inn, out, ev, verb) => { if (!Object.keys(inn).concat(Object.keys(out)).every(k => D.ITEMS[k])) return; const r = { id, skill, tab: BY[book].tab, name, lvl, xp, t, in: inn, out, ev, verb, treatise: book }; RECS[id] = r; (BY[book].recipes = BY[book].recipes || []).push(id); };
const nm = id => D.ITEMS[id].name;
[['oak', 'normal', 10, 16], ['willow', 'oak', 22, 23], ['maple', 'willow', 38, 34], ['yew', 'maple', 52, 43], ['magic', 'yew', 68, 54], ['elder', 'magic', 82, 62]].forEach(([to, from, lvl, xp]) => add('mat_wood', 'carpentry', 'layer_' + to, `Layered ${nm('plank_' + to).toLowerCase()}`, lvl, xp, 2200, { ['plank_' + from]: 2 }, { ['plank_' + to]: 1 }, 'carve', 'Press'));
[['fur_pelt', 4, 'Fur felt', 20, 26], ['wolf_pelt', 2, 'Wolf felt', 28, 30], ['frost_pelt', 1, 'Frost felt', 36, 34]].forEach(([p, n, name, lvl, xp]) => add('mat_cloth', 'crafting', 'felt_' + p, name, lvl, xp, 2600, { [p]: n }, { cloth: 1 }, 'craft', 'Beat'));
[['emerald', 'sapphire', 40, 40], ['ruby', 'emerald', 55, 60], ['diamond', 'ruby', 70, 90]].forEach(([from, to, lvl, xp]) => add('mat_gems', 'crafting', 'split_' + from, `Split ${from}`, lvl, xp, 3600, { ['gem_' + from]: 1 }, { ['gem_' + to]: 2 }, 'craft', ''));
for (const c of (D.CROPS || []).slice().sort((a, b) => a.lvl - b.lvl)) add('mat_seeds', 'farming', 'seed_from_' + c.id, `${c.name} seed`, c.lvl, Math.round(8 + c.lvl * .35), 1800, { ['crop_' + c.id]: 1 }, { ['seed_' + c.id]: 1 }, 'process', 'Save');
const sync = st => { const done = (st && st.research && st.research.done) || {}; for (const r of Object.values(RECS)) { const L = D.RLIST[r.skill] = D.RLIST[r.skill] || [], i = L.indexOf(r);
  if (done[r.treatise]) { D.RECIPES[r.id] = r; if (i < 0) L.push(r); } else { delete D.RECIPES[r.id]; if (i >= 0) L.splice(i, 1); } } };
Q.treatiseRecipes = () => sync(S());
{ const new0 = Q.newState; if (new0) Q.newState = (...a) => { const st = new0(...a); sync(st); return st; }; }
Q.on('research', () => sync(S()));
{ const group0 = Q.recipeGroup; if (group0) Q.recipeGroup = r => (r && r.treatise ? { g: r.tab } : group0(r)); }
/* melting: smithed gear made of one kind of bar goes back to half its bars */
const MELT = {}; for (const r of D.RLIST.smithing || []) { const o = Object.keys(r.out)[0], i = Object.entries(r.in), it = D.ITEMS[o]; if (it && it.slot && it.type === 'gear' && !it.unique && r.out[o] === 1 && i.length === 1 && /^bar_/.test(i[0][0]) && i[0][1] > 1 && !MELT[o]) MELT[o] = [i[0][0], Math.floor(i[0][1] / 2)]; }
Q.meltInto = id => (written('mat_metal') && MELT[id] ? { bar: MELT[id][0], n: MELT[id][1] } : null);
Q.melt = (id, qty, from) => { const m = Q.meltInto(id), store = from === 'bank' ? S().bank : S().inv; if (!m || Q.forecasting) return 0; qty = Math.min(Math.floor(qty), store[id] || 0); if (!(qty > 0)) return 0;
  /* an inscribed or warded copy is kept back, as in bulk sales */
  if (Q.wardedSale && Q.wardedSale(id, qty, from, qty > 1)) { Q.toast('A ward inscription keeps this out of the fire. Melt the others one at a time.', true); return 0; }
  const before = JSON.parse(JSON.stringify(S())); if (Q.moveInscriptions) Q.moveInscriptions(id, from, null, qty); store[id] -= qty; if (!store[id]) delete store[id]; Q.give(m.bar, m.n * qty); Q.invDirty = true;
  if (Q.save && Q.save() === false) { Q.S = before; Q.invDirty = true; return 0; } Q.sfx && Q.sfx('sizzle'); Q.emit && Q.emit('shop'); return qty; };
UI.DO.melt = (id, n, el) => { const from = (el && el.dataset && el.dataset.from) || UI.selFrom || 'pack', have = (from === 'bank' ? S().bank : S().inv)[id] || 0, m = Q.meltInto(id), done = Q.melt(id, n === 'all' ? have : 1, from); if (done && Q.toast) Q.toast(`${done * m.n} ${nm(m.bar).toLowerCase()}${done * m.n === 1 ? '' : 's'} out of the fire`); UI.renderHud && UI.renderHud(); UI.render(false); };
{ const d0 = UI.detail; if (d0) UI.detail = (id, from) => { const h = d0(id, from), m = id && Q.meltInto(id); if (!m) return h; const have = (from === 'bank' ? S().bank : S().inv)[id] || 0; if (!have) return h; const bar = nm(m.bar).toLowerCase(), b = (n, v) => `<button class="btn" data-do="melt" data-a="${id}" data-b="${v}" data-from="${from}">Melt ${v === 'all' ? 'all ' : ''}into ${n} ${bar}${n === 1 ? '' : 's'}</button>`;
    return h.replace('</div><div class="detail-info">', `${b(m.n, 1)}${have > 1 ? b(m.n * have, 'all') : ''}</div><div class="detail-info">`); }; }

/* ---------- the memoir's title ---------- */
if (D.QUEST_TITLES) { D.QUEST_TITLES.author = BY.memoir.title; const e0 = Q.questTitleEarned; Q.questTitleEarned = id => (id === 'author' ? written('memoir') : e0(id)); }

/* ---------- on the study page: the joke under the effect, and where to use a finished book ---------- */
const GO = b => b.town ? ['shop', 'Open the shop'] : b.kin ? ['combat', 'Open Combat'] : b.id === 'mat_metal' ? ['character', 'Open the backpack'] : b.tab ? ['', `Open ${b.tab.toLowerCase()}`] : null;
for (const b of D.TREATISES) b.tech.extra = st => { if (st === 'locked') return ''; const go = st === 'done' && GO(b), worn = b.title && st === 'done';
  return `<p class="treatise-line">${esc(b.line)}</p>${go ? `<div class="btnrow"><button type="button" class="btn" data-do="treatiseuse" data-a="${b.id}">${esc(go[1])}</button></div>` : ''}${worn ? `<div class="btnrow"><button type="button" class="btn" data-do="treatiseuse" data-a="${b.id}">${S().title === 'quest:author' ? 'Take the title off' : 'Wear the title'}</button></div>` : ''}`; };
UI.DO.treatiseuse = id => { const b = BY[id]; if (!b || !written(id)) return;
  if (b.title) { Q.setTitle(S().title === 'quest:author' ? null : 'quest:author'); Q.save && Q.save(); UI.renderHud && UI.renderHud(); return UI.render(false); }
  if (b.town) { UI.shopTab = 'local'; UI.localTown = b.town; return Q.go('shop'); }
  if (b.recipes) { const r = RECS[b.recipes[0]]; UI.tab[r.skill] = b.tab; if (r.skill === 'farming') UI.estateSection = 'process'; return Q.go(D.SK[r.skill].page); }
  Q.go(GO(b)[0]); };

/* the save: unknown creatures and drops go quietly */
(Q.saveChecks = Q.saveChecks || []).push(st => { sync(st); if (!st || !st.after) return; if (typeof st.after !== 'object' || Array.isArray(st.after)) { delete st.after; return; } for (const [m, d] of Object.entries(st.after)) if (!D.MON[m] || !kinOf[m] || (d !== GEAR && !D.ITEMS[d])) delete st.after[m]; });
D.TREATISE_KIN = kinOf;
})();
