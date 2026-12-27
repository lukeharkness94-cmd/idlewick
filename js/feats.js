/* Achievements are feats (owner, 26 Dec 2026, programme step 11: "Swap them for feats"): seventeen things you do once,
   each with its own picture, and a tile for each of the 22 skills taken to 99. The I, II and III counters are gone; one
   already earned keeps its coins (S.ach keeps the id, nothing reads it). js/data.js holds the ones that need nothing but
   the engine; this file adds the rest, says what each is before and after, and draws the page. Every one is read from what
   its own system saves, so it can't be missed or done twice, and an older save is paid for what it had already done.
   js/hand_feats_1.js draws twelve of them; the rest show a thing the game already has. tests/feats.cjs. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S; if (!D.ACH) return;
const has = v => (v ? 1 : 0), call = (f, ...a) => (typeof Q[f] === 'function' ? Q[f](...a) : 0), num = n => Q.fmt(n);
/* a tile for the skills that joined after the first list was written */
for (const s of D.SKILLS) if (!D.ACH.some(a => a.id === s.id + '_99')) { const like = D.ACH.find(a => a.id === 'fishing_99'); D.ACH.push({ id: s.id + '_99', name: `${s.name} Master`, desc: `Reach ${s.name} level 99.`, goal: 99, val: () => Q.lvl(s.id), coins: like ? like.coins : 5250, ic: s.id }); }
const sites = () => Object.entries(D.PROJECTS || {}).filter(([, p]) => !p.relic).map(([id]) => id), champs = () => Object.keys(D.CHAMPIONS || {}).length ? Object.values(D.MON).filter(m => m.champ) : [];
const places = () => D.TOWNS.length * 3 + ((D.CHART || {}).long || []).length, folk = () => Object.keys(D.SUPPERS || {}).length;
/* [id, name, before, after, how many, how far, coins, picture]; a line without a goal amends one made elsewhere */
const FEATS = [
  ['visit_all', 'Well Travelled', 'Visit all eight towns.', 'You’ve been to all eight towns.', 0, 0, 0, 'feat:boots'],
  [(D.ACH.find(a => a.name === 'Questmaster') || {}).id, 'Questmaster', () => `Do all ${call('questmasterGoal')} of the towns’ quests.`, () => `You’ve done all ${call('questmasterGoal')} of the towns’ quests.`, 0, 0, 0, 'feat:cup'],
  ['die_1', 'Oh Dear', 'Get knocked out. It comes to everybody.', 'You’ve been knocked out. Everybody has one of these.', 0, 0, 0, 'feat:dented'],
  ['feat_champions', 'Every champion', 'Beat the champion of every town.', 'You’ve beaten all eight.', champs().length, () => champs().filter(m => Q.champBeaten(m.id)).length, 5000, 'item:keep_champ_shriek'],
  ['feat_wing', 'A full wing', 'Fill a wing of the Museum.', 'You’ve filled a wing of the Museum.', 1, () => has(Object.keys((S().museum || {}).wings || {}).length), 2500, 'feat:medal'],
  ['legend_hunter', 'Legend Hunter', 'Earn the legends of five creatures near your level.', 'You’ve earned five legends from creatures near your level.', 0, 0, 0, 'feat:guide'],
  ['feat_houses', 'A house in every town', 'Buy all eight.', 'You own all eight. That’s a lot of keys.', D.TOWNS.length, () => (Q.housesOwned ? Q.housesOwned().length : 0), 5000, 'feat:keys'],
  ['feat_towns', 'Every town mended', () => `Restore all ${sites().length} buildings.`, () => `All ${sites().length} buildings are mended.`, sites().length, () => sites().filter(id => S().projects[id]).length, 10000, 'feat:wall'],
  ['feat_oak', 'The old oak', 'Fell the oak in the middle of your grove.', 'You felled the old oak. There’s a bigger one behind.', 1, () => has(((S().grove || {}).old || {}).n), 2500, 'item:heir_ring_slab'],
  ['feat_mine', 'Bottom of the mine', 'Dig your mine down to the last floor.', 'You dug all the way down, and there was a lamp still lit.', 1, () => has((S().mine || {}).lamp), 2500, 'item:heir_deep_lamp'],
  ['feat_wreck', 'The Late Arrival', 'Raise a wreck from the sea bed and make her sail.', 'The Late Arrival is up, she’s patched and she sails.', 1, () => has(((S().fleet || {}).w || {}).up), 5000, 'ship'],
  ['feat_goat', 'Quicker than the goat', 'Beat the goat round the full gauntlet.', 'You beat the goat. It still had your lunch.', 1, () => has(call('raceWon', 'goat')), 5000, 'goat'],
  ['feat_map', 'The whole map', 'Find every place on the map and do the three long walks.', 'You’ve found every place on the map and done all three long walks.', places(), () => D.TOWNS.reduce((n, t) => n + call('placesFound', t.id), 0) + ((D.CHART || {}).long || []).filter(w => Q.longFound(w.id)).length, 5000, 'feat:map'],
  ['feat_stories', 'Everybody’s stories', () => `Have all ${folk()} people round until they’ve each told you three stories.`, () => `You’ve heard three stories from every one of them.`, folk() * 3, () => (Q.supperCount ? Q.supperCount().have : 0), 5000, 'feat:table'],
  ['feat_books', 'Every book', () => `Write all ${(D.TREATISES || []).length} books.`, () => `You’ve written all ${(D.TREATISES || []).length}. They’re on your shelf at home.`, (D.TREATISES || []).length, () => (Q.treatisesWritten ? Q.treatisesWritten().length : 0), 5000, 'feat:books'],
  ['feat_bells', 'Four small bells', 'Clear floor 50 of the Bell Raids under each twist.', 'All four hang over your notice board.', ((D.RAIDS || {}).mods || []).length, () => Q.raidBells().length, 10000, 'feat:bells'],
  ['adv_99', 'Paragon', 'Reach Hero level 99.', 'You’re Hero level 99. They’ve put up a statue, and the nose is wrong.', 0, 0, 0, 'feat:statue'],
];
const say = t => (typeof t === 'function' ? t() : t), ORDER = D.FEATS = [];
for (const [id, name, desc, did, goal, val, coins, pic] of FEATS) { let a = id && D.ACH.find(x => x.id === id);
  if (!a) { if (!goal) continue; a = { id, goal, val, coins, ic: 'trophy' }; D.ACH.push(a); }
  a.name = name; a.desc = say(desc); a.did = say(did); a.pic = pic; ORDER.push(a.id); }

