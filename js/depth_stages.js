/* Idlewick: skill depth, stage 2 systems open one at a time (owner, 13 Dec 2026, review group 22 C7: "Each Stage 2
   system ... unlocks at its own town or level gate with a short guided first-use quest in a giver's voice, and the next
   system does not unlock until the previous one has been used once"; docs/skill-depth.md).
     systems    a skill's own systems are its steps with a `sys` or a signature (DQ.depthSys), in level order
                (D.DEPTH_SYSTEMS[skill]). Their levels stay where they were.
     staging    a system is open once its level is reached and every earlier system of that skill has been used once
                (S.depth.used[id] = true). One whose level is reached while the one before it is still unused is
                "next up": named, with what to do ("Set a fish pot once to open it"), never usable. DQ.depthSys answers
                with the staging, so every system's own gate (pots, the round, cross-breeding, lines...) follows it;
                a system's recipes are gated through DQ.recipeGate.
     first use  one real use of the open system (one catch with bait, one pot set, one compost, one shared-heat batch...)
                marks it used, recorded by the hooks below. Never in a forecast; time away counts only what really ran
                there (a system that is not open never runs). Using one opens the next if its level is reached: an
                unlock moment with the next guide's line.
     guide      an open, unused system shows one short guide on its skill's page: the giver's face, the system's name,
                one line in their voice and, for a recipe, a button to it; the next system waiting on it is named under
                it. The level-up or first-use moment that opens a system carries the same line.
     old saves  a save from before the rule (no S.depth.used) is seeded so nothing open closes: every system below the
                highest one reached counts as used, and the highest too when the save shows it was (pots out, a
                hybrid seed found ...). Fresh-start rule: never take away something earned.
   Level-up lines and the pace of the first thirty levels are unchanged: only systems are staged. */
