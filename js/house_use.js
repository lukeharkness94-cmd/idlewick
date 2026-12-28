/* Idlewick: what a town house is for (owner, 24 Dec 2026: "Letters with a parcel", "Saves a work list", "Half").
   Every house starts as a strongroom, exactly as js/houses.js has it. Any house can be changed, for nothing, to one of two
   other things. Both pay half the rent, and it goes straight into the purse, so there is nothing to empty.
     guest   somebody you have met, whose own home is somewhere else, comes to stay. They stand in the room behind their
             table, walk that town instead of their own, and about every six hours of game time they write you a letter
             with something from their trade in it: Mabel sends cooked food, Old Brannoc ore, Ilsa fish. One house each.
             The goods go into the pack (or the bank) when the letter comes, so nothing waits and nothing is lost.
     work    a list of up to six jobs in one skill, each with how long to do it. One button starts it: the first job runs
             and the rest go into the queue. It can go round again until you stop it.
   Every house also has two spots for decor (js/decor.js, 'house:<town>') and one on the wall for a trophy or a champion's
   keepsake, which comes off the wall at home while it is there.
   Saved in S.houses[town]: use, lodger, mail (game time of the last letter), work { sk, loop, lists: { sk: [job] } },
   trophy ('trophy:<boss>' or 'champ:<creature>'); a list being worked through is S.workRun { town, loop }. Changing what
   a house is for pays out the strongbox first, and keeps the lodger and the lists for when you change it back. Rent and
   letters come live and while you are away, never in a forecast. tests/house-use.cjs. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S;
if (!D.HOUSES || !Q.houseOwned) return;
const esc = Q.esc || (s => String(s)), fmt = Q.fmt || (n => String(n)), HOUR = 3600000;
const GT = () => (S() && +S().gameTime) || 0, off = () => Q.forecasting || (Q.sim && Q.sim.on);
const townName = t => D.TOWN[t].name.replace(/^The /, '');
const FOLK = {}; for (const f of D.FOLK || []) FOLK[f.id] = f;

D.HOUSE_USE = {
  share: .5, jobs: 6, rule: 'time:60',
  uses: [
    { id: 'strong', name: 'Strongroom', ic: 'coin', line: 'Full rent, kept in the strongbox until you collect it.' },
    { id: 'guest', name: 'Guest room', ic: 'users', line: 'Half rent, paid to your purse. Somebody you’ve met stays here and writes to you.' },
    { id: 'work', name: 'Workshop', ic: 'smithing', line: 'Half rent, paid to your purse. Keeps a list of jobs and starts them in one click.' }
  ],
  /* a parcel is worth about three quarters of the rent the guest room gave up since the last one, and never more than so many */
  hours: 6, worth: .75
};
const U = D.HOUSE_USE;

/* ================= the rules ================= */
Q.houseUse = town => { const h = S() && Q.houseOwned(town) && S().houses[town]; return !h ? null : h.use === 'guest' || h.use === 'work' ? h.use : 'strong'; };
Q.houseShare = town => { const u = Q.houseUse(town); return u === 'guest' || u === 'work' ? U.share : 1; };
Q.houseBoxed = town => { const u = Q.houseUse(town); return u !== 'guest' && u !== 'work'; };
const H = town => S().houses[town];
const known = j => { if (!j || typeof j !== 'object') return false; const E = Q.KIND_EXT || {};
  return !!(j.kind === 'recipe' ? D.RECIPES[j.id] : j.kind === 'sail' ? (D.VOYAGE || {})[j.id] : j.kind === 'fight' || j.kind === 'alch' ? false : E[j.kind] && E[j.kind].valid && E[j.kind].valid(j.id) || D.NODE[j.kind + ':' + j.id]); };
const RULES = () => (D.STOP_RULES || []).map(r => r[0]);
const jobSkill = j => j.kind === 'recipe' ? (D.RECIPES[j.id] || {}).skill : (Q.KIND_EXT || {})[j.kind] ? (Q.KIND_EXT[j.kind].skillFor && Q.KIND_EXT[j.kind].skillFor(j.id)) || Q.KIND_EXT[j.kind].skill : (D.NODE[j.kind + ':' + j.id] || {}).skill;
/* the skills a workshop can be set up for (a corner of its own in the room, js/hand_house_1.js) */
D.WORKSHOP_SKILLS = ['fishing', 'woodcutting', 'mining', 'farming', 'hunting', 'thieving', 'cooking', 'smithing', 'crafting', 'carpentry', 'herbalism', 'enchanting', 'exploration', 'sailing', 'beastmastery', 'athletics'];

/* ---------- the save: js/houses.js calls this for each house it keeps ---------- */
(Q.houseFields = Q.houseFields || []).push((out, h, t, st) => { const gt = Math.max(0, +st.gameTime || 0);
  if (h.use === 'guest' || h.use === 'work') out.use = h.use;
  if (FOLK[h.lodger] && FOLK[h.lodger].town !== t) { out.lodger = h.lodger; out.mail = Number.isFinite(+h.mail) ? Math.min(gt, Math.max(0, +h.mail)) : gt; }
  if (typeof h.trophy === 'string' && (/^(trophy|champ):/.test(h.trophy) && D.MON[h.trophy.split(':')[1]] || /^(relic|curio|find|exhibit|wing|fitting):[\w-]+$/.test(h.trophy))) out.trophy = h.trophy;
  const w = h.work; if (!w || typeof w !== 'object') return; const lists = {};
  if (w.lists && typeof w.lists === 'object') for (const sk of D.WORKSHOP_SKILLS) { const L = Array.isArray(w.lists[sk]) ? w.lists[sk].filter(j => known(j) && jobSkill(j) === sk).slice(0, U.jobs).map(j => ({ kind: j.kind, id: j.id, rule: RULES().includes(j.rule) ? j.rule : U.rule })) : []; if (L.length) lists[sk] = L; }
  out.work = { sk: D.WORKSHOP_SKILLS.includes(w.sk) ? w.sk : null, lists }; if (w.loop) out.work.loop = true; });
