/* The Bell Raids (owner, 21 Dec 2026, polish sweep decision 26: "After the Hollow King, Combat tab", "Climb until you
   fall", "A new museum wing only", "From your level, 25k fee", "2% less damage, set floors"). Once the Hollow King is
   beaten, Rook's last job opens a third Combat tab: a run climbs the King's old vaults floor by floor, one crew a floor
   from a different town, each floor a level stronger, a crew captain every 10th floor and the captain who laughed on
   every 50th. Health and food carry from floor to floor because a run is one fight that never resets (the engine's
   next encounter); a defeat, a Retreat or anything else that ends the fight ends the run. A run costs 25,000 coins,
   paid and saved together. The best floor and this week's best are kept; one twist a week (by the calendar, nothing
   saved) changes the crews: that one is free to take, any other costs 10,000 more (owner, 22 Dec 2026, "Pay to change it").
   Floor 50 under each twist hangs its own small bell in the hearth room ("A bell for each twist"), and the first halves
   the entry from then on. The only prize is the Bell Room, a museum wing of twenty exhibits, each found the first
   time its floor is cleared; the finished wing gives 2% less damage taken. Never in a forecast or simulation. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S;
const esc = s => (Q.esc ? Q.esc(s) : String(s)), ico = n => (Q.ico ? Q.ico(n) : ''), fmt = n => (Q.fmt ? Q.fmt(n) : String(n));
D.RAIDS = {
  fee: 25000, twistFee: 10000, bellFloor: 50, capEvery: 10, laughEvery: 50, minBase: 97,
  /* one crew per town, built on that town's raiding kind */
  crews: [['willowbrook', 'goblin_raider'], ['mossbarrow', 'grave_robber'], ['saltmere', 'pirate'], ['ironpeak', 'raider'], ['gloomfen', 'skeleton'], ['emberfall', 'ash_cultist'], ['skyreach', 'sky_pirate'], ['hollow', 'voidknight']],
  captain: 'pirate_bosun', laugh: 'emberlord',
  /* every crew's numbers come from one late creature moved to the floor's level, so no floor is easy or hard for its
     kind; the kind gives the look, weaknesses and way of moving */
  statsOf: 'voidknight',
  /* the week's twist: what the crews are like this week, picked by the calendar week (Monday to Sunday) */
  mods: [
    { id: 'heavy', name: 'Heavy hands', text: 'Crews hit 20% harder but have 15% less health.', att: 1.2, hp: .85, bell: 'The iron bell' },
    { id: 'hides', name: 'Thick hides', text: 'Crews have 25% more health but hit 10% softer.', hp: 1.25, att: .9, bell: 'The cow bell' },
    { id: 'shields', name: 'Shield wall', text: 'Crews guard 25% better but have 15% less health.', def: 1.25, hp: .85, bell: 'The riveted bell' },
    { id: 'payday', name: 'Payday', text: 'Crews carry twice the coins and hit 10% harder.', coins: 2, att: 1.1, bell: 'The penny bell' },
  ],
};
const R = D.RAIDS;
/* ---------- the Bell Room's twenty exhibits, each on its own floor ---------- */
R.exhibits = [
  ['badge_saltmere', 'Saltmere crew badge', 3, 'A tin bell under a crown, worn inside the collar. It smells of tar.'],
  ['ledger', 'The raid ledger', 5, 'Every town, every bell and what each cart was paid. The handwriting gets worse towards Mucklefen.'],
  ['badge_emberfall', 'Smeltham crew badge', 6, 'Scorched black, with file marks across the crown.'],
  ['rope', 'A cut bell rope', 8, 'Cut through in one go with a very sharp knife.'],
  ['badge_willowbrook', 'Withy Green crew badge', 9, 'Bent double. It’s been in somebody’s back pocket.'],
  ['banner', 'A crew banner', 10, 'A bell and a crown on grey cloth. Moths have had the crown.'],
  ['badge_ironpeak', 'Cold Edge crew badge', 12, 'Riveted to a scrap of mail. It weighs as much as a mug.'],
  ['cartpin', 'A cart pin', 13, 'From the axle of a bell cart. It sheared off on a hill.'],
  ['badge_skyreach', 'Highstairs crew badge', 15, 'As light as a feather, and tied on with string because of the wind.'],
  ['badge_mossbarrow', 'Mossbarrow crew badge', 18, 'Moss has grown through the crown.'],
  ['seal', 'The King’s seal', 20, 'It went on every raid order. The wax is grey.'],
  ['badge_gloomfen', 'Mucklefen crew badge', 21, 'Green with damp. It drips if you tip it.'],
  ['badge_hollow', 'Hollow crew badge', 24, 'Black iron, with no pin. You have to hold it on.'],
  ['lantern', 'A raid lantern', 27, 'Shuttered on three sides, so the towns wouldn’t see it coming.'],
  ['key', 'The vault key', 30, 'For the room where they counted the bells. The room’s empty now, except for the scales.'],
  ['tally', 'A raider’s tally', 33, 'A stick with a notch for every bell. It stops at forty.'],
  ['wheel', 'A bell cart wheel', 36, 'Iron-shod, and worn flat on one side from the weight.'],
  ['clapper', 'A bell clapper', 40, 'They took it out so the bell wouldn’t ring on the road.'],
  ['shard', 'A cracked bell shard', 45, 'From a bell that fell off a cart. Hold it by the edge and it still hums.'],
  ['whistle', 'The captain’s whistle', 50, 'He blew this to start every raid. Rook would like it, and hasn’t asked.'],
].map(([id, name, floor, text]) => ({ id, name, floor, text }));
R.byFloor = Object.fromEntries(R.exhibits.map(e => [e.floor, e]));
/* ---------- the crews as creatures: one record each, its numbers set for the floor being fought ---------- */
const TOWN_NAME = t => (D.TOWN[t] ? D.TOWN[t].name : t), SHORT = t => t === 'hollow' ? 'Hollow' : TOWN_NAME(t);
const CREW_LORE = {
  willowbrook: ['Hired in the inns round Withy Green. They already knew which door the bell-ringers used.', 'This was the first crew the King paid. They took the noon bell and got lost on the way home, and had to ask a shepherd. He gave them directions and half his lunch, and heard about the bell the day after.'],
  mossbarrow: ['Dug through graves to get at the old chapel bells. They still have the shovels.', 'Mossbarrow’s crew worked at night and bought their breakfast in the market. The stallholders thought they were a very hard-working lot, and gave one of them a discount.'],
  saltmere: ['Rowed the harbour bell out at low tide, and they’ve been wet since.', 'They lowered Saltmere’s bell into a boat and it went straight through the bottom. It took them a week to fish it up again, and Chef Piers sold them lunch every day.'],
  ironpeak: ['Hauled the gong down the mountain on a sledge, and had to do it twice.', 'They got the sledge to the bottom of the pass and found they’d brought the lid of a cooking pot. They went back up for the gong. Hearthkeeper Brunn still hasn’t had his lid back.'],
  gloomfen: ['Drowned on the road and kept marching.', 'The Mucklefen crew went into the fen with the bell on their backs. The bell was pulled out first, because it was on the list. They followed on by themselves about a week later.'],
  emberfall: ['Melted down the bronze they couldn’t carry, and kept the ash.', 'Smeltham’s crew were cultists before that. They sing the old hymns while they work. They’ve never agreed on the second verse, so it stops there.'],
  skyreach: ['Took the wind chimes one at a time. It took them all spring.', 'The Highstairs crew had sacks of chimes on their backs and had to get past a monastery at night. They did it in three hours, holding their breath, and then somebody sneezed.'],
  hollow: ['The King’s own guard, lent out for the heavy work.', 'They took orders from the King himself and they were the last to stop. On Fridays they queue up for their wages at a table with nobody behind it.'],
};
R.crewId = t => 'br_' + t;
const CAP = 'br_captain', LAUGH = 'br_laugh';
const makeCrew = (id, baseId, name, town, extra) => { const b = D.MON[baseId]; if (!b) return null;
  const m = Object.assign({}, b, { id, name, town, base: baseId, art: baseId, raid: true, drops: [['coin_pouch', [1, 2], .5], ['treasure_chest', [1, 1], .04]] }, extra || {});
  delete m.shifted; delete m.mini; delete m.boss; delete m.champ; delete m.tower; delete m.hl; delete m.huntKind;
  D.MON[id] = m; D.WEAK[id] = D.WEAK[baseId] || { weak: [], resist: [] }; return m; };
