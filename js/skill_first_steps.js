/* Practical first jobs and local leads use the same activities, journal and study slots as later work. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, { esc } = Q;
const S = () => Q.S;
const action = (label, type, id, arg = '') =>
  `<button type="button" class="btn" data-do="${type}" data-a="${esc(id)}" data-b="${esc(arg)}">${esc(label)}</button>`;
const lead = (text, ...buttons) => `<div class="first-action"><span>${esc(text)}</span>${buttons.join('')}</div>`;
const recipe = (label, id) => D.RECIPES[id] ? action(label, 'skillrecipe', id) : '';
UI.DO.skillrecipe = id => {
  const r = D.RECIPES[id];
  if (!r) return;
  if (UI.view !== D.SK[r.skill].page) UI.returnTo = { page:UI.view, label:D.SK[UI.view]?.name || 'Previous activity' };
  UI.DO.crossrecipe(id);
};


UI.skillFirstAction = (skill, kind, choice) => {
  const id = choice.id;
  switch (skill) {
    case 'fishing':
      return !Q.itemDiscovered('bread_paste') && Q.lvl(skill) < 15
        ? lead('Use bread as food, or turn some of it into bait and see what bites.', recipe('Make bread paste', 'cook_bread_paste')) : '';
    case 'woodcutting':
      if (Q.lvl(skill) >= 30) return lead('Coppicing gives you poles for Fishing pots and Hunting traps. Pick it before you cut.');
      if (choice.yieldId === 'flax') return lead('Flax makes string for field kit, or canvas for the Mossbarrow market.',
        recipe('Spin flax string', 'craft_flax_string'), Q.townUnlocked('mossbarrow') && !S().projects.market ? action('View market project', 'openproject', 'market') : '');
      if (choice.yieldId === 'log_normal' && Q.lvl(skill) < 15) return lead('Save logs for the well, or use them to make traps and other field supplies.',
        !S().projects.well ? action('View well project', 'openproject', 'well') : '', recipe('Make wooden traps', 'craft_trap'));
      return '';
    case 'cooking':
      /* travel meals open after herb seasoning has been used (js/depth_stages.js); their own guide says so first */
      return Q.depthSysUsed && !Q.depthSysUsed('travel_meals') ? '' : lead('Pack a travel meal. Eating one helps you for 20 minutes.',
        recipe('View travel meal', 'cook_trail_lunch'));
    case 'thieving':
      return Q.lvl(skill) < 20 ? lead('If you keep picking on one person they get wary. Try somebody else for a while. Each card shows your chance.') : '';
    case 'melee':
      return kind === 'drill' && Q.lvl(skill) < 15 ? lead('Creatures you’ve met have their weak spots in the field guide. Try a weapon that suits.', action('Read field guide', 'go', 'bestiary')) : '';
    case 'ranged':
      return kind === 'drill' && Q.lvl(skill) < 15 ? lead('Use the range to learn a shot without spending arrows. Equip your quiver when you head into a fight.', action('Open equipment', 'go', 'character')) : '';
    case 'farming':
      return Q.have('crop_potato') > 0 && Q.lvl(skill) < 15
        ? lead('Cook potatoes for the road, or save the crop for the village gardens.',
          recipe('Bake potatoes', 'cook_baked_potato'), !S().projects.garden ? action('View village gardens', 'openproject', 'garden') : '') : '';
    case 'mining':
      if (id !== 'copper') return '';
      return lead('Smelt copper into bronze for gear, or turn it into runes in Magic.',
        recipe('Smelt a bronze bar', Object.values(D.RECIPES).find(r => r.ev === 'smelt' && r.out.bar_bronze)?.id), recipe('Make Arcane runes', 'craft_runes'));
    case 'smithing':
      if (D.RECIPES[id]?.out.bar_steel) return lead('Shared heat makes 3 steel bars from 3 iron ore and 4 coal, saving 2 coal a batch. Each fine input adds 3 points to your masterwork chance and each prize one adds 8, up to 20.',
        id === 'smelt_shared_heat' ? '' : recipe('View shared-heat steel', 'smelt_shared_heat'));
      return D.RECIPES[id]?.out.bar_bronze ? lead('Put your first bronze into a handsaw for Carpentry or choose a piece of armour.',
        recipe('Make a bronze handsaw', 'smith_handsaw'), recipe('Make a bronze helm', 'smith_bronze_helm')) : '';
    case 'crafting': {
      const item = Object.keys(D.RECIPES[id]?.out || {})[0];
      const preview = Q.jewellerySetPreview(item);
      if (preview) return lead(preview);
      return id === 'craft_flax_string' ? lead('Use this string for fieldwork traps, or save it for your first boat.',
        recipe('Make wooden traps', 'craft_trap'), action('Open the ship screen', 'shipyardopen', 'boat_skiff')) : '';
    }
    case 'carpentry':
      if (id === 'build_shallow_refit') return lead('Build this once for your skiff and its voyages take 15% less base time.');

      return D.RECIPES[id]?.out.plank_normal ? lead('Twelve planks and four string build the skiff on the ship screen at Saltmere.', action('Open the ship screen', 'shipyardopen', 'boat_skiff')) : '';
    case 'herbalism': {
      const r = D.RECIPES[id], item = r && Object.keys(r.out)[0];
      if (item && Q.brewPreview) {
        const preview = Q.brewPreview(item,r.lvl);
        if (preview) return lead('Herbalism '+r.lvl+'. This batch: '+preview,
          item==='reed_bait' ? action('Open Fishing','go','fishing') : '');
      }
      return id === 'blend_reed_bait' ? lead('Drink Reed bait from your pack before fishing. Your chance of an extra catch is 8% higher for 20 minutes.', action('Open Fishing', 'go', 'fishing')) : '';
    }
    case 'enchanting':
      return D.RECIPES[id]?.out.rune ? lead('Keep these runes for your spells or use them on gear at the equipment bench.',
        action('Open equipment bench', 'crossview', 'enchanting', 'equipment'), action('Open Spellbook', 'go', 'magic')) : '';
    case 'hunting':
      if (kind !== 'hunt' || Q.lvl(skill) >= 15) return '';
      return Q.huntFavourite(id)
        ? lead('Use what you learned on your next hunt. A wooden trap will let you try fieldwork or catch something alive.',
          recipe('Make a wooden trap', 'craft_trap'))
        : lead('The animal’s card says whether it likes your lure. Save wooden traps for fieldwork and live capture.');
    case 'exploration': {
      const town = D.RECIPES[id]?.town;
      if (!town) return '';
      if (!Q.surveyKnown(town)) return ''; /* the survey's own line says what it opens (Keep it short, 12 Dec 2026) */
      if (id === 'survey_' + town) {
        const material = D.SURVEYS.find(s => s.town === town).material;
        return lead(`You have the chart now. Follow it to bring back ${D.ITEMS[material].name.toLowerCase()}.`,
          recipe('Follow the chart', 'observe_' + town), town === 'saltmere' ? action('View coastal voyages', 'go', 'sailing') : '');
      }
      return '';
    }
    case 'magic':
      return id === 'craft_runes' ? lead('These 16 runes are enough for 16 casts of Spark. Check what your spell costs before you go back.',
        action('Open Spellbook', 'tab', 'magic', 'Spellbook')) : '';
    case 'sailing':
      return voyagePreparation(id);
    default:
      return '';
  }
};