/* nobody stays in two places, and nothing hangs on two walls */
(Q.saveChecks = Q.saveChecks || []).push(st => { const who = {}, what = {};
  for (const h of Object.values(st.houses || {})) { if (h.lodger) { if (who[h.lodger]) { delete h.lodger; delete h.mail; } else who[h.lodger] = 1; } if (h.trophy) { if (what[h.trophy]) delete h.trophy; else what[h.trophy] = 1; } }
  const r = st.workRun; if (r && (typeof r !== 'object' || !(st.houses || {})[r.town] || (st.houses[r.town].use !== 'work'))) delete st.workRun; });

const commit = (before, msg) => { if (Q.save && Q.save() === false) { Q.S = before; if (Q.xpAliases) Q.xpAliases(Q.S); if (Q.fxDirty) Q.fxDirty(); Q.invDirty = true; if (Q.toast) Q.toast(msg, true); return false; } return true; };
const copy = () => JSON.parse(JSON.stringify(S()));
/* the right-hand spot belongs to a strongroom's safe: a piece standing there goes back to the cupboard */
const safeHere = town => Q.houseUse(town) === 'strong' && !!(Q.safeFitted && Q.safeFitted(town));
Q.decorShut = (room, slot) => /^house:/.test(room) && slot === 1 && safeHere(room.slice(6)) ? 'The safe stands there.' : '';
Q.houseTidy = town => { const r = S().decor && S().decor.rooms && S().decor.rooms['house:' + town]; if (r && r[1] && safeHere(town)) { r[1] = null; if (!r[0]) delete S().decor.rooms['house:' + town]; } };

/* what a house is for: free, as often as you like. Rent in the strongbox is paid out first. */
Q.houseSetUse = (town, use) => { if (off() || !Q.houseOwned(town) || !U.uses.some(u => u.id === use) || Q.houseUse(town) === use) return false;
  const before = copy(), h = H(town), n = Q.houseHours(town), coins = n * Q.houseRent(town);
  if (n) { h.last = n >= Q.houseCap(town) ? GT() : h.last + n * HOUR; if (Q.addCoins) Q.addCoins(coins); else S().coins += coins; }
  if (S().workRun && S().workRun.town === town) Q.workEnd();
  if (use === 'strong') delete h.use; else h.use = use;
  if (use === 'guest') h.mail = GT();
  if (use === 'work') { h.work = h.work || { sk: null, lists: {} }; if (!h.work.sk) h.work.sk = firstSkill(); }
  Q.houseTidy(town);
  if (!commit(before, 'That could not be saved, so the house stays as it was.')) return false;
  if (coins && Q.log) Q.log(`${fmt(coins)} coins from the ${townName(town)} strongbox.`, 'good');
  if (Q.sfx) Q.sfx('equip'); if (Q.emit) Q.emit('house'); return true; };

/* ---------- the clock: half rent by the hour, and the lodger's letters ---------- */
const tick = () => { const all = S() && S().houses; if (!all) return; const gt = GT();
  for (const town of Object.keys(all)) { if (Q.houseBoxed(town) || !D.HOUSES[town]) continue; const h = all[town], n = Math.floor(Math.max(0, gt - h.last) / HOUR);
    if (n > 0) { h.last += n * HOUR; Q.addCoins(n * Q.houseRent(town)); if (!off() && UI.view === 'houses' && UI.renderHud) UI.renderHud(); }
    if (h.use === 'guest' && h.lodger) { if (!Number.isFinite(h.mail)) h.mail = gt; if (gt - h.mail >= U.hours * HOUR) { h.mail = gt; Q.lodgerPost(town); } } } };
{ const w0 = Q.advanceWorld; Q.advanceWorld = dt => { w0(dt); if (!Q.forecasting) tick(); }; }

/* ================= the guest room ================= */
/* what each trade sends: [the level it opens at, the item], read from the game's own lists */
const goods = (() => { const by = {}, node = k => (D.NODES[k] || []).map(n => [n.lvl, n.item]), rec = (skill, re) => Object.values(D.RECIPES).filter(r => r.skill === skill && !r.secret && !r.once).map(r => [r.lvl, Object.keys(r.out || {})[0]]).filter(([, id]) => re.test(id));
  const hides = {}; for (const a of D.HUNT_ANIMALS || []) for (const d of (Array.isArray(a) ? a[5] : a.drops) || []) if (/pelt|hide|fur/.test(d[0])) hides[d[0]] = Math.min(hides[d[0]] || 99, Array.isArray(a) ? a[2] : a.lvl);
  Object.assign(by, {
    fish: { skill: 'fishing', says: 'fish', of: node('fish') },
    ore: { skill: 'mining', says: 'ore', of: node('mine') },
    log: { skill: 'woodcutting', says: 'logs', of: node('wood').filter(([, id]) => /^log_/.test(id)) },
    plank: { skill: 'carpentry', says: 'planks', of: rec('carpentry', /^plank_(?!oiled)/) },
    bar: { skill: 'smithing', says: 'metal bars', of: rec('smithing', /^bar_/) },
    arrow: { skill: 'crafting', says: 'arrows', of: rec('crafting', /^arrow_/) },
    crop: { skill: 'farming', says: 'vegetables', of: (D.CROPS || []).map(c => [c.lvl, 'crop_' + c.id]) },
    farm: { skill: 'farming', says: 'eggs and milk', of: (D.ANIMALS || []).map(a => [a.lvl, a.prod]) },
    food: { skill: 'cooking', says: 'cooked food', of: Object.values(D.RECIPES).filter(r => r.skill === 'cooking' && r.burn && !r.secret).map(r => [r.lvl, Object.keys(r.out)[0]]).filter(([, id]) => D.ITEMS[id] && D.ITEMS[id].heal > 0) },
    hide: { skill: 'hunting', says: 'hides', of: Object.entries(hides).map(([id, l]) => [l, id]) },
    cloth: { skill: 'crafting', says: 'cloth', of: [[1, 'cloth']] },
    rune: { skill: 'magic', says: 'runes', most: 200, of: [[1, 'rune']] },
    shard: { skill: 'enchanting', says: 'element shards', most: 80, of: (D.ELEMENTS || []).map(e => [e.lvl, e.shard]) },
    gem: { skill: 'mining', says: 'gems', most: 8, of: [[1, 'gem_sapphire'], [35, 'gem_emerald'], [60, 'gem_ruby'], [85, 'gem_diamond']] } });
  for (const g of Object.values(by)) g.of = g.of.filter(([l, id]) => D.ITEMS[id] && l > 0).sort((a, b) => a[0] - b[0]).filter(([, id], i, all) => all.findIndex(x => x[1] === id) === i);
  return by; })();