for (const [t, b] of R.crews) { const m = makeCrew(R.crewId(t), b, `${SHORT(t)} bell-raider`, t); if (m && D.LORE) D.LORE[m.id] = { note: CREW_LORE[t][0], legend: CREW_LORE[t][1] }; }
if (makeCrew(CAP, R.captain, 'Crew captain', 'hollow', { capt: { special: { every: 4, mult: 1.5, name: 'Captain’s order' } } }) && D.LORE)
  D.LORE[CAP] = { note: 'A captain on every tenth floor. Every fourth blow he shouts an order and hits harder.', legend: 'The King paid his captains by the bell, so they argued over every one. It took ten years to get them all, and most of that was the arguing.' };
if (makeCrew(LAUGH, R.laugh, 'The captain who laughed', 'hollow', { capt: { special: { every: 3, mult: 1.6, name: 'The laugh' } } }) && D.LORE)
  D.LORE[LAUGH] = { note: 'He led the raid on Withy Green. He laughs just before he hits you hard.', legend: 'Rook was under the belfry floor that night and heard him through the boards. The captain doesn’t remember it. He asked which town, and then he asked how big the bell was.' };
const ALL = () => R.crews.map(([t]) => R.crewId(t)).concat([CAP, LAUGH]);
/* the creature on floor f */
/* a level a floor (node: the runs in docs/bell-raids.md): food carries an ordinary floor, the captains are the walls */
R.levelStep = 1;
R.levelAt = (base, f) => base + (f - 1) * R.levelStep;
R.foeAt = f => (f % R.laughEvery === 0 ? LAUGH : f % R.capEvery === 0 ? CAP : R.crewId(R.crews[(f - 1) % R.crews.length][0]));
/* ---------- the week ---------- */
const weekNo = (t = Date.now()) => Math.floor((Math.floor(t / 864e5) + 3) / 7); /* weeks start on Monday */
Q.raidMod = (t = Date.now()) => R.mods[((weekNo(t) % R.mods.length) + R.mods.length) % R.mods.length];
/* ---------- the save: S.raids = { best, wk: { w, best }, run: { floor, base, mod } | null, got: { id: time },
   bells: { twist: time } } ---------- */