(() => {
const DQ = window.DQ, D = DQ.data, S = () => DQ.S;
const UI = DQ.ui || (DQ.ui = {});
if (!DQ.depthState || !D.DEPTH_REWARDS) return;
const esc = DQ.esc || (s => String(s));
const lvl = sk => (DQ.lvl ? DQ.lvl(sk) : 1);
const record = v => !!v && typeof v === 'object' && !Array.isArray(v);
const filled = v => record(v) && Object.keys(v).length > 0;

/* ---------- the systems of each skill, in level order ---------- */
const sysIdOf = x => (x.sys && x.sys.id) || (x.kind === 'signature' && x.arg && x.arg.id) || null;
const ORDER = D.DEPTH_SYSTEMS = {};
for (const [sk, steps] of Object.entries(D.DEPTH_REWARDS)) {
  const list = (steps || []).filter(sysIdOf).map(x => ({ id: sysIdOf(x), sk, lvl: x.lvl, step: x })).sort((a, b) => a.lvl - b.lvl);
  if (list.length) ORDER[sk] = list; }
const SKILL_OF = {}; for (const [sk, list] of Object.entries(ORDER)) for (const s of list) SKILL_OF[s.id] = sk;
DQ.depthSysSkill = id => SKILL_OF[id] || null;

/* ---------- each system's name, its first use and its guide ----------
   todo: what to do, in a few words (the next-up line and a gated recipe's card); say: one line in the giver's voice;
   recipe: a recipe the guide points at (a button); seen(st): what an older save shows it has already done */
const seenItem = (st, ...ids) => ids.some(id => (st.seen && st.seen.items && st.seen.items[id]) || (st.inv && st.inv[id] > 0) || (st.bank && st.bank[id] > 0));
const z = st => (record(st.depth) ? st.depth : {});
const pair = () => { const L = lvl('farming'), crop = id => (D.CROP && D.CROP[id]) || null;
  const h = (D.HYBRIDS || []).find(x => crop(x.a) && crop(x.b) && crop(x.a).lvl <= L && crop(x.b).lvl <= L) || (D.HYBRIDS || [])[0];
  return h && crop(h.a) && crop(h.b) ? `${crop(h.a).name.toLowerCase()} beside ${crop(h.b).name.toLowerCase()}` : 'two different crops side by side'; };
const GUIDE = D.DEPTH_GUIDES = {
  bait: { name: 'Bait', todo: 'Fish with bait once', say: () => 'They’ve each got one bait they like best. Put something on the hook and see who comes. Whatever you use for a fish, you’ll go on using.', seen: st => filled(z(st).baitKnown) },
  pots: { name: 'Your pots', todo: 'Put a fish pot out once', say: () => 'A pot does the fishing for you. Put one in the shallows, go and do something else, and empty it when you’re back.', seen: st => Array.isArray(z(st).pots) && z(st).pots.some(Boolean) },
  grove: { name: 'Your grove', todo: 'Say what one of your trees is for', say: () => 'There’s a bit of ground up there nobody’s using, so I’ve put three trees in it for you. They’ll grow whenever you’re chopping. Cut them, coppice them or leave them be, it’s up to you.', seen: st => record(st.grove) },
  mine: { name: 'Your mine', todo: 'Break through to your first floor', say: () => 'I’ve marked you out a shaft of your own. Every rock you break digs it a bit deeper, wherever you are. When you get to a floor, tell me what you want it for.', seen: st => record(st.mine) && !!(st.mine.f || []).length },
  alertness: { name: 'Reading the mark', todo: 'Lift from a mark once', say: () => 'Watch their eyes. The number tells you how wary they are, so pick one who’s busy.', seen: st => Object.keys(st.mast || {}).some(k => k.startsWith('thieve:')) },
  round: { name: 'Your round', todo: 'Put two marks on your round', say: () => 'Don’t keep working the same pocket. Pick a few people and go round them. By the time you’re back at the first one, they’ve forgotten you and they’ve been paid.', seen: st => record(st.thief) && (st.thief.round || []).length > 1 },
  soil: { name: 'Rich soil', todo: 'Compost a plot once', say: () => 'That soil’s tired. Dig some compost in, and use the burnt dishes, it’s what they’re for.', seen: st => filled(z(st).soil) },
  cross: { name: 'Cross-breeding', todo: 'Harvest beside a crossing crop once', say: () => `Grow ${pair()}, then harvest. If they’ve been side by side long enough you sometimes get one that’s a bit of both.`, seen: st => (D.HYBRIDS || []).some(h => seenItem(st, 'seed_' + h.id, 'crop_' + h.id)) },
  lines: { name: 'Livestock lines', todo: 'Collect from your animals once', say: () => 'Keep collecting from them. Sooner or later one has two young, and you’ve only room for one of them, so you get to pick.', seen: st => ((st.farm && st.farm.animals) || []).some(a => a && (a.dpCol || a.dpGen)) },
  herd: { name: 'The herd', todo: 'Set a field trap where the herd is', say: () => 'There’s a big herd of deer up the far end of your road, and it never stays put. Set your field traps wherever it is and you’ll bring back twice as much.', seen: st => record(st.herd) && !!st.herd.follow },
  seasoning: { name: 'Herb seasoning', todo: 'Pick herb seasoning once', say: () => 'Put some herbs in and it’ll heal a bit more, but it takes longer. Pick Herbs under Seasoning.', seen: st => z(st).season === 'herbs' },
  travel_meals: { name: 'Travel meals', todo: 'Cook a travel meal once', recipe: 'cook_watchman_supper', say: () => 'Cook something for the road. You can only carry one supper in you at a time, so make it a good one.', seen: st => seenItem(st, 'watchman_supper', 'trail_lunch') },
  shared_heat: { name: 'Shared-heat steel', todo: 'Smelt shared-heat steel once', recipe: 'smelt_shared_heat', say: () => 'Three steel bars in one heat, and you save two coal. Don’t rush the first one.', seen: st => !!(st.mast && st.mast['recipe:smelt_shared_heat']) },
  jewellery_sets: { name: 'Jewellery sets', todo: 'Wear a matching ring and amulet', say: () => 'Wear a ring and an amulet with the same stone in. They work better as a pair.', seen: st => { const e = st.equip || {}; return !!e.ring && /^ring_/.test(e.ring) && e.amulet === 'amulet_' + e.ring.slice(5); } },
  shallow_refit: { name: 'Shallow-water refit', todo: 'Build the refit once', recipe: 'build_shallow_refit', say: () => 'Give the skiff a shallower keel and it’ll stop catching on the sandbars. You only have to do it once.', seen: st => seenItem(st, 'shallow_refit') },
  flask: { name: 'Your flask', todo: 'Put a brew in your flask', say: () => 'I’ve had this flask in the cupboard for years, and you’d get more use out of it than I do. Put a brew in each side and have a sip while you’re working. It’s under the potions there, on the left.', seen: st => !!(st.flask && st.flask.n && st.flask.n.some(Boolean)) },
  fleet: { name: 'The fleet', giver: 'ilsa', todo: 'Send a second ship out', say: () => 'You’ll have two ships soon, and you can only be on one of them. I can find a crew for the other. Tell me which island she’s going to and she’ll be there and back all day.', seen: st => record(st.fleet) && Object.values(st.fleet.r || {}).some(r => r && r.n > 0) },
  wreck: { name: 'Masts in the water', giver: 'ilsa', todo: 'Raise the wreck', say: () => 'Have you seen those two masts past Coral Reach? That’s the Late Arrival. She went down with a hold full of cheese when my mother was harbourmaster, and everybody rowed home. If you lend a hand with the ropes whenever you’re out that way, I think we could have her up.', seen: st => record(st.fleet) && !!(st.fleet.w && st.fleet.w.up) },
  race: { name: 'Races', giver: 'marro', todo: 'Race somebody', say: () => 'You! You’ve got a visitor! Fletcher Sibbie’s come all the way up from Mossbarrow and says you’re slow! A hundred laps on the sand bag! Go and see to it!', seen: st => record(st.ath) && (filled(st.ath.races) || filled(st.ath.won)) },
  dual_decoction: { name: 'Goodtrail decoction', todo: 'Brew Goodtrail once', recipe: 'brew_goodtrail', say: () => 'Brew a Goodtrail decoction. One bottle looks after your traps and your beasts.', seen: st => seenItem(st, 'trail_decoction') },
};
/* a recipe that belongs to a system waits for it to open */
const RECIPE_SYS = { cook_watchman_supper: 'travel_meals', cook_trail_lunch: 'travel_meals', smelt_shared_heat: 'shared_heat', build_shallow_refit: 'shallow_refit', brew_goodtrail: 'dual_decoction' };
const RECIPE_USE = Object.assign({ cook_pond_lunch: 'travel_meals' }, RECIPE_SYS);
const nameOf = id => (GUIDE[id] && GUIDE[id].name) || ((ORDER[SKILL_OF[id]] || []).find(s => s.id === id) || {}).step?.name || id;
const todoOf = id => (GUIDE[id] && GUIDE[id].todo) || `Use ${nameOf(id).toLowerCase()} once`;
DQ.depthSysName = nameOf;

/* ---------- the saved first uses ---------- */
const U = () => { const zz = DQ.depthState(); if (!record(zz.used)) zz.used = {}; return zz.used; };
DQ.depthSysUsed = id => !!(S() && U()[id]);
const seed = st => { const used = {}, xp = st.xp || {};
  for (const [sk, list] of Object.entries(ORDER)) { const L = D.lvlOf ? D.lvlOf(+xp[sk] || 0) : 1, got = list.filter(s => L >= s.lvl);
    got.forEach((s, i) => { let shown = false; try { shown = !!(GUIDE[s.id] && GUIDE[s.id].seen(st)); } catch (e) { shown = false; } if (i < got.length - 1 || shown) used[s.id] = true; }); }
  return used; };
DQ.depthSeedUsed = seed;
(DQ.saveChecks = DQ.saveChecks || []).push(st => {
  if (!record(st.depth)) st.depth = {};
  const u = st.depth.used;
  if (!record(u)) { st.depth.used = seed(st); return; }
  for (const k of Object.keys(u)) if (!SKILL_OF[k] || u[k] !== true) delete u[k]; });

/* ---------- open, next up, used ---------- */
const at = (sk, id) => { const list = ORDER[sk] || [], i = list.findIndex(s => s.id === id); return i < 0 ? null : { list, i, s: list[i] }; };
const levelIn = (sk, s) => (!DQ.skillUnlocked || DQ.skillUnlocked(sk)) && lvl(sk) >= s.lvl;
const prevUsed = (sk, id) => { const p = at(sk, id); if (!p) return true; if (!S()) return false; const u = U(); return p.list.slice(0, p.i).every(x => u[x.id]); };
const sys0 = DQ.depthSys;
DQ.depthSys = (sk, id) => !!sys0(sk, id) && prevUsed(sk, id);
DQ.depthSysOpen = DQ.depthSys;
/* 'locked' (level not reached), 'next' (reached, waiting on the one before), 'open' (open, not used yet), 'used' */
DQ.depthSysState = (sk, id) => { const p = at(sk, id); if (!p || !S() || !levelIn(sk, p.s)) return 'locked'; if (!prevUsed(sk, id)) return 'next'; return U()[id] ? 'used' : 'open'; };

/* the giver: someone met who knows the skill (the skill's own townsfolk first), else the first of them */
const giverOf = sk => { const own = (ORDER[sk] || []).map(s => (GUIDE[s.id] || {}).giver).filter(Boolean), pref = ((D.DEPTH_CFG || {})[sk] || {}).givers || own, met = DQ.folkMet ? DQ.folkMet() : [], all = D.FOLK || [];
  return pref.map(id => met.find(f => f.id === id)).find(Boolean) || pref.map(id => all.find(f => f.id === id)).find(Boolean) || null; };
const shortName = f => DQ.folkShort(f.n);
const sayOf = id => { const g = GUIDE[id]; try { return g ? g.say() : ''; } catch (e) { return ''; } };
DQ.depthGuideLine = (sk, id) => { const t = sayOf(id); if (!t) return ''; const f = giverOf(sk); return f ? `${shortName(f)}: “${t}”` : `“${t}”`; };

/* one real use: mark it, and open the next system if its level is reached */
const use = (sk, id) => { if (DQ.forecasting || !S() || !sk) return false; if (DQ.depthSysState(sk, id) !== 'open') return false;
  U()[id] = true;
  const p = at(sk, id), nx = p && p.list[p.i + 1];
  if (nx && DQ.depthSysState(sk, nx.id) === 'open' && DQ.notify) { const skd = D.SK[sk] || {}, line = DQ.depthGuideLine(sk, nx.id);
    DQ.notify({ kind: 'unlock', key: `sysopen:${sk}:${nx.id}`, skill: sk, page: skd.page, icon: sk, col: skd.col, title: `${nameOf(nx.id)} is open`, name: nameOf(nx.id), ribbon: `New in ${skd.name || 'your skill'}`, text: line, line }); }
  return true; };
DQ.depthUse = (sk, id) => use(sk || SKILL_OF[id], id);

/* ---------- the hooks that see a first use ---------- */
{ const c0 = DQ.depthCycle; DQ.depthCycle = (a, made, extra) => {
  const key = a && !DQ.forecasting && S() ? ((extra && extra.key) || DQ.depthKey(a)) : null;
  const bait = key && key.startsWith('fish:') && DQ.depthBaitNow ? DQ.depthBaitNow(key.slice(5)) : null;
  const r = c0(a, made, extra);
  if (!key || DQ.forecasting || !S()) return r;
  try {
    if (bait && made > 0) use('fishing', 'bait');
    if (key.startsWith('thieve:')) use('thieving', 'alertness');
    if (key.startsWith('recipe:') && made > 0) { const id = RECIPE_USE[key.slice(7)]; if (id) use(SKILL_OF[id], id); }
  } catch (e) { if (window.console) console.warn('depth stages', e); }
  return r; }; }
/* the pots, the grove, the mine, the herd and the round mark their own first use (js/fish_pots.js, grove.js, mine.js, herd.js, thief_round.js) */
if (DQ.depthCompost) { const c0 = DQ.depthCompost; DQ.depthCompost = (...a) => { const r = c0(...a); if (r !== false && r != null) use('farming', 'soil'); return r; }; }
if (UI.DO && UI.DO.depthseason) { const s0 = UI.DO.depthseason; UI.DO.depthseason = (...a) => { const r = s0(...a); if (DQ.depthSeason && DQ.depthSeason().id === 'herbs') use('cooking', 'seasoning'); return r; }; }
if (DQ.harvest) { const h0 = DQ.harvest; DQ.harvest = (i, o = {}) => { const p = S() && S().farm && S().farm.plots[i];
  const can = !o.by && !DQ.forecasting && p && p.crop && DQ.plotRipe && DQ.plotRipe(p) && DQ.depthSys('farming', 'cross') && DQ.depthCrossAt && DQ.depthCrossAt(i, p.crop).length > 0;
  const ok = h0(i, o); if (ok && can) use('farming', 'cross'); return ok; }; }
if (DQ.collect) { const k0 = DQ.collect; DQ.collect = (i, o = {}) => { const on = !DQ.forecasting && DQ.depthSys('farming', 'lines'); const n = k0(i, o); if (n && on) use('farming', 'lines'); return n; }; }
if (DQ.bonus) { const b0 = DQ.bonus; DQ.bonus = (...a) => { const b = b0(...a); const st = S();
  if (st && !DQ.forecasting && !(DQ.sim && DQ.sim.on) && st.equip && !U().jewellery_sets && GUIDE.jewellery_sets.seen(st) && DQ.depthSys('crafting', 'jewellery_sets')) use('crafting', 'jewellery_sets');
  return b; }; }
/* a system's recipes wait for it (the level lock shows itself first) */
{ const g0 = DQ.recipeGate; DQ.recipeGate = r => { const base = g0 ? g0(r) : ''; if (base || !r || !S()) return base || '';
  const id = RECIPE_SYS[r.id], sk = id && SKILL_OF[id]; if (!sk || DQ.depthSysState(sk, id) !== 'next') return '';
  const p = at(sk, id); return `${todoOf(p.list[p.i - 1].id)} first`; }; }

/* ---------- the guide on the skill's page ---------- */
const guideHtml = sk => { const list = ORDER[sk]; if (!list || !S() || (DQ.skillUnlocked && !DQ.skillUnlocked(sk))) return '';
  const cur = list.find(s => DQ.depthSysState(sk, s.id) === 'open'); if (!cur) return '';
  const g = GUIDE[cur.id] || {}, r = g.recipe && D.RECIPES[g.recipe];
  const recipeLocked = r && lvl(r.skill) < r.lvl;
  const nx = list[list.indexOf(cur) + 1], waiting = nx && DQ.depthSysState(sk, nx.id) === 'next';
  const f = giverOf(sk), face = f && DQ.folkPortrait ? DQ.folkPortrait(f.n, 32, 'dp-face') : '';
  const btn = r && UI.DO && UI.DO.skillrecipe ? `<button class="btn sm" data-do="skillrecipe" data-a="${esc(r.id)}" ${recipeLocked?'disabled':''}>${esc(r.name)}${recipeLocked?`, ${esc(D.SK[r.skill].name)} ${r.lvl}`:''}</button>` : '';
  return `<div class="dp-guide" data-dpk="guide:${esc(cur.id)}" role="note" aria-label="${esc(`New: ${nameOf(cur.id)}`)}">${face}<span class="dp-gtxt"><b>New: ${esc(nameOf(cur.id))}</b><span class="dp-gsay">${esc(DQ.depthGuideLine(sk, cur.id))}</span>${waiting ? `<small class="dp-gnext">Next up: <b>${esc(nameOf(nx.id))}</b>, ${esc(todoOf(cur.id))} to open it</small>` : ''}</span>${btn}</div>`; };
UI.depthGuideHtml = guideHtml;
if (UI.depthBlock) { const db0 = UI.depthBlock; UI.depthBlock = (sk, key, o = {}) => { const h = db0(sk, key, o); if (o.part === 'choices') return h; const g = guideHtml(sk); if (!g) return h;
  if (!h) return `<div class="depth ${o.cls || ''}" data-skill="${sk}">${g}</div>`;
  const m = /^<div class="depth[^"]*" data-skill="[^"]*">/.exec(h); return m ? m[0] + g + h.slice(m[0].length) : g + h; }; }
})();