D.LODGER_GOODS = goods;
D.LODGER_TRADE = { brannoc: 'ore', whisper: 'gem', hettie: 'cloth', wynn: 'hide', merrow: 'rune', wren: 'crop', orrin: 'log', mabel: 'food', bramble: 'farm', ilsa: 'fish', silt: 'gem', piers: 'food', tolla: 'bar', dagna: 'ore', brunn: 'food', grotta: 'bar', hrod: 'hide',
  sorrel: 'plank', lysa: 'crop', alder: 'crop', kael: 'bar', vess: 'arrow', aldous: 'food', seren: 'shard', herald: 'rune', hester: 'food', ignis: 'arrow', dunmore: 'ore', warden: 'shard', corwen: 'cloth', sibbie: 'arrow', pell: 'shard', marro: 'farm', rook: 'log' };
const tradeOf = id => goods[D.LODGER_TRADE[id]] || goods.crop;
/* the parcel for this house and this lodger: the best of their trade the hero could get themselves that still comes in a
   useful number, worth about three quarters of the rent given up in the hours between letters */
Q.lodgerParcel = (town, id) => { const g = tradeOf(id), L = Q.lvl(g.skill), most = g.most || 60, worth = Math.max(20, Q.houseFullRent(town) * (1 - U.share) * U.hours * U.worth);
  const open = g.of.filter(([l]) => l <= L), list = open.length ? open : g.of.slice(0, 1); if (!list.length) return null;
  const val = x => Math.max(1, (D.ITEMS[x] || {}).val || 1), enough = Math.min(8, most), pick = [...list].reverse().find(([, x]) => worth / val(x) >= enough) || list[0];
  return { id: pick[1], n: Math.max(1, Math.min(most, Math.round(worth / val(pick[1])))) }; };

Q.lodgingOf = id => { const all = (S() && S().houses) || {}; return Object.keys(all).find(t => all[t].lodger === id) || null; };
/* where somebody is staying just now (a town), or null when they are at home: js/town_walkers.js and People ask */
Q.folkStays = id => { const t = Q.lodgingOf(id); return t && Q.houseUse(t) === 'guest' ? t : null; };
Q.lodgerChoices = town => (Q.folkMet ? Q.folkMet() : []).filter(f => f.town !== town || f.drifter);
Q.houseInvite = (town, id) => { if (off() || Q.houseUse(town) !== 'guest') return false; const h = H(town); if (id ? h.lodger === id || !Q.lodgerChoices(town).some(f => f.id === id) : !h.lodger) return false;
  const before = copy(), was = id && Q.lodgingOf(id); if (was) { delete H(was).lodger; delete H(was).mail; }
  if (id) { h.lodger = id; h.mail = GT(); } else { delete h.lodger; delete h.mail; }
  if (!commit(before, 'That could not be saved, so nobody has moved.')) return false;
  if (Q.sfx) Q.sfx('equip'); if (Q.emit) Q.emit('house'); return true; };

/* a letter with a parcel. Each of them has two letters about staying with you (js/supper_data.js D.LODGER_LINES) and then
   the news they send anybody; once you have had all of those, only the parcel comes, with a line in the bell. A letter
   you have not opened yet has the next parcel added to it. */
const goodsText = g => Object.entries(g).map(([id, n]) => `${fmt(n)} ${Q.lowItem ? Q.lowItem(D.ITEMS[id].name) : D.ITEMS[id].name.toLowerCase()}`).join(' and ');
Q.lodgerPost = town => { const h = H(town), id = h && h.lodger, f = FOLK[id]; if (!f || Q.forecasting) return null; const p = Q.lodgerParcel(town, id); if (!p) return null;
  Q.grant(p.id, p.n); const L = S().letters && Array.isArray(S().letters.list) ? S().letters : null, V = (D.FOLK_LETTERS || {})[id];
  const parcel = () => { Q.notify({ kind: 'info', key: 'parcel:' + id, icon: 'bag', col: '#d8a64a', page: 'houses', title: `A parcel from ${f.n}`, text: `${Q.cap ? Q.cap(goodsText({ [p.id]: p.n })) : goodsText({ [p.id]: p.n })}. The parcel is in your pack.`, sound: false }); return null; };
  if (!L || !V) return parcel();
  const open = L.list.find(l => l.kind === 'lodger' && l.from === id && !l.read); if (open) { open.gift[p.id] = (open.gift[p.id] || 0) + p.n; return parcel(); }
  const note = Q.showNotice && Q.showNotice([id], L.list, { who: id, town }); /* what hangs over their own table (js/show_letters.js) */
  const had = L.list.filter(l => l.from === id).map(l => l.text), text = note ? note.text : [...((D.LODGER_LINES || {})[id] || []), ...V.gossip].find(t => !had.includes(t)); if (!text) return parcel();
  const letter = { id: 'L' + (L.list.length + 1) + '-' + Date.now().toString(36), from: id, kind: 'lodger', hi: V.hi, text, bye: V.bye, at: Date.now(), town, read: false, gift: { [p.id]: p.n } }; if (note) Object.assign(letter, { thing: note.thing, line: note.line });
  L.list.push(letter);
  Q.notify({ kind: 'info', key: 'letter:' + letter.id, icon: 'quest', col: '#d8a64a', page: 'overview', title: `A letter from ${f.n}`, text: `${Q.cap ? Q.cap(goodsText(letter.gift)) : goodsText(letter.gift)} came with the letter and went into your pack. The letter is on your desk at home.`, sound: false, ttl: 6000 });
  return letter; };

