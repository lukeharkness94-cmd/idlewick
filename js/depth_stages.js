/* Idlewick: skill depth, stage 2 systems open one at a time (owner, 13 Dec 2026, review group 22 C7: "Each Stage 2
   system ... unlocks at its own town or level gate with a short guided first-use quest in a giver's voice, and the next
   system does not unlock until the previous one has been used once"; docs/skill-depth.md).
     systems    a skill's own systems are its steps with a `sys` or a signature (DQ.depthSys), in level order
                (D.DEPTH_SYSTEMS[skill]). Their levels stay where they were.
     staging    a system is open once its level is reached and every earlier system of that skill has been used once
                (S.depth.used[id] = true). One whose level is reached while the one before it is still unused is
                "next up": named, with what to do ("Set a fish pot once to open it"), never usable. DQ.depthSys answers
                with the staging, so every system's own gate (pots, notoriety, cross-breeding, lines...) follows it;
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
   Perks, flourishes, level-up lines and the pace of the first thirty levels are unchanged: only systems are staged. */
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
  bait: { name: 'Bait', todo: 'Fish with bait once', say: () => 'Every fish has a favourite bait. Put some on the hook and see who bites.', seen: st => filled(z(st).baitKnown) },
  pots: { name: 'Fish pots', todo: 'Set a fish pot once', say: () => 'A pot fishes while you don’t. Set one at a shrimp or minnow spot and come back later.', seen: st => Array.isArray(z(st).pots) && z(st).pots.length > 0 },
  ancient: { name: 'The ancient tree', todo: 'Swing at the ancient tree once', say: () => 'There’s an old giant by your best tree. Hours of work, that one, so start swinging.', seen: st => record(z(st).long) && !!z(st).long.woodcutting },
  shaft: { name: 'The deep shaft', todo: 'Dig the deep shaft once', say: () => 'Your best rock has a shaft under it. Dig, and see how deep it goes.', seen: st => record(z(st).long) && !!z(st).long.mining },
  alertness: { name: 'Reading the mark', todo: 'Lift from a mark once', say: () => 'Watch their eyes. The number says how wary they are. Pick one who isn’t looking.', seen: st => filled(z(st).alert) },
  notoriety: { name: 'Notoriety', todo: 'Get caught once', say: () => 'Get caught and the whole town remembers your face. Then you lie low somewhere else.', seen: st => filled(z(st).noto) },
  soil: { name: 'Rich soil', todo: 'Compost a plot once', say: () => 'Tired soil grows tired turnips. Dig some compost into a plot.', seen: st => filled(z(st).soil) },
  cross: { name: 'Cross-breeding', todo: 'Harvest beside a crossing crop once', say: () => `Grow ${pair()}, then harvest. Sometimes the two get ideas.`, seen: st => (D.HYBRIDS || []).some(h => seenItem(st, 'seed_' + h.id, 'crop_' + h.id)) },
  lines: { name: 'Livestock lines', todo: 'Collect from your animals once', say: () => 'Keep collecting from your animals. Now and then they raise young, and the young take after them.', seen: st => ((st.farm && st.farm.animals) || []).some(a => a && (a.dpCol || a.dpGen)) },
  seasoning: { name: 'Herb seasoning', todo: 'Pick herb seasoning once', say: () => 'A pinch of herbs and the food heals a bit more. Slower, mind. Pick Herbs under Seasoning.', seen: st => z(st).season === 'herbs' },
  travel_meals: { name: 'Travel meals', todo: 'Cook a travel meal once', recipe: 'cook_watchman_supper', say: () => 'Cook a travel meal. One proper supper on the road beats three in the pot.', seen: st => seenItem(st, 'watchman_supper', 'trail_lunch') },
  shared_heat: { name: 'Shared-heat steel', todo: 'Smelt shared-heat steel once', recipe: 'smelt_shared_heat', say: () => 'Three steel bars in one heat. Saves two coal and costs a bit of patience.', seen: st => !!(st.mast && st.mast['recipe:smelt_shared_heat']) },
  jewellery_sets: { name: 'Jewellery sets', todo: 'Wear a matching ring and amulet', say: () => 'A ring and an amulet of the same gem get on better together. Wear a matching pair.', seen: st => { const e = st.equip || {}; return !!e.ring && /^ring_/.test(e.ring) && e.amulet === 'amulet_' + e.ring.slice(5); } },
  shallow_refit: { name: 'Shallow-water refit', todo: 'Build the refit once', recipe: 'build_shallow_refit', say: () => 'Give the skiff a shallow keel and it stops scraping every sandbar. You only build it once.', seen: st => seenItem(st, 'shallow_refit') },
  dual_decoction: { name: 'Goodtrail decoction', todo: 'Brew Goodtrail once', recipe: 'brew_goodtrail', say: () => 'One brew for your traps and your beasts both. Brew a Goodtrail decoction.', seen: st => seenItem(st, 'trail_decoction') },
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
const TITLE = /^(the|Old|Elder|Sergeant|Seamstress|Hunter|Archivist|Harbourmaster|Mother|Granny|Foreman|Warden|Abbot|Smith|Captain|Fencing-master|Examiner|Fletcher|Brother|Sister|Father|Master|Mistress|Doctor|Herbalist|Chef|Cook)$/i;
const giverOf = sk => { const pref = ((D.DEPTH_CFG || {})[sk] || {}).givers || [], met = DQ.folkMet ? DQ.folkMet() : [], all = D.FOLK || [];
  return pref.map(id => met.find(f => f.id === id)).find(Boolean) || pref.map(id => all.find(f => f.id === id)).find(Boolean) || null; };
