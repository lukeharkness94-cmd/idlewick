/* Idlewick: quest tiers and declared reward types (owner, 4 Dec 2026, the quest rewrite, stage 1 of 3).
   Every quest record declares what kind of reward it pays (`rtype`), and the build fails if one does not or if its
   reward does not match what it declares (scripts/check-quest-rewards.cjs, run by scripts/package-game.py).
   The 71 base quests of js/data.js sit in three tiers: 16 Story, 28 Working, 27 Errands (mb_stillroom added 13 Dec 2026
   inside the Herbalism gap; three in Highstairs and four in the Hollow Crown, 21 Dec 2026, polish sweep decision 28); the nine relic-chain quests
   are Story. Errands are quick jobs: their targets are half what they were (written into js/data.js) and each pays a
   little of its town's own material on top of its XP and coins.
   Stage 2 (js/quest_choices.js) gives the Working quests their twist and a choice of two rewards; stage 3 the Story quests, the town closers'
   lasting rewards and the Questmaster. Until then those declare what they really pay today. */
(() => {
const DQ = window.DQ, D = DQ.data;
D.QUEST_RTYPES = {
  gear: 'A skill and its starter gear', material: 'XP, coins and a town material', choice: 'A choice of two rewards', lasting: 'Something you keep',
  plain: 'XP and coins', bounty: 'XP and coins for a named creature', relic: 'A relic and its chapter', guild: 'A guild rank', legend: 'A legend’s trail', keepsake: 'A small thing from the giver'
};
D.QUEST_TIERS = { story: 'Story', working: 'Working', errand: 'Errand' };
const list = s => s.trim().split(/\s+/);
const TIER = {
  story: list(`mq_smithing mq_thieving mq_crafting mq_ranged mq_magic first_steps crownfall
    wb_granary mb_bellhares sm_fleet ip_longnight gf_wraithlight ef_furnace sr_hermit hc_bloom hc_lamps
    am_map am_mill am_box al_lantern al_gallery al_rest af_star af_fall af_home`),
  working: list(`hungry_cook miners_pick goblin_menace boar_hunt crab_cull trollbane bone_collector drakehide_deal cloud_harvest
    chiefs_end king_of_the_wood captains_bane frostmaw_hunt witchs_bane wyrm_slayer storm_breaker
    ip_frostpelt gf_lanterns ef_glass sr_feathers sr_golems sr_thunder hc_foundations hc_threads
    sr_apiary sr_silk hc_rooms hc_ledgers`),
  errand: list(`seeds_of_hope egg_hunt quick_fingers salt_cod forged_in_salt deep_vein frozen_catch dwarven_steel yew_planks swamp_supper
    forge_of_embers shark_feast wb_tattercaps mb_silver sm_wreckers ip_chimes ip_gold ip_raiders gf_rivets gf_reeds ef_hounds ef_anglers sr_astral hc_echoes
    mb_stillroom sr_tea hc_soup`)
};
/* the base quests that pay XP, coins and a town material: every errand, and six plain-spoken early and late ones */
const MATERIAL = new Set([...TIER.errand, ...list('first_steps crownfall hungry_cook miners_pick goblin_menace chiefs_end')]);
const RTYPE = { mq_smithing: 'gear', mq_thieving: 'gear', mq_crafting: 'gear', mq_ranged: 'gear', mq_magic: 'gear',
  am_map: 'relic', am_mill: 'relic', am_box: 'relic', al_lantern: 'relic', al_gallery: 'relic', al_rest: 'relic', af_star: 'relic', af_fall: 'relic', af_home: 'relic',
  bl_silence: 'plain', bl_road: 'plain', bl_ledger: 'plain', bl_orrin: 'plain', bl_tide: 'gear', bl_ring: 'plain',
  wren_field_notes: 'plain', salt_smokers_watch: 'plain', mb_gnarlroot: 'bounty', mb_rookmother: 'bounty' };
/* a little of what the town is known for */
D.QUEST_TOWN_MAT = { willowbrook: ['flax', 4], mossbarrow: ['cowhide', 3], saltmere: ['raw_trout', 4], ironpeak: ['ore_coal', 5], gloomfen: ['bogscale', 2], emberfall: ['ember_core', 1], skyreach: ['drakehide', 2], hollow: ['wyrm_scale', 1] };
/* Mucklefen's and Smeltham's jobs paid for 14% and 19% of the road to the next gate, where the last two towns' pay for about
   40% (docs/evidence-2026-12.md); their XP is doubled (24 Dec 2026, step 8 of docs/programme-2026-12-22.md) */
const THIN = { gloomfen: 2, emberfall: 2 };
const tierOf = {}; for (const [t, ids] of Object.entries(TIER)) for (const id of ids) tierOf[id] = t;
for (const q of D.QUESTS) {
  if (tierOf[q.id]) q.tier = tierOf[q.id];
  const r = q.reward || (q.reward = {});
  /* rewards on the fighting skills' present names: Attack and Strength became Melee (their XP already went there) */
  if (r.xp) for (const old of ['attack', 'strength']) if (r.xp[old]) { r.xp.melee = (r.xp.melee || 0) + r.xp[old]; delete r.xp[old]; }
  if (THIN[q.town] && q.tier && r.xp && !/^(am_|al_|af_)/.test(q.id)) for (const k of Object.keys(r.xp)) r.xp[k] *= THIN[q.town];
  if (MATERIAL.has(q.id)) { const m = D.QUEST_TOWN_MAT[q.town]; if (m && D.ITEMS[m[0]]) { r.items = Object.assign({}, r.items); r.items[m[0]] = (r.items[m[0]] || 0) + m[1]; q.rtype = 'material'; } }
  if (!q.rtype && RTYPE[q.id]) q.rtype = RTYPE[q.id];
  /* base quests not yet re-priced say what they pay today */
  if (!q.rtype && q.tier) q.rtype = 'plain';
}
/* what is wrong with the quest records, for the build check and the tests: [] when every quest declares a reward type
   and pays what it declares */
const gearLike = id => { const it = D.ITEMS[id]; return !!it && (!!it.slot || it.type === 'tool' || it.type === 'gear' || /^tool_/.test(id)); };
DQ.questRewardProblems = () => { const bad = [];
  for (const q of D.QUESTS) { const r = q.reward || {}, items = Object.keys(r.items || {});
    if (!q.rtype) { bad.push(`${q.id}: no reward type declared`); continue; }
    if (!D.QUEST_RTYPES[q.rtype]) { bad.push(`${q.id}: unknown reward type "${q.rtype}"`); continue; }
    for (const id of items) if (!D.ITEMS[id]) bad.push(`${q.id}: pays ${id}, which is not an item`);
    for (const sk of Object.keys(r.xp || {})) if (!D.SK[sk] || (D.SKILL_ALIAS && D.SKILL_ALIAS[sk])) bad.push(`${q.id}: pays XP to ${sk}, which is not a skill now`);
    if (q.rtype === 'gear' && !items.some(gearLike) && !q.teaches && !q.unlocks) bad.push(`${q.id}: declares gear but pays none`);
    if (q.rtype === 'material') { const m = D.QUEST_TOWN_MAT[q.town]; if (!m || !(r.items || {})[m[0]]) bad.push(`${q.id}: declares a town material but pays none`); }
    if (q.rtype === 'choice' && !((c => Array.isArray(c) && c.length === 2 && c.every(o => o.label && Object.keys(o.items || {}).every(k => D.ITEMS[k])))(DQ.questChoice ? DQ.questChoice(q) : r.choice))) bad.push(`${q.id}: declares a choice but offers no two rewards`);
    if (q.rtype === 'lasting' && !(q.lasting && q.lasting.name && q.lasting.kind)) bad.push(`${q.id}: declares something lasting but grants none`);
    if (q.rtype === 'guild' && !r.guild) bad.push(`${q.id}: declares a guild rank but grants none`);
    if (q.rtype === 'relic' && !/^(am_|al_|af_)/.test(q.id)) bad.push(`${q.id}: declares a relic chain it is not part of`);
    if ((q.rtype === 'plain' || q.rtype === 'bounty') && items.some(gearLike)) bad.push(`${q.id}: declares XP and coins but also pays gear`);
  }
  const base = D.QUESTS.filter(q => q.tier && !q.wick && !/^(am_|al_|af_)/.test(q.id)), n = t => base.filter(q => q.tier === t).length;
  if (n('story') !== 16 || n('working') !== 28 || n('errand') !== 27) bad.push(`tiers are ${n('story')} Story, ${n('working')} Working, ${n('errand')} Errands, not 16, 28 and 27`);
  if (D.QUEST_LASTING) { const kinds = Object.keys(D.QUEST_LASTING).filter(id => id !== 'wick_rest').map(id => D.QUEST_LASTING[id].kind).sort().join(' '); if (kinds !== 'fitting item project recipe recipe title title trick') bad.push(`the town closers keep “${kinds}”, not two titles, two recipes, a project, an item, a trick and a fitting`); }
  return bad; };
})();