/* ================= the workshop ================= */
const firstSkill = () => { const cur = Q.act && Q.actSkill && Q.actSkill(Q.act); return D.WORKSHOP_SKILLS.includes(cur) ? cur : D.WORKSHOP_SKILLS.find(sk => Q.skillUnlocked(sk)) || D.WORKSHOP_SKILLS[0]; };
Q.workSkill = town => (H(town) && H(town).work && H(town).work.sk) || firstSkill();
Q.workList = (town, sk = Q.workSkill(town)) => ((H(town) && H(town).work && H(town).work.lists) || {})[sk] || [];
/* everything in a skill the hero could do now, supplies aside: what a list can hold, the highest level first */
const openRecipe = r => !r.once && !r.furniture && !r.treatise && !(Q.recipeGate && Q.recipeGate(r)) && Q.recipeLvlOk(r) && (!Q.recipeUsable || Q.recipeUsable(r)) && !(Q.recipeDiscovery && Q.recipeDiscovery(r));
const openExt = (kind, id) => { const why = Q.KIND_EXT[kind].check(id); return !why || kind === 'hunt' && !!Q.huntKitNeed && why === Q.huntKitNeed(id) || kind === 'capture' && !!Q.captureNeed && why === Q.captureNeed(id) && !/Beastmastery/.test(why); };
Q.workChoices = sk => { if (!Q.skillUnlocked(sk)) return []; const out = [], add = (kind, id, name, lvl) => out.push({ kind, id, name, lvl }), E = Q.KIND_EXT || {};
  for (const list of Object.values(D.NODES || {})) for (const n of list) if (n.skill === sk && Q.lvl(sk) >= n.lvl && Q.nodeHere(n)) add(n.kind, n.id, n.name, n.lvl);
  for (const r of Object.values(D.RECIPES)) if (r.skill === sk && openRecipe(r)) add('recipe', r.id, r.name, r.lvl);
  if (sk === 'hunting' && E.hunt) for (const m of D.MONLIST) if (m.hl && E.hunt.valid && E.hunt.valid(m.id) && openExt('hunt', m.id)) add('hunt', m.id, Q.monName ? Q.monName(m) : m.name, m.hl);
  if (sk === 'sailing' && E.sail) for (const v of [...(D.VOYAGES || []), ...(Q.eventVoyages ? Q.eventVoyages() : [])]) if (openExt('sail', v.id)) add('sail', v.id, v.name, v.lvl);
  if (sk === 'beastmastery' && E.capture) for (const m of D.MYTHS || []) if (openExt('capture', m.id)) add('capture', m.id, Q.mythName ? Q.mythName(m.id) : m.name, m.bl);
  if (sk === 'athletics' && E.course) for (const c of Object.values(D.ATH || {})) for (const r of c.rows) if (openExt('course', r.id)) add('course', r.id, r.name, r.lvl);
  if (sk === 'athletics' && E.course && D.ATH_FULL && openExt('course', D.ATH_FULL.id)) add('course', D.ATH_FULL.id, D.ATH_FULL.name, D.ATH_FULL.lvl);
  return out.sort((a, b) => b.lvl - a.lvl); };
Q.workEdit = (town, fn) => { if (off() || Q.houseUse(town) !== 'work') return false; const before = copy(), h = H(town); h.work = h.work || { sk: null, lists: {} }; if (!h.work.sk) h.work.sk = firstSkill(); if (!h.work.lists) h.work.lists = {};
  if (fn(h.work, h.work.lists[h.work.sk] || (h.work.lists[h.work.sk] = [])) === false) return false; for (const k of Object.keys(h.work.lists)) if (!h.work.lists[k].length) delete h.work.lists[k];
  return commit(before, 'The list could not be saved, so it stays as it was.'); };
Q.workAdd = (town, kind, id, rule = U.rule) => Q.workEdit(town, (w, L) => { if (L.length >= U.jobs || !known({ kind, id }) || jobSkill({ kind, id }) !== w.sk) return false; L.push({ kind, id, rule }); });

/* one click: whatever is running stops, and the list becomes the queue. S.workRun remembers that it is the list's */
let starting = false;
Q.workRunning = town => !!(S() && S().workRun && (!town || S().workRun.town === town));
Q.workEnd = () => { if (S() && S().workRun) { S().queue = (S().queue || []).filter(t => !t.work); delete S().workRun; } };
const tasks = town => Q.workList(town).map(j => ({ kind: j.kind, id: j.id, rule: j.rule, pace: S().defPace || 'steady', work: 1 }));
Q.workStart = town => { if (off() || Q.houseUse(town) !== 'work') return false; const L = tasks(town); if (!L.length) return false;
  starting = true; try { Q.workEnd(); if (Q.act) Q.stopAct(true); S().queue = L; S().workRun = { town, loop: !!H(town).work.loop }; Q.advanceQueue(); } finally { starting = false; }
  if (!Q.act) { Q.workEnd(); if (Q.toast) Q.toast((S().lastTaskStop && S().lastTaskStop.reason) || 'None of these can be started just now.', true); return false; }
  Q.save && Q.save(); return true; };