const st = () => { const s = S(); let r = s.raids; if (!r || typeof r !== 'object' || Array.isArray(r)) r = s.raids = {};
  r.best = Math.max(0, Math.floor(+r.best || 0)); if (!r.got || typeof r.got !== 'object' || Array.isArray(r.got)) r.got = {};
  if (!r.bells || typeof r.bells !== 'object' || Array.isArray(r.bells)) r.bells = {}; for (const k of Object.keys(r.bells)) if (!R.mods.some(m => m.id === k)) delete r.bells[k];
  for (const k of Object.keys(r.got)) if (!R.exhibits.some(e => e.id === k)) delete r.got[k];
  if (!r.wk || typeof r.wk !== 'object' || r.wk.w !== weekNo()) r.wk = { w: weekNo(), best: 0 };
  if (r.run && !(r.run && Number.isFinite(+r.run.floor) && r.run.floor >= 1 && Number.isFinite(+r.run.base))) r.run = null;
  return r; };
Q.raidState = st;
Q.raidsOpen = () => !!(S() && S().towns && S().towns.hollow && S().towns.hollow.boss);
/* a run in the save, read without writing: a hero who has never raided has no S.raids (st() makes it when a run starts) */
const saved = () => { const r = S() && S().raids; return !!(r && r.run); };
Q.raidRunning = () => { const r = saved() && st().run; return !!(r && Q.act && Q.act.kind === 'fight' && D.MON[Q.act.id] && D.MON[Q.act.id].raid); };
/* the numbers for floor f of a run: the base kind moved along the roster's level table to the run's level, then the
   week's twist and the captain's weight */
const restat = (f, run) => { const id = R.foeAt(f), m = D.MON[id], b = D.MON[R.statsOf] || D.MON[m.base]; if (!b) return m;
  const L = R.levelAt(run.base, f), tmp = Object.assign({}, b); delete tmp.shifted;
  if (D.shiftFoe) D.shiftFoe(tmp, b.cl - L); else tmp.cl = L;
  const mod = R.mods.find(x => x.id === run.mod) || {}, cap = id === CAP ? 1 : id === LAUGH ? 2 : 0, hpK = (mod.hp || 1) * (cap === 2 ? 2.6 : cap ? 2 : 1), atK = (mod.att || 1) * (cap === 2 ? 1.15 : cap ? 1.1 : 1);
  Object.assign(m, { cl: Math.round(L), hp: Math.max(1, Math.round(tmp.hp * hpK)), max: Math.max(1, Math.round(tmp.max * atK)), att: Math.max(1, Math.round(tmp.att * atK)), def: Math.max(1, Math.round(tmp.def * (mod.def || 1))), hs: b.hs, hp0: tmp.hp0, raidFloor: f,
    coins: Array.isArray(tmp.coins) ? tmp.coins.map(c => Math.round(c * (mod.coins || 1) * (cap ? 3 : 1))) : m.coins });
  return m; };