if (!UI || !UI.V) return;
const A = Q.pixelArt, esc = Q.esc, px = url => url ? `<img class="px" src="${url}" width="64" height="64" alt="" draggable="false">` : '';
const drawn = {};
Q.featPic = a => { const p = a.pic || ''; if (drawn[p]) return drawn[p]; let h = ''; const ST = Q.standing, H = A && A.HANDMADE, [kind, ...rest] = p.split(':'), id = rest.join(':'); const hand = k => { const f = H && H.made.pic[k], r = f && ST && ST.pic && ST.pic('card:' + k, f); return r ? r.url : ''; };
  if (kind === 'feat') h = px(hand(p)); else if (kind === 'item') h = px(A && A.itemBigUrl && A.itemBigUrl(id)); else if (kind === 'ship') h = px(hand('late_arrival'));
  else if (kind === 'goat') { const g = A && A.GAUNTLET && A.GAUNTLET.goat && A.GAUNTLET.goat(); h = px(g && g.url); }
  if (h) drawn[p] = h; return h || Q.ico(a.ic); };
const when = t => t > 1e6 ? `Done ${new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` : 'Done';
UI.V.achievements = () => { const got = S().ach || {}, sk = D.SKILLS.map(s => D.ACH.find(a => a.id === s.id + '_99')).filter(Boolean), feats = ORDER.map(id => D.ACH.find(a => a.id === id)), done = l => l.filter(a => got[a.id]).length;
  const tile = a => { const id = a.id.slice(0, -3), ok = !!got[a.id]; return `<li class="lv99 ${ok ? 'got' : ''}" data-tip="text:${ok ? `${when(got[a.id])}. It paid ${num(a.coins)} coins.` : `Reach level 99 for ${num(a.coins)} coins. You’re at ${Q.lvl(id)}.`}">${Q.ico(D.SK[id].ic || id)}<span>${esc(D.SK[id].name)}</span></li>`; };
  const card = a => { const ok = !!got[a.id], n = Math.min(a.goal, Math.floor(a.val() || 0)); return `<li class="feat ${ok ? 'got' : ''}" data-tip="text:${ok ? `${when(got[a.id])}. It paid ${num(a.coins)} coins.` : `Worth ${num(a.coins)} coins.`}"><span class="feat-pic">${Q.featPic(a)}</span><span class="feat-say"><b>${esc(a.name)}</b><span>${esc(ok ? a.did : a.desc)}</span>${ok ? '<small class="ok">✓ Done</small>' : a.goal > 1 && n ? `<small>${num(n)} of ${num(a.goal)}</small>` : ''}</span></li>`; };
  return `<div class="ach-page"><section class="panel"><header><h2>Level 99</h2><span>${done(sk)} of ${sk.length}</span></header><ul class="lv99s">${sk.map(tile).join('')}</ul></section>
    <section class="panel"><header><h2>Feats</h2><span>${done(feats)} of ${feats.length}</span></header><ul class="feats">${feats.slice().sort((a, b) => !!got[b.id] - !!got[a.id]).map(card).join('')}</ul></section></div>`; };
})();