Q.workStop = () => { if (!Q.workRunning()) return false; Q.workEnd(); if (Q.act) Q.stopAct(); return true; };
/* a list may be longer than the queue: its own jobs always fit */
if (Q.queueSlots) { const q0 = Q.queueSlots; Q.queueSlots = () => Math.max(q0(), Q.workRunning() ? (S().queue || []).length : 0); }
/* the end of the list: round again if it was asked to and anything in it could still be started, else done */
if (Q.advanceQueue) { const a0 = Q.advanceQueue; Q.advanceQueue = () => { a0(); const r = !Q.forecasting && S() && S().workRun; if (!r || Q.act || (S().queue || []).length || S().recoveryLeft > 0) return;
  if (r.loop && H(r.town) && Q.houseUse(r.town) === 'work' && !starting) { S().queue = tasks(r.town); a0(); }
  if (!Q.act) Q.workEnd(); }; }
/* stopping by hand, or starting something else by hand, puts the list away */
{ const s0 = Q.stopAct; Q.stopAct = (silent, why, done) => { if (Q.act && !why && !done && !starting && !off()) Q.workEnd(); return s0(silent, why, done); }; }
{ const s0 = Q.startAct; Q.startAct = (kind, id, o = {}) => { const mine = Q.workRunning() && !o.quiet && !off(), r = s0(kind, id, o); if (r && mine) Q.workEnd(); return r; }; }

/* ================= the wall: a boss's trophy or a champion's keepsake ================= */
const keep0 = Q.hearthKeep, onWall = () => { const o = {}; for (const [t, h] of Object.entries((S() && S().houses) || {})) if (h.trophy) o[h.trophy] = t; return o; };
Q.trophyChoices = () => { if (!S()) return []; const bosses = D.TOWNS.filter(t => S().towns && S().towns[t.id] && S().towns[t.id].boss && D.MON[t.boss]).map(t => { const m = D.MON[t.boss]; return { key: 'trophy:' + m.id, id: m.id, boss: true, name: `${(m.boss && m.boss.short) || m.name} trophy` }; });
  return bosses.concat((Q.champKeeps ? Q.champKeeps() : []).map(c => ({ key: c.key, id: c.id, name: c.name }))); };
Q.trophyAt = key => onWall()[key] || null;
Q.houseTrophy = town => { const k = Q.houseOwned(town) && H(town).trophy; return k ? (Q.showThing ? Q.showThing(k) : Q.trophyChoices().find(x => x.key === k)) || null : null; };
Q.houseHang = (town, key) => { if (off() || !Q.houseOwned(town)) return false; const h = H(town); if ((h.trophy || null) === (key || null) || key && !Q.trophyChoices().some(x => x.key === key)) return false;
  const before = copy(), was = key && Q.trophyAt(key); if (was) delete H(was).trophy; if (key) h.trophy = key; else delete h.trophy;
  if (!commit(before, 'That could not be saved, so nothing has moved.')) return false; if (Q.sfx) Q.sfx('equip'); return true; };
/* one place each: what hangs in a town house is not on the wall at home (js/hearth.js asks which are away) */
Q.hearthAway = key => !!onWall()[key];

const A = Q.pixelArt; if (!A || !UI.V || typeof document === 'undefined' || !document.createElement('canvas').getContext) return;
/* ================= the room ================= */
const parts = {}, part = (key, make, w, h, K) => { const ck = key + '@' + K; if (parts[ck]) return parts[ck]; const g = make(); if (!g) return ''; const u = A.ROOMS.canvas(g, w * K, h * K).toDataURL(); if (K > 1 && A.setLogical) A.setLogical(u, w, h); return (parts[ck] = u); };
const HX = () => (A.ROOMS && A.ROOMS.house) || {};
const WALL = { x: 39, y: 3 }, GUEST = { x: 97, y: 49 / 3 }; /* thirds of a room pixel land on whole page pixels at 3 and at 6 */
const at = (x, y, w, h) => `left:calc(${x}px*var(--hk));top:calc(${y}px*var(--hk));width:calc(${w}px*var(--hk));height:calc(${h}px*var(--hk))`;
const pic = (u, x, y, w, h, z, extra = '') => u ? `<img class="pxa hs-part" ${extra} src="${u}" style="${at(x, y, w, h)};z-index:${z}" alt="" draggable="false">` : '';
const trophyPic = (t, big) => t.boss ? { u: A.trophyFineUrl ? A.trophyFineUrl(t.id, false, big) : A.trophyUrl(t.id, false), w: 40, h: 44 } : { u: Q.showUrl && t.kind ? Q.showUrl(t, 2 * big) : big > 1 && A.itemBigUrl ? A.itemBigUrl(t.id) : Q.itemFineUrl(t.id, 2), w: 32, h: 32 };
UI.houseSceneMore = (town, rk) => { const K = A.fineK ? A.fineK(rk) : 1, two = rk / 3, use = Q.houseUse(town), X = HX(), h = H(town), dec = Q.decorRoom ? Q.decorRoom('house:' + town) : [], out = [];
  /* the wall */
  const t = Q.houseTrophy(town); if (t) { const p = trophyPic(t, two), w = p.w / 3, hh = p.h / 3; if (t.boss) out.push(pic(p.u, WALL.x, WALL.y, w, hh, 1)); else { if (X.bracket) out.push(pic(part('bracket', () => X.bracket(), 16, 4, K), WALL.x - 1, WALL.y + 12, 16, 4, 1)); out.push(pic(p.u, WALL.x + 5 / 3, WALL.y + 37 / 3 - hh, w, hh, 1)); } }
  /* the lodger behind their table, or the bench */
  const f = use === 'guest' && FOLK[h.lodger];
  if (f) out.push(pic(Q.folkUrl(f, 2 * two), GUEST.x, GUEST.y, 64 / 3, 64 / 3, 1, `data-folk="${f.id}" data-fk="${2 * two}"`), pic(X.table && part('table:' + town, () => X.table(town), 32, 16, K), 92, 30, 32, 16, 2));
  else if (use === 'guest') out.push(pic(X.table && part('table:' + town, () => X.table(town), 32, 16, K), 92, 30, 32, 16, 2));
  if (use === 'work') out.push(pic(X.corner && part('corner:' + Q.workSkill(town), () => X.corner(Q.workSkill(town)), 32, 28, K), 92, 18, 32, 28, 2));
  /* the decor, and the three spots as buttons */
  const sel = UI.tab.houseTab === 'decor' ? (UI.tab.houseSpot | 0) : -1, spot = (i, x, y, w, hh, name, what) => `<button type="button" class="hearth-spot decor-spot ${what ? '' : 'empty'} ${i === sel ? 'sel' : ''}" style="${at(x, y, w, hh)}" data-do="decorslot" data-a="${i}" aria-pressed="${i === sel}" aria-label="${esc(name)}: ${esc(what || 'empty')}" data-tip="text:${esc(name)}: ${esc(what || 'Empty')}"></button>`;
  (D.HOUSE_SLOTS || []).forEach((p, i) => { if (Q.decorShut('house:' + town, i)) return; const d = dec[i] && D.DECOR[dec[i]]; if (d) out.push(pic(A.decorUrl(d.id, rk), p.x, p.y, 16, 16, i ? 3 : 1)); out.push(spot(i, p.x, p.y, 16, 16, p.name, d && d.name)); });
  out.push(spot((D.HOUSE_SLOTS || []).length, WALL.x - 1, WALL.y - 1, 16, 17, 'Wall', t && t.name));
  if (f) out.push(`<button type="button" class="hearth-spot house-guest" style="${at(GUEST.x, GUEST.y, 21, 12)}" data-do="folkfrom" data-a="${esc(f.n)}" aria-label="${esc(f.n)}, staying here" data-tip="text:${esc(f.n)}, staying here"></button>`);
  return out.join(''); };