Q.raidFoe = f => { const r = st().run || { base: Math.max(R.minBase, Q.combatLvl()), mod: Q.raidMod().id }; return restat(f, r); };
/* ---------- starting and ending a run ---------- */
/* what a run costs: half once floor 50 has been cleared, and more for any twist but the week's own */
Q.raidFee = (mod = Q.raidMod().id) => { const best = +((S() && S().raids) || {}).best || 0; return (best >= R.bellFloor ? R.fee / 2 : R.fee) + (mod === Q.raidMod().id ? 0 : R.twistFee); };
/* the small bells hung at home, one a twist (js/remember.js) */
Q.raidBells = () => { const b = ((S() && S().raids) || {}).bells || {}; return R.mods.filter(m => b[m.id]).map(m => ({ id: m.id, name: m.bell })); };
Q.raidStart = (twist = Q.raidMod().id) => { if (!Q.raidsOpen() || Q.forecasting || (Q.sim && Q.sim.on)) return false; const r = st();
  if (Q.raidRunning() || !R.mods.some(m => m.id === twist)) return false; const fee = Q.raidFee(twist);
  if (S().coins < fee) { Q.toast && Q.toast(`A run costs ${fmt(fee)} coins.`, true); return false; }
  const snap = { coins: S().coins, run: r.run, act: S().act };
  S().coins -= fee; r.run = { floor: 1, base: Math.max(R.minBase, Q.combatLvl()), mod: twist, started: Date.now() }; restat(1, r.run);
  starting = true; const ok = Q.startAct('fight', R.foeAt(1)); starting = false;
  if (!ok) { S().coins = snap.coins; r.run = snap.run; return false; }
  if (Q.save && Q.save() === false) { if (Q.stopAct) Q.stopAct(true); S().coins = snap.coins; r.run = snap.run; Q.toast && Q.toast('Could not save. Nothing was spent.', true); return false; }
  Q.sfx && Q.sfx('coin'); Q.emit && Q.emit('raids'); return true; };
let starting = false;
const endRun = why => { const r = st(); if (!r.run) return; const top = r.run.floor - 1; r.run = null;
  if (!Q.forecasting && !(Q.sim && Q.sim.on)) { Q.notify && Q.notify({ kind: 'info', key: 'raids:end', icon: 'shield', title: 'Bell Raids run over', text: top > 0 ? `You cleared ${top} floor${top === 1 ? '' : 's'}${why ? '. ' + why : '.'}` : `No floors cleared${why ? '. ' + why : '.'}` }); Q.emit && Q.emit('raids'); } };
/* a fight that is not this run's (a Retreat, a defeat, another task) ends the run */
Q.on && Q.on('act', () => { if (starting || !saved()) return; const r = st(); if (!r.run) return; if (Q.act && Q.act.kind === 'fight' && D.MON[Q.act.id] && D.MON[Q.act.id].raid) return; endRun(''); });
/* a saved run comes back with the save: its creature's numbers are set again before the fight resumes */
{ const load0 = Q.load; if (load0) Q.load = (...a) => { const ok = load0(...a); try { if (ok && S() && S().raids && S().raids.run) { const r = st(); if (r.run) restat(r.run.floor, r.run); } } catch (e) {} return ok; }; }
/* ---------- a floor cleared ---------- */
(Q.killHooks = Q.killHooks || []).push(m => { if (!m || !m.raid || Q.forecasting || (Q.sim && Q.sim.on) || !saved()) return; const r = st(); if (!r.run) return;
  const f = r.run.floor; r.best = Math.max(r.best, f); r.wk.best = Math.max(r.wk.best || 0, f);
  const ex = R.byFloor[f]; if (ex && !r.got[ex.id]) { r.got[ex.id] = Date.now(); Q.notify && Q.notify({ kind: 'info', key: 'raids:exhibit', icon: 'museum', title: `Bell Room: ${ex.name}`, text: `Found on floor ${f}. It is on show in the Museum.` }); Q.museumScan && Q.museumScan(); }
  /* a bell for each twist, the first time floor 50 falls under it */
  const mod = f === R.bellFloor && R.mods.find(x => x.id === r.run.mod); if (mod && !r.bells[mod.id]) { const first = !Object.keys(r.bells).length; r.bells[mod.id] = Date.now();
    Q.notify && Q.notify({ kind: 'info', key: 'raids:bell', icon: 'trophy', title: `${mod.bell} is yours`, text: `Floor ${f} cleared under ${mod.name}. It’s hanging at home, over the notice board.${first ? ` Runs are ${fmt(R.fee / 2)} coins from now on.` : ''}` }); }
  r.run.floor = f + 1; });