const shortName = f => String(f.n).split(' ').filter(x => !TITLE.test(x))[0] || f.n;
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
const longMark = sk => { const g = ((DQ.depthState() || {}).long || {})[sk]; return g ? `${g.prog}:${g.n}` : ''; };
{ const c0 = DQ.depthCycle; DQ.depthCycle = (a, made, extra) => {
  const key = a && !DQ.forecasting && S() ? ((extra && extra.key) || DQ.depthKey(a)) : null;
  const bait = key && key.startsWith('fish:') && DQ.depthBaitNow ? DQ.depthBaitNow() : null;
  const lsk = key ? (key.startsWith('wood:') ? 'woodcutting' : key.startsWith('mine:') ? 'mining' : null) : null, long0 = lsk ? longMark(lsk) : '';
  const noto = key && key.startsWith('thieve:') ? DQ.depthSys('thieving', 'notoriety') : false;
  const r = c0(a, made, extra);
  if (!key || DQ.forecasting || !S()) return r;
  try {
    if (bait && made > 0) use('fishing', 'bait');
    if (lsk && longMark(lsk) !== long0) use(lsk, lsk === 'mining' ? 'shaft' : 'ancient');
    if (key.startsWith('thieve:')) { if (noto && !made && !(DQ.unattended ? DQ.unattended() : DQ.sim && DQ.sim.on)) use('thieving', 'notoriety'); use('thieving', 'alertness'); }
    if (key.startsWith('recipe:') && made > 0) { const id = RECIPE_USE[key.slice(7)]; if (id) use(SKILL_OF[id], id); }
  } catch (e) { if (window.console) console.warn('depth stages', e); }
  return r; }; }
if (DQ.potSet) { const p0 = DQ.potSet; DQ.potSet = spot => { const r = p0(spot); if (r) use('fishing', 'pots'); return r; }; }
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
  const btn = r && UI.DO && UI.DO.skillrecipe ? `<button class="btn sm" data-do="skillrecipe" data-a="${esc(r.id)}" ${recipeLocked?'disabled':''}>${esc(r.name)}${recipeLocked?` · ${esc(D.SK[r.skill].name)} ${r.lvl}`:''}</button>` : '';
  return `<div class="dp-guide" data-dpk="guide:${esc(cur.id)}" role="note" aria-label="${esc(`New: ${nameOf(cur.id)}`)}">${face}<span class="dp-gtxt"><b>New: ${esc(nameOf(cur.id))}</b><span class="dp-gsay">${esc(DQ.depthGuideLine(sk, cur.id))}</span>${waiting ? `<small class="dp-gnext">Next up: <b>${esc(nameOf(nx.id))}</b> · ${esc(todoOf(cur.id))} to open it</small>` : ''}</span>${btn}</div>`; };
UI.depthGuideHtml = guideHtml;
if (UI.depthBlock) { const db0 = UI.depthBlock; UI.depthBlock = (sk, key, o = {}) => { const h = db0(sk, key, o); if (o.part === 'choices') return h; const g = guideHtml(sk); if (!g) return h;
  if (!h) return `<div class="depth ${o.cls || ''}" data-skill="${sk}">${g}</div>`;
  const m = /^<div class="depth[^"]*" data-skill="[^"]*">/.exec(h); return m ? m[0] + g + h.slice(m[0].length) : g + h; }; }
})();