UI.houseSceneSays = town => { const u = Q.houseUse(town), f = FOLK[H(town).lodger]; return u === 'guest' ? (f ? `: ${f.n} is staying here` : ': an empty guest room') : u === 'work' ? `: a workshop for ${D.SK[Q.workSkill(town)].name}` : ''; };
UI.houseRowSays = town => { const u = Q.houseUse(town), f = FOLK[H(town).lodger]; return u === 'guest' ? (f ? `${esc(Q.folkShort ? Q.folkShort(f.n) : f.n)} is staying` : 'Guest room, empty') : u === 'work' ? `${esc(D.SK[Q.workSkill(town)].name)} workshop` : ''; };

/* ================= the house's card, under the picture ================= */
const TABS = [['use', 'Purpose'], ['decor', 'Decor'], ['ups', 'Upgrades']];
const ico = n => (Q.ico ? Q.ico(n) : '');
const rentRow = t => Q.houseBoxed(t) ? UI.houseRentHtml(t) : `<div class="hc-rent"><span class="hc-fig" data-tip="text:Half of the ${fmt(Q.houseFullRent(t))} coins an hour it would make as a strongroom. It comes in by the hour, also while you are away.">${ico('coin')}<b>${fmt(Q.houseRent(t))}</b> coins an hour, paid to your purse</span></div>`;
const usesHtml = t => { const cur = Q.houseUse(t), brief = document.documentElement.classList.contains('short'); /* a short window shows the name only, so the line is in the tooltip */ return `<div class="house-uses" role="group" aria-label="What this house is for">${U.uses.map(u => `<button class="house-use ${u.id === cur ? 'on' : ''}" data-do="houseuse" data-a="${t}" data-b="${u.id}" aria-pressed="${u.id === cur}" ${brief ? `data-tip="text:${esc(u.line)}"` : ''}>${ico(u.ic)}<span><b>${u.name}</b><small>${esc(u.line)}</small></span></button>`).join('')}</div>`; };
const guestHtml = t => { const h = H(t), now = FOLK[h.lodger], list = Q.lodgerChoices(t); if (!list.length) return `<p class="house-note">Nobody you’ve met yet lives far enough away to need a bed here. Help somebody in another town, and you can invite them.</p>`;
  const says = f => `Sends ${tradeOf(f.id).says}`, face = (f, k) => `<img class="px folk-face" data-folk="${f.id}" data-fk="${k}" src="${Q.folkUrl(f, k)}" width="${32 * k}" height="${32 * k}" alt="">`;
  const head = now ? `<div class="lodger-now">${face(now, 2)}<span><b>${esc(now.n)}</b> is staying here.<small>A letter about every ${U.hours} hours, with ${esc(tradeOf(now.id).says)} from ${esc(now.drifter ? 'the road' : townName(now.town))}.</small></span><button class="btn sm" data-do="houseinvite" data-a="${t}" data-b="">Send home</button></div>`
    : `<p class="house-note">Pick somebody to invite. They write about every ${U.hours} hours, and send something with the letter.</p>`;
  return `${head}<div class="lodger-grid" role="group" aria-label="Who to invite">${list.map(f => { const on = f === now, el = !on && Q.lodgingOf(f.id);
    return `<button class="lodger-card ${on ? 'on' : ''}" data-do="houseinvite" data-a="${t}" data-b="${f.id}" aria-pressed="${on}">${face(f, 2)}<span><b>${esc(f.n)}</b><small>${esc(on ? 'Staying here' : el ? `At your ${townName(el)} house` : says(f))}</small></span></button>`; }).join('')}</div>`; };