/* the next floor walks in: the engine keeps the hero's health and the fight's food, and rests between fighters */
{ const next0 = Q.nextEncounter; Q.nextEncounter = m => { if (m && m.raid) { if (Q.forecasting || (Q.sim && Q.sim.on)) return null; const r = st(); if (!r.run) return null; return restat(r.run.floor, r.run); } return next0(m); }; }
/* the opening: Rook's last job, once the Hollow King falls */
(Q.killHooks = Q.killHooks || []).push(m => { if (!m || !m.boss || m.town !== 'hollow' || Q.forecasting || (Q.sim && Q.sim.on)) return;
  setTimeout(() => { if (!Q.raidsOpen() || (S().seen || {}).raids) return; (S().seen = S().seen || {}).raids = 1;
    Q.notify && Q.notify({ kind: 'unlock', key: 'feature:bellraids', page: 'bellraids', skill: 'combat', icon: 'shield', title: 'Bell Raids unlocked', name: 'Bell Raids', ribbon: 'Rook’s last job',
      text: 'The crews that took the bells never went home. Climb the King’s old vaults and see how high you get.', action: { label: 'Open Bell Raids', fn: () => Q.go('bellraids') } }); }, 0); });
/* ---------- the exhibits and the stair, drawn by hand (js/hand_places_3.js): 64 x 64 at a logical 32, and 64 x 740 ---------- */
const A = Q.pixelArt, hand = () => (A && A.HANDMADE) || {};
Q.raidExhibitUrl = (id, k = 1) => { const H = hand(), f = H.EXHIBITS && H.EXHIBITS[id]; if (!f || !A.url) return ''; const make = () => H.sprOf(f(), 32, 32);
  return k > 1 && A.fineUrl ? A.fineUrl('item:bellex_' + id, k, make) : A.url('item:bellex_' + id, make); };
Q.raidBellUrl = id => { const H = hand(), f = H.BELLS && H.BELLS[id]; return f && A.url ? A.url('icon:raidbell_' + id, () => H.sprOf(f())) : ''; };
const stairHtml = () => { const H = hand(); if (!H.STAIR || !A.url) return ''; return `<img class="br-stair px" src="${A.url('place:vaultstair', () => H.sprOf(H.STAIR()))}" width="64" height="740" alt="">`; };
/* ---------- the museum's Bell Room ---------- */
if (Array.isArray(D.WINGS) && !D.WINGS.some(w => w.id === 'bellroom'))
  D.WINGS.push({ id: 'bellroom', name: 'The Bell Room', bonus: { dr: .02 }, gives: 'Damage taken −2%',
    entries: () => R.exhibits.map(e => ({ key: 'bell:' + e.id, name: e.name, text: e.text, art: k => Q.raidExhibitUrl(e.id, k), floor: e.floor, have: () => !!(S().raids && S().raids.got && S().raids.got[e.id]) })) });