/* A study teaches one practical result; it runs independently of the current activity. */
const studies = [
  { id:'goblin_counter', br:'combat', name:'Goblin counter sketches', desc:'Learn the Withy Green goblin’s weak spot by fighting one, then compare weapons.',
    cost:{ coins:25, feather:2 } },
  { id:'pond_lunch', br:'craft', name:'Pond provisions', desc:'Learn an early Angler’s lunch recipe. It uses sardine and bread and helps you bring back extra fish.',
    cost:{ coins:25, feather:2 } }
].map(t => ({ ...t, tier:1, req:[], fx:{}, mins:2 }));
D.TECHS.unshift(...studies);
for (const t of studies) D.TECH[t.id] = t;
const techReason = Q.techReason;
Q.techReason = t => techReason(t) || (t.id === 'goblin_counter' && !(S().beast.kills.goblin > 0) ? 'Beat a Withy Green goblin' : '');

Q.depthAddRecipe({
  id:'cook_pond_lunch', skill:'cooking', tab:'Travel meals', lvl:8, name:'Pond provisions',
  in:{ sardine:1, bread:1 }, out:{ trail_lunch:1 }, t:4200, xp:16, ev:'cook', cross:true, study:'pond_lunch',
  note:D.ITEMS.trail_lunch.desc
});
const knows = Q.knows;
Q.knows = (m, key) => knows(m, key) || key === 'weak' && m.id === 'goblin' && Q.techDone('goblin_counter');

UI.DO.skillgoblin = () => UI.openGuide('goblin');