const jobArt = (j, size) => { const big = size >= 64; if (j.kind === 'recipe') { const id = Object.keys((D.RECIPES[j.id] || {}).out || {})[0]; return id && D.ITEMS[id] ? Q.artImage('item', id, size) : ico((D.RECIPES[j.id] || {}).skill); }
  if (j.kind === 'hunt' || j.kind === 'capture') { const m = D.MON[j.id] || (D.MYTH || {})[j.id], hid = j.name ? j.name === '???' || /unknown/i.test(j.name) : false; return Q.artImage('creature', j.id, size, hid ? 'sil' : '', hid ? 'Unknown creature' : m && m.name) || ico('paw'); }
  if (j.kind === 'sail') return Q.artImage('island', j.id, size) || ico('sailing');
  const n = D.NODE[j.kind + ':' + j.id]; if (!big && n && n.item && D.ITEMS[n.item]) return Q.artImage('item', n.item, size);
  return Q.artImage(j.kind, j.id, size) || ico((n || {}).skill || jobSkill(j)); };
Q.workJobName = j => { const c = Q.workChoices(jobSkill(j)).find(x => x.kind === j.kind && x.id === j.id); if (c) return c.name; return j.kind === 'recipe' ? D.RECIPES[j.id].name : (D.NODE[j.kind + ':' + j.id] || D.VOYAGE[j.id] || {}).name || Q.actLabel(j); };
const SHOWN = 24;
const workHtml = t => { const sk = Q.workSkill(t), L = Q.workList(t), all = Q.workChoices(sk), full = L.length >= U.jobs, running = Q.workRunning(t), more = UI.tab.workMore === sk;
  const skills = D.WORKSHOP_SKILLS.filter(x => x === sk || Q.skillUnlocked(x));
  const pick = skills.length > 1 ? UI.dropdown({ id: 'worksk-' + t, label: 'Workshop for', value: sk, act: { do: 'worksk', a: t }, options: skills.map(x => ({ value: x, label: D.SK[x].name, icon: ico(x) })) }) : `<b>${esc(D.SK[sk].name)}</b>`;
  const rules = (i, j) => UI.dropdown({ id: `workrule-${t}-${i}`, label: 'Work', value: j.rule, act: { do: 'workrule', a: `${t}|${i}` }, options: D.STOP_RULES.map(([k, n]) => ({ value: k, label: k === 'none' ? (j.kind === 'recipe' ? 'Until supplies run out' : n) : n })) });
  const rows = L.map((j, i) => { const nm = Q.workJobName(j); return `<li class="work-job"><span class="wj-n">${i + 1}</span><span class="wj-art">${jobArt(Object.assign({ name: nm }, j), 32)}</span><b>${esc(nm)}</b>${rules(i, j)}
      <button class="btn sm wj-btn" data-do="workup" data-a="${t}" data-b="${i}" aria-label="Move ${esc(nm)} up" ${i ? '' : 'disabled'}>↑</button><button class="btn sm wj-btn" data-do="workdel" data-a="${t}" data-b="${i}" aria-label="Take ${esc(nm)} off the list">✕</button></li>`; }).join('');
  const loop = !!(H(t).work || {}).loop, go = running ? `<button class="btn stop" data-do="workstop">Stop the list</button>` : `<button class="btn primary" data-do="workstart" data-a="${t}" ${L.length ? '' : 'disabled'} data-tip="text:Takes the place of what you’re doing now and anything in your queue.">Start the list</button>`;
  const shown = more ? all : all.slice(0, SHOWN);
  return `<div class="work-cols"><section class="work-list" aria-label="The list"><div class="work-head">${pick}<small class="mono">${L.length} / ${U.jobs}</small></div>
      <div class="btnrow work-go">${go}<button class="btn sm ${loop ? 'on' : ''}" data-do="workloop" data-a="${t}" aria-pressed="${loop}" data-tip="text:When the last job is done, start again from the first. It ends when nothing on the list can be started, or when you stop it.">Go round again</button></div>
      ${rows ? `<ol>${rows}</ol>` : `<p class="house-note">Nothing on the list yet. Pick up to ${U.jobs} jobs, and they’ll be done in this order.</p>`}</section>
    <section class="work-add" aria-label="Add a job"><div class="work-head"><b>Add a job</b></div><div class="work-grid">${shown.map(c => `<button class="work-pick" data-do="workadd" data-a="${t}" data-b="${esc(c.kind + '|' + c.id)}" ${full ? 'disabled' : ''} aria-label="Add ${esc(c.name)}">${jobArt(c, 64)}<b>${esc(c.name)}</b></button>`).join('')}</div>${all.length > SHOWN ? `<button class="btn sm" data-do="tab" data-a="workMore" data-b="${more ? '' : sk}">${more ? 'Show fewer' : `+ ${all.length - SHOWN} more`}</button>` : ''}</section></div>`; };
const wallExtra = t => ({ slots: [{ name: 'Wall' }], note: Q.wallChoices ? 'A trophy, a keepsake or anything you’ve found. Each thing is in one place at a time.' : 'A boss’s trophy or a champion’s keepsake. While a trophy is here, it isn’t on the wall at home.', html: () => { const cur = H(t).trophy || null, all = Q.wallChoices ? Q.wallChoices(t) : Q.trophyChoices(), found = Q.showFinds ? Q.showFinds().length : 0, card = (key, art, name, state, btn) => `<div class="hfurn decor-card ${key === cur ? 'here' : ''} ${key ? 'placed' : 'decor-none'}" data-trophy="${esc(key || '')}"><span class="hf-art">${art}</span><b>${esc(name)}</b>${state}${btn}</div>`;
    const none = card(null, '<i class="decor-gap" aria-hidden="true"></i>', 'Empty', all.length ? '' : `<small class="hf-now">Beat a town’s boss and you can hang up its trophy${Q.wallChoices ? ', or find something for the Museum' : ''}.</small>`, `<button class="btn sm" data-do="househang" data-a="${t}" data-b="" ${cur ? '' : 'disabled'}>Leave empty</button>`);
    return none + all.map(x => { const on = x.key === cur, el = !on && Q.trophyAt(x.key), p = trophyPic(x, 2); return card(x.key, x.boss ? Q.trophyArt(x.id, 64) : `<img class="px" src="${p.u}" width="64" height="64" alt="" draggable="false">`, x.name, `<small class="${on ? 'ok' : 'hf-next'}">${on ? 'On this wall' : Q.showWhere ? esc(Q.showWhere(x.key)) : el ? `At your ${esc(townName(el))} house` : 'At home, by the fire'}</small>`, on ? `<button class="btn sm" data-do="househang" data-a="${t}" data-b="">Take down</button>` : `<button class="btn sm primary" data-do="househang" data-a="${t}" data-b="${esc(x.key)}">Hang here</button>`); }).join('') + (found > 12 ? `<div class="hfurn decor-card decor-none"><span class="hf-art">${ico('museum')}</span><b>Everything you’ve found</b><small class="hf-now">${fmt(found)} things to choose from.</small><button class="btn sm" data-do="showmuseum">Choose from the Museum</button></div>` : ''); } });
