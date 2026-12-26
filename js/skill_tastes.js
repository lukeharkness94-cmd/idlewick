/* A taste of each new skill on the way to Grubnash (owner, 22 Dec 2026, second polish sweep: "Taste of new skills").
   Between Combat levels, where Home used to say "Train for Grubnash" again, it steps through one short first task in the
   next skill that can open: the farm from Combat 4, the gauntlet from 5 (after the forge detour, js/journey.js), sewing
   from 6 and the hunting ground from 7. Nothing is locked behind them and Grubnash's level stays; a skill the hero has
   already tried is passed over. In Mossbarrow, on the way to Old Tusk, there are four more (owner, 26 Dec 2026: first goes
   at Magic, Thieving, Crafting and Smithing, "short, skippable"): runes from Combat 9, pockets from 10, string from 11
   and the handsaw that opens Carpentry from 13, about three minutes in all. How far each has got is read from the save; Skip this puts one away for good, kept in
   S.tasteSkip. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S;
const step = (title, detail, action, a, b, label) => ({ title, detail, action, a, b, label, taste: true });
const task = (title, detail, kind, id) => step(title, detail, 'journeytask', kind, id);
const known = sk => Q.skillUnlocked(sk) && Q.lvl(sk) >= 3; /* already at home in it */
const buy = (title, detail, item, n) => S().coins >= Q.buyPrice(item) * n ? step(title, detail, 'journeysupply', item, String(n)) : null;
const FIRST = { lap: 'speed:1', laps: 10, hunts: 3, coif: 'craft_leather_coif', coifs: 3, seeds: 10, runes: 3, pockets: 10, twists: 10 };
const busy = id => !!Q.act && Q.act.kind === 'recipe' && Q.act.id === id;
const made = (kind, id) => Q.mastCount ? Q.mastCount(kind, id) : 0;
D.TASTES = [
  { sk: 'farming', from: 4, next() {
    const plots = (S().farm || {}).plots || [], grown = p => Q.plotRipe(p);
    if ((S().stats.harvest || 0) > 0 || Q.lvl('farming') >= 5) return null;
    if (Q.skillUnlocked('farming')) {
      if (plots.some(grown)) return step('Harvest your potatoes', 'They are ready to dig up, and good to eat once cooked.', 'tasteharvest', undefined, undefined, 'Harvest potatoes');
      if (plots.some(p => p.crop)) return null; /* growing: back to training until they are ready */
      if (Q.have('seed_potato') > 0) return step('Plant your first potatoes', 'They grow by themselves while you do other things.', 'tasteplant', 'potato', undefined, 'Plant potatoes');
      return buy('Buy potato seeds', 'Your plots are empty, and potatoes grow by themselves.', 'seed_potato', 1);
    }
    const r = Q.actionProgress('farming');
    if (r.some(x => x.kind === 'level' && x.have < x.need)) return null;
    if ((S().stats.chop || 0) < 15) return task('Clear the farm plot', `${S().stats.chop || 0} / 15 logs chopped. Then the farm is yours to plant.`, 'wood', 'normal');
    return buy(`Buy ${FIRST.seeds} potato seeds`, 'Five teach you Farming and the rest go in the ground.', 'seed_potato', FIRST.seeds);
  } },
  { sk: 'athletics', from: 5, next() {
    if (!Q.skillUnlocked('athletics') || known('athletics')) return null;
    const n = Q.mastCount ? Q.mastCount('course', FIRST.lap) : 0;
    return n >= FIRST.laps ? null : task('Try the gauntlet', `Hit the flour sack ten times: ${n} / ${FIRST.laps}. Speed training makes you attack a little faster.`, 'course', FIRST.lap);
  } },
  { sk: 'crafting', from: 6, next() {
    if (known('crafting')) return null;
    const q = D.QM.mq_crafting, st = q && Q.questState(q);
    if (st === 'ready') return step(`Claim “${q.name}”`, `${q.giver} has cowhide for you, and will show you how to stitch it.`, 'qclaim', q.id);
    /* offered even when ten flax have already opened Crafting: Hettie's cowhide is the first thing to sew */
    if (st === 'new' && Q.questUnlocked(q) && Q.lvl('woodcutting') >= (D.NODE['wood:flax'] || {}).lvl) return step(`Accept “${q.name}”`, `${q.giver} will teach you to sew for a little flax and a few logs.`, 'qstart', q.id);
    if (st === 'active') { const flax = q.obj.find(o => o.key === 'flax'), logs = q.obj.find(o => o.key === 'log_normal');
      if (flax && Q.have('flax') < flax.n) return task('Gather flax for Hettie', `${Q.have('flax')} / ${flax.n} flax fibres. It grows wild by the wood.`, 'wood', 'flax');
      if (logs && Q.have('log_normal') < logs.n) return task('Chop logs for Hettie’s frame', `${Q.have('log_normal')} / ${logs.n} logs.`, 'wood', 'normal'); return null; }
    const n = Q.mastCount ? Q.mastCount('recipe', FIRST.coif) : 0, r = D.RECIPES[FIRST.coif];
    return r && n < FIRST.coifs && Q.canMake(r) ? task('Stitch your first coifs', `${n} / ${FIRST.coifs} leather coifs from Hettie’s cowhide. Wear one or sell them.`, 'recipe', FIRST.coif) : null;
  } },
  { sk: 'hunting', from: 7, next() {
    const caught = (D.HUNT_GROUND || []).reduce((n, id) => n + ((S().beast.kills || {})[id] || 0), 0), first = (D.HUNT_GROUND || [])[0];
    if (!first || caught >= FIRST.hunts || known('hunting')) return null;
    if (!Q.skillUnlocked('hunting') && (S().stats.chop || 0) < 20) return task('Chop wood for a hunting blind', `${S().stats.chop || 0} / 20 logs chopped.`, 'wood', 'normal');
    if (Q.have('grain_mash') < (Q.skillUnlocked('hunting') ? 1 : 3)) return Q.have('bread') > 0
      ? task('Cook grain mash', 'One loaf makes ten lures, and three lures teach you Hunting.', 'recipe', 'cook_grain_mash') : buy('Buy a loaf for lures', 'Bread makes grain mash, and animals come to grain mash.', 'bread', 1);
    return Q.skillUnlocked('hunting') ? task('Go hunting', `Catch three animals on the hunting ground: ${caught} / ${FIRST.hunts}. A hunt brings home meat and feathers.`, 'hunt', first) : null;
  } },
  /* ---- on the way to Old Tusk ---- */
  { sk: 'magic', boss: 'oldtusk', from: 9, next() {
    const n = made('recipe', 'craft_runes'), left = FIRST.runes - n; if (left <= 0 || known('magic')) return null;
    const need = busy('craft_runes') ? 2 : left * 2; /* everything first, then all the runes in one go */
    if (Q.have('ore_copper') < need) return Q.skillUnlocked('mining') ? task('Mine copper for runes', `${Q.have('ore_copper')} / ${need} copper. With logs, it makes the runes your spells use up.`, 'mine', 'copper') : null;
    if (Q.have('log_normal') < need) return task('Chop logs for runes', `${Q.have('log_normal')} / ${need} logs. With copper, they make the runes your spells use up.`, 'wood', 'normal');
    return task('Make your first runes', `${n} / ${FIRST.runes} batches of sixteen. With runes in your pack you cast Spark as you fight, whatever weapon you’re holding.`, 'recipe', 'craft_runes');
  } },
  { sk: 'thieving', boss: 'oldtusk', from: 10, next() {
    if (!Q.skillUnlocked('thieving') || known('thieving')) return null; const n = made('thieve', 'villager');
    return n >= FIRST.pockets ? null : task('Pick a few pockets', `${n} / ${FIRST.pockets} pockets. It’s a coin or two each, and a clip round the ear when you’re caught.`, 'thieve', 'villager');
  } },
  { sk: 'crafting', boss: 'oldtusk', from: 11, next() {
    const n = made('recipe', 'craft_flax_string'), left = FIRST.twists - n; if (!Q.skillUnlocked('crafting') || left <= 0 || Q.lvl('crafting') >= 5) return null;
    const need = busy('craft_flax_string') ? 2 : left * 2;
    return Q.have('flax') < need ? task('Gather flax for string', `${Q.have('flax')} / ${need} flax fibres. Saltmere needs string to mend its nets.`, 'wood', 'flax')
      : task('Twist flax into string', `${n} / ${FIRST.twists} twists. Saltmere needs thirty lengths to mend its nets.`, 'recipe', 'craft_flax_string');
  } },
  { sk: 'smithing', boss: 'oldtusk', from: 13, next() {
    const r = D.RECIPES.smith_handsaw; if (!Q.skillUnlocked('smithing') || Q.skillUnlocked('carpentry') || made('recipe', 'smith_handsaw') || Q.have('tool_handsaw') || Q.lvl('smithing') < r.lvl) return null;
    const why = 'A handsaw opens Carpentry, for planks, house fittings and ships.';
    if (Q.have('bar_bronze') >= r.in.bar_bronze) return Q.have('log_normal') < r.in.log_normal ? task('Chop logs for a saw handle', why, 'wood', 'normal') : task('Smith a bronze handsaw', why, 'recipe', 'smith_handsaw');
    if (Q.have('ore_copper') < 1) return task('Mine copper for a handsaw', why, 'mine', 'copper');
    if (Q.have('ore_tin') < 1) return task('Mine tin for a handsaw', why, 'mine', 'tin');
    return task('Smelt bronze for a handsaw', why, 'recipe', 'smelt_bronze');
  } }
];
/* the first taste that is due at this Combat level, or null */
Q.tasteStep = (boss = 'grubnash') => { const cl = Q.combatLvl(), off = S().tasteSkip || {}; for (const t of D.TASTES) if (cl >= t.from && (t.boss || 'grubnash') === boss && !off[t.sk + ':' + boss]) { const n = t.next(); if (n) return Object.assign(n, { sk: t.sk, skip: t.sk + ':' + boss }); } return null; };
/* it stands in only for another round of training before Grubnash or Old Tusk: food, gear, quests and the fight itself come first */
const next0 = Q.journeyNext;
Q.journeyNext = (...a) => { const n = next0(...a), id = a[0] || S().journey || 'boss';
  const m = id === 'boss' && n && !n.checklist && /^Train for (Grubnash|Old Tusk)/.exec(n.title || '');
  return m && Q.tasteStep(m[1] === 'Grubnash' ? 'grubnash' : 'oldtusk') || n; };
UI.DO.tasteskip = key => { const st = S(), old = st.tasteSkip; if (!D.TASTES.some(t => t.sk + ':' + (t.boss || 'grubnash') === key)) return; st.tasteSkip = { ...old, [key]: 1 }; if (!Q.save()) st.tasteSkip = old; UI.render(false); };
/* plants every empty plot, then shows the farm */
UI.DO.tasteplant = id => { Q.closeModal && Q.closeModal(); Q.plantAll(id); Q.go('farming'); };
UI.DO.tasteharvest = () => { Q.closeModal && Q.closeModal(); Q.go('farming'); Q.harvestAll(); };
})();