/* ---------- the page: Rook and the run on the left, the vault stair, then the picked floor ---------- */
UI.raidPick = null; UI.raidTwist = null;   /* the twist picked for the next run; null is the week's own */
const crewLabel = f => { const id = R.foeAt(f); return id === LAUGH ? 'The captain who laughed' : id === CAP ? 'Crew captain' : `${SHORT(D.MON[id].town)} crew`; };
UI.V.bellraids = () => {
  if (!Q.raidsOpen()) return `<section class="panel br-col"><h2 class="ribbon">Bell Raids</h2><p>Opens once the Hollow King is beaten.</p></section>`;
  const r = st(), run = r.run, live = Q.raidRunning(), week = Q.raidMod(), mod = R.mods.find(x => x.id === (run ? run.mod : UI.raidTwist)) || week, fee = Q.raidFee(mod.id), at = live ? run.floor : r.best + 1;
  const lo = Math.max(1, at - 5), floors = []; for (let f = lo; f < lo + 10; f++) floors.push(f);
  let pick = UI.raidPick; if (!pick || pick < lo || pick >= lo + 10) pick = at; UI.raidPick = pick;
  const base = run ? run.base : Math.max(R.minBase, Q.combatLvl()), lvl = f => Math.round(R.levelAt(base, f));
  const rook = (D.FOLK || []).find ? (D.FOLK || []).find(x => x.id === 'rook') : null, face = rook && Q.folkUrl ? `<img src="${Q.folkUrl(rook, 2)}" alt="">` : '';
  const rows = floors.map(f => { const id = R.foeAt(f), m = D.MON[id], done = f <= r.best, here = live && f === run.floor, ex = R.byFloor[f], got = ex && r.got[ex.id];
    const state = here ? '<span class="br-next">Fighting</span>' : done ? '<span class="br-tick" aria-label="Cleared">✓</span>' : f === r.best + 1 && !live ? '<span class="br-next">Next best</span>' : '';
    return `<button class="br-floor ${f === pick ? 'selected' : ''} ${done ? 'done' : ''} ${id !== R.crewId(R.crews[(f - 1) % 8][0]) ? 'cap' : ''}" data-do="raidpick" data-a="${f}" aria-pressed="${f === pick}"><span class="br-fno">${f}</span><span class="br-port">${Q.monSprite(m, 48)}</span><span class="br-fname"><b>${esc(crewLabel(f))}</b><small>Lv ${lvl(f)}</small></span><span class="br-end">${state}${ex ? `<span class="br-ex ${got ? 'got' : ''}" data-tip="text:${esc(got ? ex.name + ', in the Bell Room' : 'An exhibit for the Bell Room, the first time this floor is cleared')}"><img src="${Q.raidExhibitUrl(ex.id)}" alt="${got ? esc(ex.name) : ''}" width="32" height="32"></span>` : ''}</span></button>`; }).reverse().join('');
  const hpNow = Math.round(S().hp || 0), hpMax = Q.maxHp ? Q.maxHp() : hpNow, food = Q.foods ? Q.foods().reduce((n, id) => n + (Q.have(id) || 0), 0) : null;
  const runCard = live ? `<div class="br-runlive"><div class="br-k">Run in progress, ${esc(mod.name)}</div><div class="br-big">Floor ${run.floor}</div><div class="br-bar" role="img" aria-label="Health ${hpNow} of ${hpMax}"><i style="width:${hpMax ? Math.max(0, Math.min(100, hpNow / hpMax * 100)) : 0}%"></i></div><div class="br-line">Health ${fmt(hpNow)} / ${fmt(hpMax)}${food != null ? `, ${fmt(food)} food left` : ''}</div><div class="br-line quiet">A defeat or Retreat ends the run.</div><button class="btn primary br-go" data-do="go" data-a="combat">Watch the fight</button><button class="btn br-stop" data-do="stop">Retreat and end the run</button></div>`
    : `<div class="br-k">The crews</div><div class="br-twists">${R.mods.map(m => `<button class="br-twist ${m === mod ? 'selected' : ''}" data-do="raidtwist" data-a="${m.id}" aria-pressed="${m === mod}"><span class="br-bell ${r.bells[m.id] ? 'got' : ''}" data-tip="text:${esc(r.bells[m.id] ? `${m.bell}, hanging at home` : `Clear floor ${R.bellFloor} with these crews and their bell hangs at home`)}"><img src="${Q.raidBellUrl(m.id)}" alt="${r.bells[m.id] ? esc(m.bell) : ''}" width="20" height="30"></span><b>${esc(m.name)}</b><small ${m === week ? 'data-tip="text:This week’s twist costs nothing extra. A new one comes on Monday."' : ''}>${m === week ? 'This week' : `+${fmt(R.twistFee)} coins`}</small></button>`).join('')}</div><div class="br-line">${esc(mod.text)}</div>
       <div class="br-k">Your best</div><div class="br-big">${r.best ? 'Floor ' + r.best : 'No floors yet'}</div>${r.wk.best ? `<div class="br-line quiet">This week: floor ${r.wk.best}</div>` : ''}
       <button class="btn primary br-go" data-do="raidstart" ${S().coins < fee ? 'disabled' : ''}>Start a run for ${UI.money ? UI.money(fee) : fmt(fee)}</button>
       <div class="br-line quiet">${S().coins < fee ? `Needs ${fmt(fee - S().coins)} more coins. ` : ''}Health and food carry from floor to floor. A defeat or Retreat ends the run.</div>`;
  const pm = D.MON[R.foeAt(pick)], pid = pm.id, pex = R.byFloor[pick], cap = pid === CAP || pid === LAUGH, got = R.exhibits.filter(e => r.got[e.id]).length;
  const nextEx = R.exhibits.find(e => !r.got[e.id]);
  const detail = `<h3>Floor ${pick}: ${esc(crewLabel(pick))}</h3><div class="br-plate">${Q.monSprite(pm, 192)}</div>
    <div class="br-facts"><div><span>Level</span><b>${lvl(pick)}</b></div><div><span>${cap ? 'Fights' : 'Crew from'}</span><b>${cap ? (pid === LAUGH ? 'Laughs before every third blow, which is the hard one' : 'Shouts an order every fourth blow') : esc(TOWN_NAME(pm.town))}</b></div>${pex ? `<div><span>Exhibit</span><b>${r.got[pex.id] ? esc(pex.name) + ' ✓' : 'One for the Bell Room, the first time you clear this floor'}</b></div>` : ''}</div>
    <div class="br-k">The Bell Room, ${got} / ${R.exhibits.length}</div><div class="br-exs">${R.exhibits.map(e => r.got[e.id] ? `<span class="br-exh have" data-tip="text:${esc(e.name)}, floor ${e.floor}"><img src="${Q.raidExhibitUrl(e.id, 2)}" alt="${esc(e.name)}" width="64" height="64"></span>` : `<span class="br-exh" data-tip="text:Floor ${e.floor}" aria-label="Not found yet, floor ${e.floor}">${e.floor}</span>`).join('')}</div>
    <div class="br-line quiet">${nextEx ? `Next exhibit: floor ${nextEx.floor}. ` : 'Every exhibit is on show. '}Finished: damage taken −2%.</div>`;
  return `<div class="br-page"><section class="panel br-col br-run"><h2 class="ribbon">Bell Raids</h2><div class="br-rook">${face}<p>“They never went home, the crews. They’re in his vaults, all of them, floor on floor. See how far up you get.” <small>Rook</small></p></div>${runCard}</section>
  <section class="panel br-col br-ladder"><h3>The vault stair</h3><div class="br-list">${stairHtml()}${rows}</div><div class="br-line quiet">A crew from a different town on every floor, each a level stronger. A captain every 10th floor.</div></section>
  <section class="panel br-col br-detail">${detail}</section></div>`;
};
UI.DO.raidpick = f => { UI.raidPick = Math.max(1, Math.floor(+f || 1)); UI.render(false); };
UI.DO.raidtwist = id => { UI.raidTwist = R.mods.some(m => m.id === id) && id !== Q.raidMod().id ? id : null; UI.render(false); };
UI.DO.raidstart = () => { if (Q.raidStart(UI.raidTwist || undefined)) { UI.taskChoice = UI.taskChoice || {}; Q.go('combat'); } else UI.render(false); };
Q.on && Q.on('raids', () => { if (UI.view === 'bellraids') UI.render(false); });
/* the art: crews and captains wear their kind's drawings (the stage, cards and guide), set once every script has drawn */
const alias = () => { if (!A) return; for (const id of ALL()) { const b = D.MON[id] && D.MON[id].base; if (!b) continue;
  if (A.CREATURE_SPECS && A.CREATURE_SPECS[b] && !A.CREATURE_SPECS[id]) A.CREATURE_SPECS[id] = (...a) => A.CREATURE_SPECS[b](...a);
  for (const reg of [A.VIEWS, A.BIG_VIEWS]) if (reg) for (const v of ['front', 'side']) if (reg[v] && reg[v][b] && !reg[v][id]) reg[v][id] = (...a) => reg[v][b](...a); } };
alias(); if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', alias);
})();