UI.houseBody = t => { const tab = TABS.some(x => x[0] === UI.tab.houseTab) ? UI.tab.houseTab : 'use', u = Q.houseUse(t);
  const tabs = `<div class="tabs house-tabs">${TABS.map(([k, n]) => `<button class="tab ${tab === k ? 'on' : ''}" data-do="tab" data-a="houseTab" data-b="${k}" aria-pressed="${tab === k}">${n}</button>`).join('')}</div>`;
  const body = tab === 'decor' && UI.decorPanel ? UI.decorPanel({ id: 'house:' + t }, wallExtra(t)) : tab === 'ups' ? UI.houseUpsHtml(t) + ((u === 'strong' || Q.safeBlueprint && Q.safeBlueprint(t)) && UI.houseSafeHtml ? UI.houseSafeHtml(t) : '') : usesHtml(t) + (u === 'guest' ? guestHtml(t) : u === 'work' ? workHtml(t) : '');
  return `${rentRow(t)}${tabs}<div class="house-body" data-tab="${tab}">${body}</div>`; };

/* ---------- the buttons ---------- */
UI.DO = UI.DO || {};
const again = sel => { const b = document.querySelector('#view .house-body'), top = b ? b.scrollTop : 0; if (UI.renderHud) UI.renderHud(); UI.render(false); const b2 = document.querySelector('#view .house-body'); if (b2) b2.scrollTop = top; const el = sel && document.querySelector(sel); if (el && el.focus) el.focus({ preventScroll: true }); };
UI.DO.houseuse = (t, u) => { if (Q.houseSetUse(t, u)) { if (Q.sceneDirty) Q.sceneDirty(); again(`#view .house-use[data-b="${u}"]`); } };
UI.DO.houseinvite = (t, id) => { if (Q.houseInvite(t, id || null)) again(id ? `#view .lodger-card[data-b="${id}"]` : null); };
UI.DO.househang = (t, key) => { if (Q.houseHang(t, key || null)) again('#view .decor-spot[data-a="2"]'); };
UI.DO.worksk = (t, sk) => { if (!D.WORKSHOP_SKILLS.includes(sk)) return; if (Q.workRunning(t)) Q.workEnd(); if (Q.workEdit(t, w => { w.sk = sk; })) { if (Q.sfx) Q.sfx('tab'); again(); } };
UI.DO.workadd = (t, k) => { const [kind, ...r] = String(k).split('|'); if (Q.workAdd(t, kind, r.join('|'))) { if (Q.sfx) Q.sfx('tab'); again(`#view .work-pick[data-b="${CSS.escape(k)}"]`); } };
UI.DO.workdel = (t, i) => { if (Q.workEdit(t, (w, L) => { L.splice(+i, 1); })) again(); };
UI.DO.workup = (t, i) => { i = +i; if (i > 0 && Q.workEdit(t, (w, L) => { [L[i - 1], L[i]] = [L[i], L[i - 1]]; })) again(`#view [data-do="workup"][data-b="${i - 1}"]`); };
UI.DO.workrule = (a, rule) => { const [t, i] = String(a).split('|'); if (RULES().includes(rule) && Q.workEdit(t, (w, L) => { if (!L[+i]) return false; L[+i].rule = rule; })) again(); };
UI.DO.workloop = t => { if (Q.workEdit(t, w => { if (w.loop) delete w.loop; else w.loop = true; })) { if (Q.workRunning(t)) S().workRun.loop = !!H(t).work.loop; again('#view [data-do="workloop"]'); } };
UI.DO.workstart = t => { if (Q.workStart(t)) { if (UI.view === 'houses') again('#view [data-do="workstop"]'); else UI.render(false); } };
UI.DO.workstop = () => { Q.workStop(); if (UI.view === 'houses') again('#view [data-do="workstart"]'); else UI.render(false); };

/* ---------- a skill's own page keeps one quiet line for a list set up for it ---------- */
UI.workLine = sk => { if (!S() || !Q.housesOwned) return ''; return Q.housesOwned().filter(t => Q.houseUse(t) === 'work' && Q.workSkill(t) === sk && Q.workList(t).length).map(t => { const n = Q.workList(t).length, run = Q.workRunning(t);
  return `<span class="work-line"><button class="work-open" data-do="housepick" data-a="${t}">${ico('house')}<span>${esc(townName(t))} workshop: ${n} ${n === 1 ? 'job' : 'jobs'}</span></button><button class="btn sm" data-do="${run ? 'workstop' : 'workstart'}" data-a="${t}">${run ? 'Stop the list' : 'Start the list'}</button></span>`; }).join(''); };
if (UI.depthBlock) { const b0 = UI.depthBlock; UI.depthBlock = (sk, key, o = {}) => { const h = b0(sk, key, o); if (o.part === 'choices') return h; const line = UI.workLine(sk); return line ? h + `<div class="work-lines">${line}</div>` : h; }; }
})();