/* A local side story closes part of the gap between the smokehouse and Barnacle. */
const patrol = {
  id:'salt_smokers_watch', town:'saltmere', adv:8, req:'crab_cull',
  name:'Supper for the watch', giver:'Harbourmaster Ilsa',
  blurb:'Marla’s got the smokehouse going again, and the night watch could do with something hot. Would you cook six shrimp for them? She’ll pack you two hot suppers to say thank you. Eat one of those before you go anywhere near Captain Barnacle.',
  spoken:true,
  thanks:'Here you are, two suppers, and they’re still hot. Sit down to eat them. The watch say thank you. At least I think that’s what they said, they all had their mouths full.',
  obj:[{ev:'cook',key:'shrimp',n:6,label:'Cook 6 shrimp for the watch'}],
  reward:{ coins:70, items:{watchman_supper:2} }
};
D.QUESTS.push(patrol); D.QM[patrol.id] = patrol;
const questUnlocked = Q.questUnlocked, questBlockers = Q.questBlockers;
Q.questUnlocked = q => questUnlocked(q) && (q.id !== patrol.id || !!S().projects.salt_smokehouse);
Q.questBlockers = q => questBlockers(q).concat(q.id === patrol.id && !S().projects.salt_smokehouse ? ['Relight Saltmere’s smokehouse'] : []);
const regionNext = Q.regionNext;
Q.regionNext = () => {
  if (S().town === patrol.town && Q.regionBoss()?.id === D.TOWN.saltmere.boss) {
    const status = Q.questState(patrol);
    const fromReward = (S().gameTime || 0) - (S().lastBeatAt ?? 0);
    if (status === 'ready') return { title:'Collect your watch suppers', detail:'Eat one before you face Barnacle and you take 5% less damage for 20 minutes.', action:'qclaim', a:patrol.id };
    if (status === 'new' && fromReward >= 25 * 60000) return { title:'Accept “Supper for the watch”', detail:'Marla’s supper takes the edge off Barnacle’s blows.', action:'qstart', a:patrol.id };
    if (status === 'active') {
      const remain = patrol.obj[0].n - Q.objProg(patrol, S().q[patrol.id], 0);
      const raw = Q.have('raw_shrimp'), cook = Q.recipeDiscovered(D.RECIPES.cook_shrimp) && raw >= remain;
      return {title:cook ? 'Cook for the night watch' : 'Catch shrimp for the night watch',
        detail:`${remain} more to cook. Marla will give you two suppers to take with you.`,
        action:'journeytask', a:cook ? 'recipe' : 'fish', b:cook ? 'cook_shrimp' : 'shrimp'};
    }
  }
  return regionNext();
};

/* A fit is chosen at the dock and retained by the existing save, including for offline voyages. */
const voyageFits = {
  standard: {name:'Shallow rig', time:1},
  cargo: {name:'Cargo hold', time:1.25, loot:[['ore_quartz',[1,2],.8],['log_birch',[1,2],.7],['cloth',[2,3],1]]}
};
Q.voyageFit = id => id === 'reed_inlet' && S()?.choices?.reedInletFit === 'cargo' ? voyageFits.cargo : voyageFits.standard;
Q.voyageLoot = id => Q.voyageFit(id).loot || D.VOYAGE[id].loot;
const sailDur = Q.KIND_EXT.sail.dur;
Q.KIND_EXT.sail.dur = id => Math.round(sailDur(id) * Q.voyageFit(id).time);
function voyagePreparation(id) {
  if (id === 'gull_rock') return lead('Bring the cargo back to the workshop. A shallow-water refit shortens future skiff voyages.',
    recipe('View the fleet refit', 'build_shallow_refit'));
  if (id !== 'reed_inlet') return '';
  const selected = Q.voyageFit(id), baseTime = Q.durFor('sail',id) / selected.time;
  const text = `Shallow rig: quartz and birch, ${Math.round(baseTime / 1000)}s. Cargo hold: 2–3 cloth per trip, ${Math.round(baseTime * 1.25 / 1000)}s.`;
  const buttons = Object.entries(voyageFits).map(([key, fit]) =>
    `<button type="button" class="btn ${fit === selected ? 'on' : ''}" aria-pressed="${fit === selected}" data-do="voyagefit" data-a="${key}" ${Q.act?.kind === 'sail' && Q.act.id === id ? 'disabled' : ''}>${fit.name}</button>`);
  return lead(text, ...buttons);
}
UI.DO.voyagefit = fit => {
  if (!Object.hasOwn(voyageFits, fit) || !Q.skillUnlocked('sailing') || Q.KIND_EXT.sail.check('reed_inlet') || Q.act?.kind === 'sail' && Q.act.id === 'reed_inlet') return;
  const choices = S().choices ||= {}, before = choices.reedInletFit;
  choices.reedInletFit = fit;
  if (!Q.save()) choices.reedInletFit = before;
  UI.render(false);
};
})();
