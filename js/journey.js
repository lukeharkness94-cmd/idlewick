/* Player-chosen destinations and two permanent Willowbrook improvements. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui;
const { esc, fmt, ico } = DQ;
const S = () => DQ.S;
/* First Steps says what the chosen route did: Mabel's kitchen route feeds the crew and starts the inn, Wren's timber
   route restocks the timber and starts the well */
DQ.questImpact = id => id === 'first_steps'
  ? ({ kitchen: 'Fed the repair crew and got the inn started.', timber: 'Restocked Willowbrook’s timber for the well.' }[DQ.openingRouteId ? DQ.openingRouteId() : ''] || 'Helped Willowbrook start on the well.')
  : ({ hungry_cook: 'Brought Mabel’s kitchen back to life.' }[id] || '');
D.PROJECTS = {
  well: { town: 'willowbrook', name: 'Restore the village well', cost: { log_normal: 20, coins: 25 }, reward: 'You heal 10% faster outside fights.', story: 'Fresh water flows through Willowbrook again.' },
  inn: { town: 'willowbrook', name: 'Reopen the village inn', cost: { log_normal: 10, shrimp: 12, coins: 50 }, reward: 'Food restores 5% more health.', story: 'The inn sign is back up. Mabel has a kitchen full of guests.' },
  forge: { town: 'willowbrook', name: 'Rekindle the village forge', cost: { bar_bronze: 10, log_oak: 15, coins: 300 }, reward: 'Smithing is 5% faster.', story: 'Smoke curls from the forge chimney and the anvil rings across the green.', fx: { speed_smithing: .05 } },
  garden: { town: 'willowbrook', name: 'Plant the village gardens', cost: { crop_potato: 15, crop_onion: 10, coins: 200 }, reward: 'Crops grow 5% faster.', story: 'Neat rows of vegetables and a riot of flowers fill the old common.', fx: { grow: .05 } },
  library: { town: 'willowbrook', name: 'Reopen the reading room', cost: { log_oak: 25, feather: 20, coins: 800 }, reward: 'XP +2% in every skill.', story: 'Lamps burn late in the reading room, and the shelves are full again.', fx: { xpAll: .02 } },
  watchtower: { town: 'willowbrook', name: 'Raise the watchtower', cost: { log_oak: 40, bar_iron: 8, coins: 1500 }, reward: 'Creatures deal 2% less damage.', story: 'A sturdy watchtower stands over the road, a lantern burning at the top.', fx: { dr: .02 } }
};
/* A villager's reaction when a project is finished. Short, warm and in their own voice. */
D.PROJECT_VOICES = {
  well: ['Elder Wren', 'Cold, clear water. And a bucket! An actual bucket!'],
  inn: ['Mabel the Cook', 'Sit, eat. The first bowl is always on the house for whoever fixed my sign.'],
  forge: ['Old Brannoc', 'Hear that? The anvil sings again. Bring me ore whenever you like.'],
  garden: ['Granny Bramble', 'Onions in rows, potatoes in hills. The bees will find us by morning.'],
  library: ['Archivist Pell', 'Every shelf dusted. Every book a little less lonely.'],
  watchtower: ['Captain Hale', 'From up here you can see the goblins coming. Mostly they turn round.'],
  market: ['A Mossbarrow trader', 'A roof over the stalls! Prices are friendlier when nobody is wet.'],
  jetty: ['A Saltmere dockhand', 'Boats tie up properly now. The gulls are furious.'],
  hearth: ['An Ironpeak miner', 'Warm hands, steady picks. We owe you a pint and a pickaxe.'],
  lanterns: ['A Gloomfen guide', 'Follow the lights and you will not follow the wisps.'],
  cistern: ['A fireguard of Emberfall', 'Cool water at last. The courtyard steams like a kettle.'],
  bridge: ['A Skyreach monk', 'The pilgrims cross singing. Some of them even in tune.'],
  refuge: ['A weary traveller', 'Four walls and a fire, here of all places. Thank you.']
};
/* Regional projects use that region's own materials and give a distinct benefit. Every regional project also keeps the
   original +2% resting recovery, so players who finished one before this change keep exactly what they had. */
const regionalProjects = [
 ['mossbarrow','market','Repair the market shelter','The market stalls are sheltered and traders can return.',{coins:100,log_normal:12,flax:6},{coin:.03},'Coins you win or find +3%, and you heal 2% faster outside fights.'],
 ['saltmere','jetty','Rebuild the fishing jetty','Fishing boats can unload safely at the repaired jetty.',{coins:200,log_normal:16,raw_sardine:12},{speed_fishing:.05},'Fishing is 5% faster, and you heal 2% faster outside fights.'],
 ['ironpeak','hearth','Relight the communal hearth','The hold has a warm refuge for returning miners.',{coins:1200,log_willow:30,ore_coal:25},{speed_mining:.05},'Mining is 5% faster, and you heal 2% faster outside fights.'],
 ['gloomfen','lanterns','Restore the marsh lanterns','Lanterns mark a safe path through the marsh.',{coins:2500,log_maple:30,bar_iron:15},{dr:.03},'Creatures deal 3% less damage, and you heal 2% faster outside fights.'],
 ['emberfall','cistern','Repair the cooling cistern','Fresh water reaches the citadel courtyards again.',{coins:5000,log_yew:30,bar_steel:15},{heal:.05},'Food restores 5% more health, and you heal 2% faster outside fights.'],
 ['skyreach','bridge','Repair the monastery bridge','Pilgrims can cross between the monastery peaks.',{coins:9000,log_magic:25,bar_mithril:12},{gather:.03},'Gathering is 3% faster, and you heal 2% faster outside fights.'],
 ['hollow','refuge','Rebuild the travellers’ refuge','A warm refuge stands among the ruins of the old court.',{coins:15000,log_elder:25,bar_adamant:12},{xpAll:.03},'XP +3% in every skill, and you heal 2% faster outside fights.']
];
for(const [town,id,name,story,cost,fx,reward] of regionalProjects)D.PROJECTS[id]={town,name,story,cost,reward,fx:Object.assign({regen:.02},fx)};
/* Every region restores six places, like Willowbrook (Nov 2026). The five below each town's first project use that
   region's own materials and grow in cost; their bonuses are small and mostly skill-specific so that finishing all of
   them across the map adds up to a pleasant edge rather than a new balance curve. art = the restoration piece drawn. */
const moreProjects = {
 mossbarrow: [
  ['moss_windmill','windmill','Mend the windmill sails','The sails turn again and the miller grinds the whole valley’s grain.',{coins:250,log_hazel:30,wool:8},{grow:.03},'Crops grow 3% faster.',['Miller Tansy','Listen to her creak! That is the sound of bread, that is.']],
  ['moss_granary','granary','Rebuild the granary','Dry grain stores mean seed for every season.',{coins:400,log_birch:40,crop_wheat:20},{xp_farming:.05},'Farming XP +5%.',['Farmer Hobb','No more rats in the seed corn. Plant whatever you like.']],
  ['moss_pond','pond','Clear the mill pond','The weed is gone and carp rise in the clear pond.',{coins:600,ore_flint:30,raw_carp:20},{speed_fishing:.03},'Fishing is 3% faster.',['A Mossbarrow child','I saw a fish as big as my arm! Well, nearly.']],
  ['moss_tannery','tannery','Reopen the tannery','Hides hang in rows and the leatherworkers are busy again.',{coins:900,cowhide:20,log_oak:30},{xp_crafting:.05},'Crafting XP +5%.',['Tanner Rook','Smells awful, works beautifully. Bring me hides.']],
  ['moss_hall','hall','Raise the harvest hall','A long hall for harvest suppers, with a kitchen at one end.',{coins:1200,crop_cabbage:25,bar_bronze:20,milk:15},{heal:.03},'Food restores 3% more health.',['A Mossbarrow trader','The whole village ate together last night. First time in years.']]],
 saltmere: [
  ['salt_smokehouse','smokehouse','Relight the smokehouse','Fish hang in the sweet smoke and keep for the winter.',{coins:800,log_palm:40,raw_herring:25},{xp_cooking:.05},'Cooking XP +5%.',['Smoker Marla','Herring, mackerel, anything that swims. It all tastes of oak now.']],
  ['salt_nets','nets','Mend the drying nets','The nets are whole and the boats come home heavy.',{coins:1100,string:30,log_oak:30},{xp_fishing:.05},'Fishing XP +5%.',['A Saltmere dockhand','No holes! The fish are outraged.']],
  ['salt_lighthouse','beacon','Light the harbour beacon','A brazier burns at the harbour mouth and the reefs are safe at night.',{coins:1500,ore_quartz:40,bar_iron:15},{dr:.01},'Creatures deal 1% less damage.',['Keeper Ansel','The reefs haven’t moved, but at least the crews can see them now.']],
  ['salt_saltpans','saltpans','Rake the salt pans','White salt dries in neat squares along the shore.',{coins:2000,ore_quartz:30,raw_mackerel:25},{coin:.02},'Coins you win or find +2%.',['Salter Gwen','Salt pays for everything here. Now it pays again.']],
  ['salt_boathouse','boathouse','Rebuild the boathouse','Hulls are tarred and new boats take shape on the slip.',{coins:2600,log_willow:40,bar_iron:20},{speed_woodcutting:.03},'Woodcutting is 3% faster.',['Shipwright Odo','Boats on the slip again. Bring me sound timber and I’ll stop using driftwood.']]],
 ironpeak: [
  ['iron_smelter','smelter','Fire the great smelter','The great furnace roars and ingots cool in long rows.',{coins:1800,ore_coal:40,ore_iron:40},{speed_smithing:.03},'Smithing is 3% faster.',['Smelter Dagny','Hear her draw? Bring your ore. She’s been hungry for years.']],
  ['iron_lift','lift','Repair the mine lift','The cage rattles up and down the shaft again.',{coins:2500,bar_iron:25,log_pine:30},{xp_mining:.05},'Mining XP +5%.',['A pit boy','No more ladders! My legs thank you.']],
  ['iron_furstore','furstore','Stock the fur store','Warm furs for every miner going up the cold slopes.',{coins:3200,frost_pelt:15,log_cedar:30},{regen:.05},'You heal 5% faster outside fights.',['Old Gunnhild','Wrap up. The mountain does not care how brave you are.']],
  ['iron_assay','assay','Reopen the assay office','The assayer weighs every find and pays a fair price.',{coins:4000,ore_silver:25,bar_steel:12},{speed_crafting:.03},'Crafting is 3% faster.',['Assayer Brannoc','Bring me your finds. I’ll tell you what they are before you sell them to a fool.']],
  ['iron_gate','gate','Rehang the hold gate','The iron gate swings shut and the wolves stay outside.',{coins:5000,bar_steel:25,ore_jet:20},{dr:.01},'Creatures deal 1% less damage.',['A hold guard','Two tonnes of iron on new hinges. Let them knock.']]],
 gloomfen: [
  ['fen_boardwalk','boardwalk','Lay the boardwalk','Planks run over the bog, dry underfoot all the way.',{coins:3500,log_mangrove:30,log_maple:30},{gather:.02},'Gathering is 2% faster.',['A Gloomfen guide','Nobody has lost a boot since. Well, one boot.']],
  ['fen_herbary','herbary','Reopen the herbary','Bundles of marsh herbs dry beneath the rafters.',{coins:4500,crop_goldleaf:20,log_maple:25},{xp_herbalism:.05},'Herbalism XP +5%.',['Herbwife Mora','Bogmint for fevers, goldleaf for everything else.']],
  ['fen_stilthouse','stilthouse','Raise the stilt houses','Homes stand above the water again, lamps in every window.',{coins:5500,log_mangrove:40,bogscale:10},{heal:.03},'Food restores 3% more health.',['A fen mother','Dry floors! The children can finally sit down.']],
  ['fen_eelweir','eelweir','Mend the eel weir','The woven weir guides the catch into waiting baskets.',{coins:6500,raw_catfish:30,log_maple:30},{speed_fishing:.03},'Fishing is 3% faster.',['Eel-catcher Pip','The fen gives, if you ask it nicely and mend your weir.']],
  ['fen_shrine','shrine','Rekindle the marsh shrine','A small flame burns at the shrine and the mist keeps its distance.',{coins:8000,ore_bogiron:20,bar_steel:20},{xp_magic:.05},'Magic XP +5%.',['Sister Wyn','The wisps used to come right up to the door. Not now.']]],
 emberfall: [
  ['ember_kiln','kiln','Restore the glass kiln','Molten obsidian is drawn into shining shapes.',{coins:7000,ore_obsidian:20,log_cinderbark:30},{speed_crafting:.03},'Crafting is 3% faster.',['Glassblower Ines','Blow gently, cool slowly, and never sneeze.']],
  ['ember_armoury','armoury','Restock the armoury','Racks of blades and shields stand ready on the walls.',{coins:9000,bar_mithril:15,log_yew:30},{xp_smithing:.05},'Smithing XP +5%.',['Armourer Vass','Blades sharp, straps sound. The next patrol goes out properly dressed for once.']],
  ['ember_baths','baths','Reopen the hot baths','Steaming pools fed by the mountain soothe tired fighters.',{coins:11000,ore_obsidian:25,bar_mithril:10},{regen:.05},'You heal 5% faster outside fights.',['A fireguard of Emberfall','Ten minutes in there and you forget you were ever stabbed.']],
  ['ember_ward','ward','Raise the flame wards','Carved wards line the walls and turn the heat aside.',{coins:13000,ember_core:3,bar_mithril:20},{dr:.01},'Creatures deal 1% less damage.',['Warden Kael','Let the fire come. The wards are hungry.']],
  ['ember_forge','greatforge','Relight the dragon forge','The great forge burns with mountain fire again.',{coins:16000,drakehide:6,log_cinderbark:40},{speed_smithing:.03},'Smithing is 3% faster.',['Old Brannoc’s cousin','Hotter than ours back home. Do not tell him I said so.']]],
 skyreach: [
  ['sky_windchimes','chimes','Hang the wind chimes','Chimes of skyglass ring softly over the terraces.',{coins:12000,ore_skyglass:10,log_windpine:30},{xp_research:.05},'Scholarship XP +5%.',['Brother Aldous','The monks study better with a little music.']],
  ['sky_terraces','terraces','Replant the terraces','Sunbloom grows in steps down the mountainside.',{coins:15000,crop_sunbloom:20,log_magic:20},{grow:.03},'Crops grow 3% faster.',['Gardener Lio','Up here the sun is closer. The flowers know it.']],
  ['sky_scriptorium','scriptorium','Reopen the scriptorium','Copyists bend over their desks and the ink never dries out.',{coins:18000,log_magic:30,feather:60},{xp_enchanting:.05},'Enchanting XP +5%.',['Scribe Oriel','Every word copied twice, in case the wind takes one.']],
  ['sky_eyrie','eyrie','Rebuild the eyrie','Messenger birds roost here and carry word between the peaks.',{coins:22000,log_windpine:40,bar_adamant:10},{xp_exploration:.05},'Exploration XP +5%.',['Falconer Brisa','She’s carrying letters between the peaks again. Mind your fingers: she expects a treat.']],
  ['sky_bell','bigbell','Raise the great bell','A deep bell tolls across the clouds at dawn and dusk.',{coins:26000,bar_mithril:30,ore_skyglass:15},{xpAll:.01},'XP +1% in every skill.',['The Abbot','We had forgotten what the morning sounded like.']]],
 hollow: [
  ['hollow_camp','camp','Pitch the waystation','Tents and a warm fire for travellers among the ruins.',{coins:20000,log_wraithbark:30,cloth:20},{heal:.03},'Food restores 3% more health.',['A weary traveller','A fire! I could weep.']],
  ['hollow_watch','watchfire','Light the watchfires','Beacons burn along the old walls through the long night.',{coins:25000,log_elder:30,bar_adamant:15},{dr:.01},'Creatures deal 1% less damage.',['A Hollow scout','We see them coming now. That is half the battle.']],
  ['hollow_archive','archive','Dig out the old archive','The old court’s records are dried out and read again. Most of them are complaints.',{coins:30000,log_wraithbark:40,ore_nullite:10},{xp_research:.05},'Scholarship XP +5%.',['Archivist Pell','Births, debts, complaints, and a few orders I wish I hadn’t found. At least we know now.']],
  ['hollow_garden','gravegarden','Tend the memorial garden','Pale flowers grow over the old graves, and nobody walks past in fear.',{coins:36000,crop_moonmelon:15,ore_voidstone:10},{regen:.05},'You heal 5% faster outside fights.',['A mourner','My grandmother is here somewhere. Now she has flowers.']],
  ['hollow_throne','throne','Restore the throne hall','Banners hang again in the great hall.',{coins:45000,bar_rune:12,log_elder:40},{coin:.02},'Coins you win or find +2%.',['The last steward','It isn’t a kingdom again. It’s a home. Mind the puddle.']]]
};
for (const [town, list] of Object.entries(moreProjects)) for (const [id, art, name, story, cost, fx, reward, voice] of list) { D.PROJECTS[id] = { town, art, name, story, cost, fx, reward }; D.PROJECT_VOICES[id] = voice; }
/* Carpentry (Nov 2026): from Saltmere on, restoration is built with sawn planks rather than raw logs; Willowbrook and
   Mossbarrow keep logs, since Carpentry may not be learned yet. Logs already handed over are converted on load. */
for (const [id, p] of Object.entries(D.PROJECTS)) { const t = D.TOWN[p.town]; if (!t || t.idx < 2 || p.relic || id === 'jetty') continue;
  for (const k of Object.keys(p.cost)) if (k.startsWith('log_') && D.ITEMS['plank_' + k.slice(4)]) { p.cost['plank_' + k.slice(4)] = p.cost[k]; delete p.cost[k]; } }
DQ.projectsForTown = town => Object.entries(D.PROJECTS).filter(([,p])=>p.town===town);
/* Projects are built in deliveries (Nov 2026): each material can be handed over whenever you have some, the building
   rises in stages as the deliveries add up, and it is complete once everything is in. S().projectGiven[id][item]
   holds what has been delivered; nothing is consumed until it is handed over. */
const given = id => (S().projectGiven && S().projectGiven[id]) || {};
DQ.projectNeed = id => { const p = D.PROJECTS[id], g = given(id), out = {}; if (!p) return out; if (S().projects[id]) return out; for (const [k, n] of Object.entries(p.cost)) { const left = n - (g[k] || 0); if (left > 0) out[k] = left; } return out; };
const alternates = { well: { log_normal: ['log_oak'] }, inn: { shrimp: ['sardine'] }, market: { flax: ['wool'] } };
const bundleLabel = (id, item) => ({
  'well:log_normal': 'Winch timber', 'inn:shrimp': 'Supper for the inn',
  'market:flax': 'Market canvas', 'jetty:raw_sardine': 'The dockhands’ catch',
}[id + ':' + item] || (item === 'coins' ? 'Builders’ wages' : D.ITEMS[item].name + ' delivery'));
/* D.SUBSTITUTE (js/farm_processing_data.js): an oiled plank counts as willow planks wherever a site asks for them */
const bundleOptions = (id, item) => [item, ...(alternates[id]?.[item] || []), ...((D.SUBSTITUTE || {})[item] || [])];
DQ.projectShortfall = id => Object.entries(DQ.projectNeed(id)).map(([item, need]) =>
  [item, Math.max(0, need - bundleOptions(id, item).reduce((n, option) => n + held(option), 0))]
).filter(([, need]) => need > 0);
DQ.projectReady = id => !S().projects[id] && DQ.projectShortfall(id).length === 0;
DQ.bundleNeeds = item => Object.entries(D.PROJECTS).flatMap(([id, project]) => {
  if (project.relic || !DQ.townUnlocked(project.town)) return [];
  return Object.entries(DQ.projectNeed(id)).filter(([material]) => bundleOptions(id, material).includes(item))
    .map(([material, count]) => ({ id, label: bundleLabel(id, material), count }));
});
UI.bundleLabel = item => {
  const needed = DQ.bundleNeeds(item)[0];
  return needed ? `<span class="bundle-indicator" data-tip="text:${esc(needed.label)}">${ico('house')}<span class="bi-t"> ${esc(needed.label)}</span></span>` : '';
};
UI.bundleLinks = item => DQ.bundleNeeds(item).map(({ id, label, count }) =>
  `<button class="btn sm" data-do="openproject" data-a="${id}" data-tip="text:${fmt(count)} still needed for ${esc(D.PROJECTS[id].name)}">${ico('house')}${esc(label)} · ${fmt(count)}</button>`).join('');
DQ.closestRestoration = () => DQ.projectsForTown(S().town).filter(([id, p]) => !S().projects[id] && !p.relic)
  .sort(([x], [y]) => missingValue(x) - missingValue(y))[0]?.[0];
const missingValue = id => DQ.projectShortfall(id).reduce((sum, [item, n]) => sum + n * (D.ITEMS[item]?.val || 1), 0);
DQ.projectProgress = id => { const p = D.PROJECTS[id]; if (!p) return 0; if (S().projects[id]) return 1; const g = given(id), lines = Object.entries(p.cost); return lines.reduce((a, [k, n]) => a + Math.min(1, (g[k] || 0) / n), 0) / lines.length; };
/* 0 ruin · 1 site cleared, foundations · 2 walls rising · 3 nearly there · 4 restored */
DQ.projectStage = id => { if (S().projects[id]) return 4; const f = DQ.projectProgress(id); return f <= 0 ? 0 : f < 1 / 3 ? 1 : f < 2 / 3 ? 2 : 3; };
/* the stages fit every kind of site (a pond, a set of chimes, the salt pans), so no walls or foundations (13 Dec 2026) */
DQ.PROJECT_STAGES = ['Ruined', 'Work started', 'Halfway there', 'Nearly finished', 'Restored'];
/* the place a project restores, from its name: "Dig out the old archive" is the old archive */
DQ.projectPlace = id => { const p = D.PROJECTS[id]; if (!p) return ''; const n = p.name.replace(/^.*? the /, 'the '); return n === p.name ? p.name.toLowerCase() : n; };
const held = k => k === 'coins' ? S().coins : DQ.have(k);
DQ.projectGive = (id, item) => {
  const p = D.PROJECTS[id]; if (!p || S().projects[id] || S().town !== p.town) return 0;
  const need = DQ.projectNeed(id), before = DQ.projectStage(id);
  const items = item ? [[Object.keys(need).find(material => bundleOptions(id, material).includes(item)), [item]]] :
    Object.keys(need).map(material => [material, bundleOptions(id, material)]);
  let total = 0;
  S().projectGiven = S().projectGiven || {}; const g = S().projectGiven[id] = S().projectGiven[id] || {};
  const earned = [];
  for (const [material, options] of items) {
    if (!material) continue;
    for (const k of options) {
      const left = p.cost[material] - (g[material] || 0), n = Math.min(left, Math.floor(held(k)));
      if (n <= 0) continue;
      if (k === 'coins') S().coins -= n; else DQ.take(k, n);
      g[material] = (g[material] || 0) + n;
      total += n;
      if (g[material] === p.cost[material] && !p.relic) earned.push(material);
    }
  }
  for (const material of earned) {
    DQ.give('bread', 1);
    DQ.log(`${bundleLabel(id, material)} complete. The crew give you a loaf of bread.`, 'good');
  }
  if (!total) return 0;
  if (!Object.keys(DQ.projectNeed(id)).length) { completeProject(id); return total; }
  const after = DQ.projectStage(id);
  if (after > before) { const line = `${p.name}: ${DQ.PROJECT_STAGES[after].toLowerCase()}`; DQ.log(line + '.', 'good'); DQ.toast && DQ.toast(line); }
  DQ.emit('project', id); DQ.save(); return total;
};
/* What you could hand over to a site right now, and which of three states it is in (Nov 2026): "needs" (nothing in
   hand it can use), "can" (something you hold goes in), "ready" (you hold all that is left, so it can be finished). */
DQ.projectContribution = id => Object.entries(DQ.projectNeed(id)).flatMap(([item, need]) => {
  if (item === 'coins' && held(item) < need) return [];
  const possible = [];
  for (const option of bundleOptions(id, item)) {
    const n = Math.min(need, Math.floor(held(option)));
    if (n > 0) possible.push([option, n]);
    need -= n;
  }
  return possible;
});
DQ.projectState = id => S().projects[id] ? 'done' : DQ.projectReady(id) ? 'ready' :
  DQ.projectContribution(id).some(([item]) => item !== 'coins') ? 'can' : 'needs';
DQ.PROJECT_STATE = { needs: ['Needs supplies', 'crafting'], can: ['Can contribute', 'hammer'], ready: ['Ready to finish', 'star'], done: ['Restored', 'check'] };
/* Village site markers (owner chose option A for every state, 26 Nov 2026): always-visible signs. Finish (green,
   the site glows), Give (blue, the item you can hand in now) and Needs (faint dashed parchment, the next missing item
   greyed out; a lock if you have never come across it, so undiscovered materials stay hidden). */
const SITE_WORD = { ready: 'Finish', can: 'Give', needs: 'Needs', done: 'Restored' };
const siteMarkArt = (id, ps, ic) => { const itemArt = k => D.ITEMS[k] && DQ.pixelArt && DQ.pixelArt.itemUrl ? `<img class="sm-item" data-item="${k}" data-fk="2" src="${DQ.itemFineUrl ? DQ.itemFineUrl(k, 2) : DQ.pixelArt.itemUrl(k)}" width="32" height="32" alt="" draggable="false">` : '';
  if (ps === 'can') { const k = (DQ.projectContribution(id).find(([i]) => i !== 'coins') || [])[0]; return itemArt(k) || ico(ic); }
  if (ps === 'needs') { const k = Object.keys(DQ.projectNeed(id)).find(i => i !== 'coins'); return k && (!DQ.itemDiscovered || DQ.itemDiscovered(k)) ? itemArt(k) || ico(ic) : ico('lock'); }
  return ico(ic); };
DQ.contributionText = id => DQ.projectContribution(id).map(([k, n]) => k === 'coins' ? `${fmt(n)} coins` : `${fmt(n)} ${D.ITEMS[k].name.toLowerCase()}`).join(', ');
/* The opening arc: what each Willowbrook villager says when you finish their job, and what it changed. Shown on
   the quest-complete card (not the bell), so the first half hour has visible acknowledgement. Words only. */
Object.entries({
  first_steps: 'Good timber, pet, and supper too. The well wants a new winch, or save your coins for armour. Grubnash won’t wait politely either way.',
  goblin_menace: 'Six fewer goblins, and the east road is quiet tonight. Grubnash will have heard. He’s dug in at the hill fort; mind his war cry.',
  hungry_cook: 'Eight perfect shrimp! Supper’s saved. Take some coins, and some advice: never fight a goblin chief on an empty stomach.',
  chiefs_end: 'The hill fort is ours. Hear that? Children on the green again. The road to Mossbarrow is open, and something big is trampling their fields.'
}).forEach(([id, line]) => { if (D.QM[id]) D.QM[id].thanks = line; });
/* A boss victory is felt in its town: a villager speaks on the victory card, townsfolk return to the scenes, and a
   later note on the door remembers it (touches.js). [speaker, on the day, a note some time later] */
D.BOSS_VOICES = {
  grubnash: ['Elder Wren', 'Listen, pet. No goblins shouting across the farms. We can hear ourselves talk again.', 'Sergeant Orrin hung Grubnash’s war-horn over the tavern door. Nobody is allowed to blow it.'],
  oldtusk: ['Granny Bramble', 'The farmers can get back to planting without Old Tusk tearing up the fields. I might try pumpkins this year, dear. It’ll be nice to worry about something ordinary.', 'The farmers left a sack of turnips on your step. Old Tusk ate their last ones.'],
  barnacle: ['Harbourmaster Ilsa', 'Every ship in the bay rang its bell when he went down. Did you hear them?', 'The fishing boats sail out at dawn again. The harbour is louder than it has been in years.'],
  frostmaw: ['Captain Hrod', 'The first supply cart has come through the pass. The drivers have put your name on a banner. I told them to thank you in person as well.', 'I’ve sent you a dwarf-forged mug with your name on it. It is very heavy. That’s how you know it’s good.'],
  morwenna: ['Gravewarden Lysa', 'The dead are sleeping. I might sleep too, for the first time in a month.', 'I planted marsh-lilies over Morwenna’s hut. They are already blooming.'],
  pyrrhax: ['Warden Ignis', 'The banners can fly again. We will need to sew new ones; he burned all the old ones.', 'Emberfall’s new banners arrived. One of them has a very flattering picture of you.'],
  zephyrion: ['Abbot Seren', 'The sky bridges hold. The monks are already arguing about who crosses first.', 'The monks finished the first new sky bridge and named it after you, then argued about the spelling.'],
  hollowking: ['The Last Herald', 'The crown is empty and the bells are going home. So should you. They will want to hear it from you, probably several times.', 'Every bell on the road rang at noon today. Nobody had to ask why.']
};
const destinations = { boss: 'Defeat Grubnash', house: 'Build my first home', well: D.PROJECTS.well.name, inn: D.PROJECTS.inn.name, village: 'Restore Willowbrook' };
const nextVillageProject = () => DQ.projectsForTown('willowbrook').map(([id]) => id).find(id => !S().projects[id]);
DQ.pinProject = id => {
  if (!D.PROJECTS[id]) return false;
  S().pinnedProject = S().pinnedProject === id ? null : id;
  DQ.save(); DQ.emit('projectpin'); return true;
};
const step = (title, detail, action, a, b) => ({ title, detail, action, a, b });
/* with the board on Auto the abilities are chosen as each fight starts (js/combat_board.js), so Home never asks for a
   slot or a swap by hand: the forecast already counts Auto's pick, and a hand choice would turn Auto off. Before this a
   sword hero handed a bow for Old Tusk sat on "Swap Power Strike for Aimed Shot" (defaults run, 14 Dec 2026). */
const autoSets = x => x.key === 'abil' && !!(DQ.boardAuto && DQ.boardAuto());
const task = (title, detail, kind, id) => step(title, detail, 'journeytask', kind, id);
DQ.journeyNext = (id = S().journey || 'boss') => {
  if (id === 'village') { const v = nextVillageProject(); return v ? DQ.journeyNext(v) : step('Willowbrook is restored', 'Every project here is finished. Their bonuses are yours for good.', 'go', 'projects'); }
  if (D.PROJECTS[id]) {
    const project = D.PROJECTS[id];
    if (S().projects[id]) return step('Project complete', project.story + ' ' + project.reward, 'go', 'map');
    if (S().town !== project.town) return step('Return to '+D.TOWN[project.town].name, 'Deliveries are made in person.', 'journeytravel', project.town);
    const shortfall = DQ.projectShortfall(id);
    if (!shortfall.length) return step('Finish the restoration', project.reward + ' Hand over the last materials.', 'projectfinish', id);
    if (id === 'inn' && shortfall.some(([item]) => item === 'shrimp')) {
      if (!DQ.skillUnlocked('cooking')) return (S().stats.catch || 0) < 5 ? task('Learn Cooking', `Catch five fish and chop five logs for a cooking fire. ${DQ.unlockHow('cooking')}.`, 'fish', 'shrimp') : task('Learn Cooking', `Chop logs for a cooking fire. ${DQ.unlockHow('cooking')}.`, 'wood', 'normal');
      if (!DQ.have('raw_shrimp')) return task('Catch shrimp for the inn', 'The inn still needs '+DQ.projectNeed(id).shrimp+' cooked shrimp. Gather raw shrimp first.', 'fish', 'shrimp');
      return task('Cook for the inn', fmt(DQ.have('shrimp')) + ' / '+DQ.projectNeed(id).shrimp+' cooked shrimp ready. Some attempts may burn.', 'recipe', 'cook_shrimp');
    }
    /* the first missing material, routed to where it comes from */
    const need = DQ.projectNeed(id);
    const missing = shortfall.find(([item]) => item !== 'coins');
    if (missing) {
      const [item, gap] = missing, n = need[item], it = D.ITEMS[item], src = DQ.sourceOf ? DQ.sourceOf(item) : null, detail = fmt(n - gap) + ' / ' + fmt(n) + ' ' + it.name.toLowerCase() + ' ready.';
      if (item === 'log_normal') return task('Gather timber', fmt(DQ.have(item)) + ' / ' + n + ' logs ready.', 'wood', 'normal');
      if (src && src.skill && !DQ.skillUnlocked(src.skill)) return step('Unlock ' + D.SK[src.skill].name, it.name + ' comes from ' + D.SK[src.skill].name + '. ' + DQ.unlockHow(src.skill) + '.', 'go', src.page);
      const verb = { fish: 'Catch', wood: 'Chop', mine: 'Mine', thieve: 'Steal', recipe: 'Make', fight: 'Hunt for' }[src && src.kind];
      if (verb) return task(verb + ' ' + it.name.toLowerCase(), detail, src.kind, src.id);
      if (src) return step('Get ' + it.name.toLowerCase(), detail, 'route', item);
      return step(DQ.findVerb(it.id) + ' ' + it.name.toLowerCase(), detail, 'go', 'character');
    }
    if (need.coins && S().coins < need.coins) return step('Raise the project funds', fmt(S().coins) + ' / ' + fmt(need.coins) + ' coins still needed. Sell spare resources or claim quest rewards.', 'go', 'character');
    return step('Finish the restoration', project.reward, 'projectfinish', id);
  }
  if (id === 'house') {
    if (S().house.owned) return step('Your cottage is ready', 'Build rooms and add fittings for lasting bonuses.', 'go', 'house');
    if (DQ.advLvl() < D.HOUSE.adv) return task('Reach Hero ' + D.HOUSE.adv, 'Your cottage opens at Hero ' + D.HOUSE.adv + '. Train skills or complete quests for Hero XP.', 'fish', 'shrimp');
    /* the cottage costs materials as well as coins (build_costs.js, 28 Nov 2026) */
    const hc = DQ.buildCost ? DQ.buildCost('house') : { coins: D.HOUSE.price }, why = DQ.buildReason ? DQ.buildReason(hc) : (S().coins < D.HOUSE.price ? 'x' : '');
    if (S().coins < D.HOUSE.price) return step('Save for your cottage', fmt(S().coins) + ' / ' + fmt(D.HOUSE.price) + ' coins. Sell spare resources and claim quests.', 'go', 'character');
    if (why) return step('Gather materials for your cottage', why, 'go', 'house');
    return step('Buy your cottage', 'You have the level, coins and materials for it.', 'go', 'house');
  }
  const bossQuest = D.QUESTS.find(q => q.obj.some(o => o.ev === 'boss' && o.key === 'grubnash'));
  if (bossQuest && DQ.questState(bossQuest) === 'ready') return step('Claim your reward', `${bossQuest.giver} is waiting to thank you.`, 'qclaim', bossQuest.id);
  if (S().towns.willowbrook.boss) return DQ.regionNext();
  if (S().town !== 'willowbrook') return step('Return to Willowbrook', 'Grubnash is still out past the last fence.', 'journeytravel', 'willowbrook');
  const first = D.QM.first_steps, firstState = DQ.questState(first);
  if (firstState === 'new') return step('Meet Elder Wren', 'Goblins broke the well. Elder Wren needs food and timber.', 'qstart', first.id);
  if (firstState === 'ready') return step('Claim First Steps', 'Collect your XP and coins from Elder Wren. Her broken well is waiting on timber, and Grubnash on you.', 'qclaim', first.id);
  if (firstState === 'active') {
    const p = S().q[first.id], index = first.obj.findIndex((o, i) => DQ.objProg(first, p, i) < o.n);
    if (index >= 0) return index === 0 ? task('Catch five shrimp', 'First Steps: 5 shrimp and 5 logs.', 'fish', 'shrimp') : task('Chop five logs', 'First Steps: 5 logs for the well.', 'wood', 'normal');
  }
  if (bossQuest && DQ.questState(bossQuest) === 'new') return step(`Accept “${bossQuest.name}”`, `${bossQuest.giver} asks you to beat Grubnash. Accept it first so the win counts.`, 'qstart', bossQuest.id);
  if (!DQ.skillUnlocked('cooking')) return (S().stats.catch || 0) < 5 ? task('Learn Cooking', 'Catch five fish and chop five logs to learn it.', 'fish', 'shrimp') : task('Learn Cooking', 'Chop five logs for a cooking fire, then cook your catch.', 'wood', 'normal');
  const food = DQ.foods().reduce((n, id) => n + DQ.have(id) * D.ITEMS[id].heal, 0), req = D.MON.grubnash.boss.req;
  /* never send a beginner to fight with nothing to eat: mudlings swing back, and a knock-out ends the session's training */
  if (DQ.combatLvl() < req && food < DQ.maxHp()) return DQ.have('raw_shrimp') >= 12 || (DQ.act && DQ.act.kind === 'recipe' && DQ.have('raw_shrimp') > 0)
    ? task('Cook food for training', `Cook your ${fmt(DQ.have('raw_shrimp'))} raw shrimp before training.`, 'recipe', 'cook_shrimp')
    : task('Catch shrimp to cook', 'Catch and cook about 12 shrimp before training.', 'fish', 'shrimp');
  /* an idle beginner keeps the starting focus (Strength) forever; point at the skill that is falling behind */
  if (false /* 4 Dec 2026: every fight trains Defence, so there is no focus to switch */ && DQ.combatLvl() < req && DQ.weaponStyle() === 'melee') {
    const sk = ['melee', 'defence'].map(k => [k, DQ.lvl(k)]).sort((a, b) => a[1] - b[1]), [low, lv] = sk[0], top = sk[sk.length - 1][1];
    const want = { melee: 'aggressive', defence: 'defensive' }[low];
    if (top - lv >= 3 && S().style.melee !== want) return step(`Train ${D.SK[low].name} for Grubnash`, `Combat ${DQ.combatLvl()} / ${req}. ${D.SK[low].name} ${lv} trails ${D.SK[sk[sk.length - 1][0]].name} ${top}: ${low === 'defence' ? 'more damage taken' : 'more misses, smaller hits'}. Switches focus and fights mudlings.`, 'journeytrain', want, 'mudling');
  }
  /* the forge detour (owner, 20 Dec 2026, polish sweep step 3): from Combat 5, before more mudlings, Brannoc's pickaxe,
     The Cold Forge, enough smelting for Smithing 3 and a bronze helm the hero made, worn before the first try */
  const forge = DQ.combatLvl() < req && DQ.forgeStep(req);
  if (forge) return forge;
  if (DQ.combatLvl() < req) return task('Train for Grubnash', 'Combat ' + DQ.combatLvl() + ' / ' + req + '. Every mudling you beat raises it.' + (food < DQ.maxHp() ? ' Cook a little food on the way.' : ''), 'fight', 'mudling');
  /* Ready by level: let the battle forecast decide what, if anything, is missing. */
  const f = DQ.bossForecast ? DQ.bossForecast('grubnash') : null;
  if (f && f.winRate >= .75) return task('Challenge Grubnash', `Your odds: about ${Math.round(f.winRate * 100)}% wins with the gear and food you have now.`, 'fight', 'grubnash');
  /* not ready yet: the helm the hero can make comes before anything to buy */
  const forgeLate = DQ.forgeStep(req);
  if (forgeLate) return forgeLate;
  /* the most useful concrete step from the real save: rest, armour you own or can afford, his weakness, food */
  const prep = DQ.prepAdvice ? DQ.prepAdvice('grubnash', f).filter(x => x.key !== 'food' && x.key !== 'level' && x.actionable!==false && !autoSets(x)) : [];
  if (prep.length && (prep[0].preparing || prep[0].afford !== false)) return step(prep[0].title, `${f ? `Your odds: about ${Math.round(f.winRate * 100)}% wins. ` : ''}${prep[0].text}`, prep[0].action || 'go', prep[0].a || 'combat');
  const needFood = f && f.foodPerKill != null ? Math.ceil(f.foodPerKill * 1.5) : DQ.maxHp() * 2;
  if (food < needFood) {
    const msg = `${f ? `Your odds: about ${Math.round(f.winRate * 100)}% wins. ` : ''}Your food heals ${fmt(food)}; about ${fmt(needFood)} would see you through.`;
    if (!DQ.have('raw_shrimp')) return task('Gather food for the fight', msg, 'fish', 'shrimp');
    return task('Cook your provisions', msg, 'recipe', 'cook_shrimp');
  }
  return task('Grow a little stronger', `${f ? `Your odds: about ${Math.round(f.winRate * 100)}% wins. ` : ''}Food is fine. A few more Combat levels or better gear will tip it.`, 'fight', 'mudling');
};
/* The forge detour before Grubnash: nothing new, only the quests and recipes already there, in order. Done for good
   once The Cold Forge is done and something is worn on the head (a dropped helm ends the smithing part early); a hero
   who skips it can still buy a helm (the Before checklist). */
DQ.FORGE_FROM = 5;
DQ.forgeStep = req => {
  if (DQ.combatLvl() < Math.min(DQ.FORGE_FROM, req)) return null;
  const pick = D.QM.miners_pick, forge = D.QM.mq_smithing, helm = 'bronze_helm', r = D.RECIPES.smith_bronze_helm;
  if (!pick || !forge || !r || !D.ITEMS[helm]) return null;
  if (S().equip.head && DQ.questState(forge) === 'done') return null;
  if (!S().equip.head && DQ.have(helm) > 0) return step('Wear your bronze helm', 'Put it on before Grubnash.', 'equip', helm);
  const ps = DQ.questState(pick);
  if (ps === 'new' && !DQ.questUnlocked(pick)) return null;
  if (ps === 'new') return step(`Accept “${pick.name}”`, `${pick.giver}’s spare pickaxe opens Mining, and bronze armour for Grubnash starts there.`, 'qstart', pick.id);
  const objStep = (q, why) => {
    const st = S().q[q.id], i = q.obj.findIndex((o, k) => DQ.objProg(q, st, k) < o.n);
    if (i < 0) return step(`Claim “${q.name}”`, `${q.giver} has your reward.`, 'qclaim', q.id); /* ready on the engine's next quest check */
    const o = q.obj[i], left = o.n - DQ.objProg(q, st, i), more = `${left} more. ${why}`;
    if (o.ev === 'chop' || (o.ev === 'deliver' && o.key === 'log_normal')) return task(o.label, more, 'wood', 'normal');
    if (o.ev === 'mine') return task(o.label, more, 'mine', o.key);
    if (o.ev === 'kill') return step(o.label, more, 'huntquest', o.key);
    return step(`Continue “${q.name}”`, o.label, 'questcontinue', q.id);
  };
  if (ps === 'active') return objStep(pick, `${pick.giver}’s spare pickaxe is yours for it.`);
  if (ps === 'ready') return step('Collect your pickaxe', `${pick.giver} has it ready. Mining opens with it.`, 'qclaim', pick.id);
  const fs = DQ.questState(forge);
  if (fs === 'new' && DQ.questUnlocked(forge)) return step(`Accept “${forge.name}”`, `${forge.giver} will show you the furnace. Bronze bars make a helm for Grubnash.`, 'qstart', forge.id);
  if (fs !== 'done' && !DQ.questUnlocked(forge) && DQ.skillUnlocked('mining')) {
    const need = (DQ.questPreparation ? DQ.questPreparation(forge) : []).find(x => x.sk === 'mining');
    if (need) return task('Mine copper ore', `Mining ${DQ.lvl('mining')} / ${need.lvl} for “${forge.name}”, where you learn to smelt bronze.`, 'mine', 'copper');
  }
  if (fs === 'active') return objStep(forge, 'Then the furnace is yours.');
  if (fs === 'ready') return step(`Claim “${forge.name}”`, `${forge.giver} has five bronze bars for you.`, 'qclaim', forge.id);
  if (S().equip.head || !DQ.skillUnlocked('smithing') || !DQ.skillUnlocked('mining')) return null;
  const bars = DQ.have('bar_bronze'), pairs = Math.min(DQ.have('ore_copper'), DQ.have('ore_tin')), lv = DQ.lvl('smithing');
  /* one ore at a time up to the count wanted (copper, then tin), so the step does not flip with every swing */
  const mineLow = (why, want = 1) => { const k = DQ.have('ore_copper') < Math.max(want, DQ.have('ore_tin') + 1) ? 'copper' : 'tin';
    return task(`Mine ${k} ore`, why, 'mine', k); };
  if (lv < r.lvl) {
    const xpTo = Math.max(0, D.XPF[r.lvl] - (S().xp.smithing || 0)), smelts = Math.ceil(xpTo / (D.RECIPES.smelt_bronze.xp || 6));
    if (pairs >= smelts || (pairs > 0 && DQ.act && DQ.act.kind === 'recipe' && DQ.act.id === 'smelt_bronze'))
      return task('Smelt bronze bars', `Smithing ${lv} / ${r.lvl} for the helm. Every bar counts towards it.`, 'recipe', 'smelt_bronze');
    return mineLow(`${smelts - pairs} more of each to smelt your way to Smithing ${r.lvl} for the helm.`, smelts);
  }
  if (bars >= (r.in.bar_bronze || 2)) return task('Smith a bronze helm', `${D.ITEMS[helm].name}: +${(D.ITEMS[helm].b || {}).def || 1} Defence for Grubnash.`, 'recipe', r.id);
  if (pairs > 0) return task('Smelt bronze bars', `${bars} / ${r.in.bar_bronze || 2} bars for the helm.`, 'recipe', 'smelt_bronze');
  return mineLow('Copper and tin make bronze.');
};
/* After Grubnash the boss destination follows the next region boss: travel, its quest, training, then the most useful
   preparation from the real save (DQ.prepAdvice) until the forecast favours you. */
/* English plurals for creature names: witches, wolves, mice; names that end in s keep it */
/* "6 more bronze bars", "3 grain mash": countable things take their plural, stuff (ore, flax, mash, timber...) does not */
DQ.countName = (n, name) => n > 1 && !/(ore|flax|wool|down|timber|cloth|leather|hide|sand|clay|coal|dust|resin|sap|thatch|straw|glass|stone|silk|tallow|wax|oil|ivory|bone|fur|mash|meat|game|bait|fish|shrimp|stew|bread)$/i.test(name) ? DQ.plural(name) : name;
DQ.plural = n => /(ch|sh|x|ss)$/i.test(n) ? n + 'es' : /wolf$/i.test(n) ? n.slice(0, -1) + 'ves' : /[^aeiou]y$/i.test(n) ? n.slice(0, -1) + 'ies' : /s$/.test(n) ? n : n + 's';
DQ.regionBoss = () => { for (const t of D.TOWNS) { const b = D.MON[t.boss]; if (b && !(S().towns[t.id] && S().towns[t.id].boss)) return b; } return null; };
DQ.regionNext = () => {
  const b = DQ.regionBoss(); if (!b) return DQ.lateStep() || Object.assign(step('Every boss is beaten', 'Put the kettle on. Then fill the field guide, chase a title or restore what is left.', 'go', 'bestiary'), { label: 'Open the field guide' });
  const town = D.TOWN[b.town], short = b.boss.short || b.name, bq = D.QUESTS.find(q => q.obj.some(o => o.ev === 'boss' && o.key === b.id));
  if (S().town !== b.town) return step(`Travel to ${town.name}`, `${short} is the next challenge on the road.`, 'journeytravel', b.town);
  if (bq && DQ.questState(bq) === 'ready') return step('Claim your reward', `${bq.giver} is waiting to thank you.`, 'qclaim', bq.id);
  if (bq && DQ.questState(bq) === 'new') return step(`Accept “${bq.name}”`, `${bq.giver} asks you to beat ${short}. Accept it first so the win counts.`, 'qstart', bq.id);
  const req = b.boss.req;
  if (DQ.combatLvl() < req) { const fs = DQ.foodStep && DQ.foodStep(`Training here hits back harder than mudlings.`); if (fs) return fs; }
  const targets = D.MONLIST.filter(m => m.town === b.town && !m.boss && !m.mini && !m.hl && !m.tower);
  const trainingLevel = b.id === 'oldtusk' ? Math.min(16, DQ.combatLvl()) : DQ.combatLvl() + 2;
  const candidate = targets.filter(m => m.cl <= trainingLevel).sort((a, c) => c.cl - a.cl)[0] || targets[0];
  const train = detail => task(`Train for ${short}`, `${detail}${candidate ? ` Fight ${DQ.plural(candidate.name).toLowerCase()} to raise it.` : ''}`, 'fight', candidate?.id || b.id);
  if (DQ.combatLvl() < req) {
    const detail = `Combat ${DQ.combatLvl()} / ${req}.`;
    if (false /* 4 Dec 2026: no Train Defence focus */ && candidate && DQ.weaponStyle() === 'melee') {
      const routes = DQ.combatProgress().routes;
      const defence = routes.find(route => route.skill === 'defence');
      const melee = routes.find(route => route.skill === 'melee');
      if (defence && melee) {
        const defend = defence.xp / 4 < melee.xp / 2, focus = defend ? 'defensive' : 'aggressive';
        if (S().style.melee !== focus) return step(`Train ${defend ? 'Defence' : 'Melee'} for ${short}`,
          `${detail} Switch to train the skill closest to raising your Combat level.`, 'journeytrain', focus, candidate.id);
      }
    }
    return train(detail);
  }
  const f = DQ.bossForecast ? DQ.bossForecast(b.id) : null;
  if (f && f.winRate >= .75) return task(`Challenge ${short}`, `Your odds: about ${Math.round(f.winRate * 100)}% wins with what you have now.`, 'fight', b.id);
  const tip = DQ.prepAdvice?.(b.id, f).find(x => x.action && !x.info && x.actionable !== false && (x.afford !== false || x.preparing) && x.a !== 'combat' && !autoSets(x));
  if (tip?.key === 'food') {
    /* the food that heals most: what can be cooked now, unless a better fish bites here (it used to cook whatever came
       first and then send everyone for shrimp; the defaults run met Frostmaw with sardines: 17% against 96% with salmon) */
    const recipe = DQ.bestCookNow(), fish = DQ.bestFishHere();
    if (recipe && (!fish || cookHeal(recipe) >= fish.heal)) return task(tip.title, tip.text, 'recipe', recipe.id);
    if (fish) return DQ.have(fish.raw) >= 12 || (DQ.act && DQ.act.kind === 'recipe' && DQ.act.id === fish.r.id && DQ.have(fish.raw) > 0)
      ? task(tip.title, tip.text, 'recipe', fish.r.id) : task(`Catch ${D.ITEMS[fish.raw].name.toLowerCase()} for your provisions`, tip.text, 'fish', fish.node.id);
    return recipe ? task(tip.title, tip.text, 'recipe', recipe.id) : task('Catch shrimp for your provisions', tip.text, 'fish', 'shrimp');
  }
  if (tip) return step(tip.title, `${f ? `Your odds: about ${Math.round(f.winRate * 100)}% wins. ` : ''}${tip.text}`, tip.action, tip.a);
  const food = DQ.foodStep?.(`Bring enough food to train for ${short}.`);
  return food || train('Your current build could use more practice. Check the boss preview for its counter and your max hit.');
};
/* Optional goals beside the one primary action: something short, something over a few sessions, a long pursuit */
DQ.optionalGoals = () => {
  const out = [], town = S().town;
  const q = D.QUESTS.find(x => x.town === town && !x.secret && ['active', 'ready'].includes(DQ.questState(x)) && !x.obj.some(o => o.ev === 'boss')) || D.QUESTS.find(x => x.adventure && DQ.questState(x) === 'active');
  if (q) out.push({ span: 'Short', text: `Finish “${q.name}” for ${q.giver}`, action: 'go', a: 'quests' });
  else if (DQ.loadouts && !DQ.loadouts().length && DQ.advLvl() >= 15) out.push({ span: 'Short', text: 'Save your current gear as a preparation, then try another', action: 'go', a: 'character' });
  const proj = DQ.projectsForTown(town).filter(([id]) => !S().projects[id]).sort((a, c) => (a[1].cost.coins || 0) - (c[1].cost.coins || 0))[0];
  if (proj) {
    const ready = DQ.projectReady(proj[0]);
    out.push({ span: ready ? 'Ready to restore' : 'Village project', text: proj[1].name, tip: proj[1].reward, action: 'openproject', a: proj[0] }); /* the benefit goes in the tooltip (Keep it short) */
  }
  const chase = D.MONLIST.find(m => m.town === town && !m.boss && (S().beast.kills[m.id] || 0) > 0 && m.drops.some(d => D.ITEMS[d[0]] && D.ITEMS[d[0]].unique && !(S().uniqFound || {})[d[0]]));
  if (chase && DQ.uniqueSource) { const id = chase.drops.find(d => D.ITEMS[d[0]] && D.ITEMS[d[0]].unique)[0], src = DQ.uniqueSource(id); out.push({ span: 'Long', text: `${D.ITEMS[id].name} from ${DQ.plural(chase.name)}: ${src.need - Math.min(src.have, src.need)} more defeats at most`, action: 'guide', a: chase.id }); }
  else if (DQ.understanding) { const mons = D.MONLIST.filter(m => m.town === town && !m.hl), u = mons.filter(m => DQ.understanding(m).done).length; if (u < mons.length && mons.some(m => S().beast.kills[m.id])) out.push({ span: 'Long', text: `${D.TOWN[town].name} field guide: ${u} / ${mons.length} creatures understood`, action: 'go', a: 'bestiary' }); }
  return out.slice(0, 3);
};
DQ.finishProject = id => {
  const project = D.PROJECTS[id];
  if (!project || S().projects[id] || S().town !== project.town || !DQ.projectReady(id)) return false;
  if (!Object.keys(DQ.projectNeed(id)).length) { completeProject(id); return true; }
  DQ.projectGive(id); return !!S().projects[id];
};
function completeProject(id) {
  const project = D.PROJECTS[id];
  S().projects[id] = true; if (S().projectGiven) delete S().projectGiven[id]; DQ.fxDirty();
  if (!project.relic && !S().villageProceedsAt) S().villageProceedsAt = Date.now();
  DQ.log(project.story, 'good');
  const voice = D.PROJECT_VOICES[id];
  DQ.notify({ kind: 'quest', page: 'projects', key: 'project:' + id, title: project.name, text: project.story + ' ' + project.reward + (voice ? ` ${voice[0]}: “${voice[1]}”` : ''), icon: 'house', sound: 'restore' });
  DQ.emit('project', id);
  DQ.save(); return true;
}
const proceedsInterval = 5 * 60000;
DQ.villageProceeds = (now = Date.now()) => S().villageProceedsAt ?
  Math.max(0, Math.floor((now - S().villageProceedsAt) / proceedsInterval)) : 0;
const actionHtml = next => `<button class="btn primary" data-do="${next.action}" data-a="${next.a || ''}" data-b="${next.b || ''}">${next.action==='qstart'?DQ.acceptLabel(next.a):esc(next.title)}</button>`;
const pinButton = (id, small) => { const on = S().pinnedProject === id, word = on ? 'Unpin project' : 'Pin project';
  return small ? `<button class="btn sm icon-only project-pin-btn" data-do="pinproject" data-a="${id}" aria-pressed="${on}" aria-label="${word}" data-tip="text:${word}">${ico('pin')}</button>`
    : `<button class="btn sm" data-do="pinproject" data-a="${id}" aria-pressed="${on}">${ico('pin')}${word}</button>`; };
UI.projectPinHtml = () => {
  const id = S().pinnedProject, project = D.PROJECTS[id];
  if (!project || (UI.view === 'projects' && project.town === S().town && (UI.tab.projectChoice || DQ.projectsForTown(S().town)[0]?.[0]) === id) || (UI.view === 'overview' && S().journey === id)) return '';
  const done = S().projects[id];
  return `<div class="project-pin" role="group" aria-label="Pinned village project"><button class="project-pin-open" data-do="openproject" data-a="${id}">${ico('pin')}<span><b>${esc(project.name)}</b><small>${done ? '✓ Restored · benefit active' : Object.keys(project.cost).map(item=>`<span data-b="projectneed:${id}:${item}"></span>`).join(' · ')}</small></span></button><button class="btn sm project-pin-next" data-do="projectnext" data-a="${id}" data-b="projectaction:${id}"></button><button class="iconb sm" data-do="pinproject" data-a="${id}" aria-label="Unpin village project">${ico('close')}</button></div>`;
};
UI.B.projectneed = (el, id, item) => {
  const required = D.PROJECTS[id].cost[item], got = given(id)[item] || 0, held = got + (item === 'coins' ? S().coins : DQ.have(item));
  const label = item === 'coins' ? 'coins' : item === 'log_normal' ? 'logs' : item === 'shrimp' ? 'shrimp' : D.ITEMS[item].name.toLowerCase();
  UI.set(el, `${Math.min(held, required)}/${required} ${label}`); el.classList.toggle('ok', held >= required);
};
UI.B.projectaction = (el, id) => UI.set(el, S().projects[id] ? 'View village' : DQ.journeyNext(id).title);
/* How you will know the next step is done, and when it is a good moment to stop: shown under the one action that leads Home */
DQ.journeyDoneWhen = next => {
  const q = D.QM.first_steps, st = S().q[q.id];
  if (st && st.s === 'active') return `Done when you have ${q.obj.map((o, i) => `${Math.min(DQ.objProg(q, st, i), o.n)}/${o.n} ${o.label.replace(/^(Catch|Chop) \d+ /, '')}`).join(' and ')}. Then claim it from ${q.giver}.`;
  if (st === undefined || (st && st.s === 'new') || DQ.questState(q) === 'new') if (next.action === 'qstart' && next.a === q.id) return `First Steps asks for ${q.obj.map(o => o.label.replace(/^(Catch|Chop) /, '').toLowerCase()).join(' and ')}.`;
  if (next.action === 'qclaim') return 'Done when you claim the reward.';
  const req = D.MON.grubnash.boss.req;
  if (/^Train for Grubnash/.test(next.title) && DQ.combatLvl() < req) return `Done when your combat level reaches ${req} (now ${DQ.combatLvl()}).`;
  const rb = DQ.regionBoss && S().towns.willowbrook.boss && DQ.regionBoss();
  if (rb && /^Train for /.test(next.title) && DQ.combatLvl() < rb.boss.req) return `Done when your combat level reaches ${rb.boss.req} (now ${DQ.combatLvl()}).`;
  return '';
};
/* the boss destination names the boss you are actually heading for */
/* The chosen boss goal is fixed when you choose it (S().journeyTarget), so defeating that boss completes the goal
   instead of silently moving it on. Older saves adopt the next undefeated boss the first time this is read. */
DQ.goalTarget = () => { const st = S(); if (!st.journeyTarget || !D.MON[st.journeyTarget]) { const b = DQ.regionBoss && DQ.regionBoss(); st.journeyTarget = b ? b.id : 'grubnash'; } return D.MON[st.journeyTarget]; };
const bossDown = m => !!(m && S().towns[m.town] && S().towns[m.town].boss);
DQ.goalDone = (id = S().journey || 'boss') => id === 'boss' ? bossDown(DQ.goalTarget()) : id === 'house' ? !!(S().house && S().house.owned) : id === 'village' ? !nextVillageProject() : D.PROJECTS[id] ? !!S().projects[id] : false;
const destLabel = id => { if (id === 'boss') { const b = (S().journey || 'boss') === 'boss' ? DQ.goalTarget() : DQ.regionBoss(); return b ? `Defeat ${b.boss.short || b.name}` : 'Every boss defeated'; } return destinations[id] || destinations.boss; };
const fresh = () => DQ.advLvl() < 5 && !(S().towns.willowbrook && S().towns.willowbrook.boss);
UI.journeyPanel = () => {
  const goal = S().journey || 'boss', label = destLabel(goal);
  if (DQ.goalDone(goal)) {
    /* the chosen goal is finished: say so, offer the natural next goal and a way to choose another */
    const t = goal === 'boss' ? DQ.goalTarget() : null, nextTown = t && D.TOWNS[D.TOWN[t.town].idx + 1], bq = t && D.QUESTS.find(q => q.obj.some(o => o.ev === 'boss' && o.key === t.id)), claim = bq && DQ.questState(bq) === 'ready';
    const nb = DQ.regionBoss(), detail = goal === 'boss' ? `${t.name} is defeated.${nextTown ? ` ${nextTown.name} is now open.` : ''}` : goal === 'house' ? 'Your cottage is yours. Rooms and fittings add lasting bonuses.' : goal === 'village' ? 'Every Willowbrook project is complete. Their benefits are permanent.' : `${D.PROJECTS[goal].name} is complete. ${D.PROJECTS[goal].reward}`;
    const primary = claim ? `<button class="btn primary" data-do="qclaim" data-a="${bq.id}">Claim reward</button>` : goal === 'boss' && nb ? `<button class="btn primary" data-do="destination" data-a="boss">Next goal: defeat ${esc(nb.boss.short || nb.name)}</button>` : '';
    return `<section class="panel journey goal-done"><div class="phead"><div><span class="k">Goal complete</span><h2>${ico('check')} ${esc(label)}</h2></div></div>
      <p class="journey-why">${esc(detail)}</p>
      <div class="btnrow wrap">${primary}${nextTown && !claim && S().town !== nextTown.id ? `<button class="btn" data-do="journeytravel" data-a="${nextTown.id}">Travel to ${esc(nextTown.name)}</button>` : ''}<button class="btn" data-do="choosegoal">Choose another goal</button></div>
      ${(g => g.length ? `<div class="also-goals"><span class="k">Also worth doing</span><ul>${g.map(x => `<li><small>${esc(x.span)}</small><button class="linkish" data-do="${x.action}" data-a="${x.a}"${x.tip ? ` data-tip="text:${esc(x.tip)}"` : ''}>${esc(x.text)}</button></li>`).join('')}</ul></div>` : '')(DQ.optionalGoals ? DQ.optionalGoals() : [])}</section>`;
  }
  const next = DQ.journeyNext(), done = DQ.journeyDoneWhen(next), firstTime = !S().seen.firstTask && DQ.totalXp() === 0;
  return `<section class="panel journey"><div class="phead"><div><span class="k">Next step</span><h2>${esc(next.title)}</h2></div></div>
    <p class="journey-why">${esc(next.detail)}</p>${done ? `<p class="journey-done">${ico('check')} ${esc(done)}</p>` : ''}
    <div class="btnrow wrap">${(() => { const running = next.action === 'journeytask' && DQ.act && DQ.act.kind === next.a && DQ.act.id === next.b; return next.action === 'journeytask' ? `<button class="btn primary" data-do="journeytask" data-a="${next.a}" data-b="${next.b || ''}">${running ? 'Open the task' : 'Start'}</button>` : actionHtml(next); })()}${D.PROJECTS[S().journey] ? pinButton(S().journey) : ''}</div>
    ${fresh() ? `<p class="journey-pause">${firstTime ? 'Pick one task at a time. It keeps working while you explore other pages or close the game, so any moment is a fine place to stop.' : ''}</p>` : ''}
    ${fresh() ? '' : (g => g.length ? `<div class="also-goals"><span class="k">Also worth doing</span><ul>${g.map(x => `<li><small>${esc(x.span)}</small><button class="linkish" data-do="${x.action}" data-a="${x.a}"${x.tip ? ` data-tip="text:${esc(x.tip)}"` : ''}>${esc(x.text)}</button></li>`).join('')}</ul></div>` : '')(DQ.optionalGoals())}
    <div class="destination-line"><span class="k">Your goal: ${esc(label)}</span><button class="btn sm" data-do="choosegoal">Change goal</button></div></section>`;
};
UI.DO.choosegoal = () => DQ.modal({ title: 'Choose a goal', body: `<div class="goal-choices">${Object.keys(destinations).map(id => `<button class="goal-choice ${S().journey === id ? 'on' : ''}" aria-pressed="${S().journey === id}" data-do="destination" data-a="${id}"><b>${esc(id === 'boss' ? (b => b ? `Defeat ${b.boss.short || b.name}` : 'Every boss defeated')(DQ.regionBoss()) : destinations[id])}</b><small>${DQ.goalDone(id) && id !== 'boss' ? 'Complete' : esc(DQ.journeyNext(id).title)}</small></button>`).join('')}</div>`, actions: [{ label: 'Close' }] });
UI.projectsPanel = () => {
  /* The village is the menu (Nov 2026): every restoration site in the town scene is a spot you can click. The card
     beside it tells that place's small story, how far the work has got and what it still needs, with a Deliver
     button for each material. */
  const town = S().town, entries = DQ.projectsForTown(town);
  const id = entries.some(([key]) => key === UI.tab.projectChoice) ? UI.tab.projectChoice : (entries.find(([k]) => !S().projects[k]) || entries[0])[0], project = D.PROJECTS[id];
  UI.tab.projectChoice = id;
  const done = S().projects[id], canFinish = !done && S().town === project.town && DQ.projectReady(id);
  const changes = (town==='willowbrook'?['first_steps', 'hungry_cook']:[]).filter(q => S().q[q] && S().q[q].s === 'done');
  const stage = DQ.projectStage(id), pct = Math.round(DQ.projectProgress(id) * 100), g = (S().projectGiven || {})[id] || {};
  const canGive = !done && DQ.projectContribution(id).length > 0, voice = D.PROJECT_VOICES[id];
  const A = DQ.pixelArt, W = (A && A.SCENE_W) || 320, H = (A && A.SCENE_H) || 180, shown = new Set(entries.map(([k]) => k));
  const spots = A && A.siteLayout ? A.siteLayout(town).filter(sp => shown.has(sp.id)).map(sp => { const st = DQ.projectStage(sp.id), p = D.PROJECTS[sp.id], ps = DQ.projectState(sp.id), [lab, ic] = DQ.PROJECT_STATE[ps], give = DQ.contributionText(sp.id);
    return `<button class="site-spot ps-${ps} ${ps === 'ready' ? 'deliver-ready' : ''} st${st} ${sp.id === id ? 'on' : ''}" style="left:${((sp.X - 5) / W * 100).toFixed(3)}%;top:${((sp.Y - 6) / H * 100).toFixed(3)}%;width:${(42 / W * 100).toFixed(3)}%;height:${(42 / H * 100).toFixed(3)}%" data-do="projectpick" data-a="${sp.id}" aria-pressed="${sp.id === id}" aria-label="${esc(p.name)}: ${esc(lab)}${give && ps !== 'done' ? '. You can give ' + esc(give) : ''}" data-tipcard="site:${sp.id}" data-tip="text:${esc(p.name)} · ${esc(lab)}${give && ps !== 'done' ? ': you can give ' + esc(give) : ''}"><span class="site-mark">${siteMarkArt(sp.id, ps, ic)}<span class="sm-t">${esc(SITE_WORD[ps] || lab)}</span></span></button>`; }).join('') : '';
  const states = ['needs', 'can', 'ready', 'done'].map(k => ({ k, n: entries.filter(([key]) => DQ.projectState(key) === k).length }));
  /* each count is a button (owner, 6 Dec 2026: "the needs and finished areas should be clickable"): it selects the
     next site in that state after the one shown, so repeated clicks walk through them */
  const order = entries.map(([k]) => k), nextIn = k => { const of = order.filter(x => DQ.projectState(x) === k); return of[(of.indexOf(id) + 1) % of.length] || of[0]; };
  const legend = `<div class="site-legend" role="group" aria-label="Sites by what they need">${states.map(({ k, n }) => `<button class="sl ps-${k}" ${n ? `data-do="projectpick" data-a="${nextIn(k)}"` : 'disabled'} aria-label="${n} ${esc(DQ.PROJECT_STATE[k][0].toLowerCase())}${n ? ': show ' + (n > 1 ? 'the next one' : 'it') : ''}" data-tip="text:${esc(DQ.PROJECT_STATE[k][0])}${n ? ' · click to show ' + (n > 1 ? 'the next one' : 'it') : ''}"><span class="sl-sign">${esc(SITE_WORD[k])}</span><b>${n}</b></button>`).join('')}</div>`;
  const now = DQ.projectState(id), nowGive = DQ.contributionText(id);
  const shortfall = DQ.projectShortfall(id);
  const [missing, count] = shortfall.find(([item]) => item !== 'coins') || shortfall[0] || [];
  /* Kept short (owner, 6 Dec 2026: "It just needs to say a bit about the building's restoration, show the things it
     needs and that's it"): one line of story, one of benefit, then a row per thing it still needs. */
  const siteNow = `<small class="site-now ps-${done ? 'done' : now}">${esc(D.TOWN[town].name)} · ${esc(DQ.PROJECT_STATE[done ? 'done' : now][0])}</small>`;
  const gain = String(project.reward || '').split(/(?<=\.)\s/)[0];
  const story = `<p class="proj-story">${esc(done ? project.story : 'Once restored: ' + project.story.charAt(0).toLowerCase() + project.story.slice(1))}</p>${gain ? `<p class="proj-benefit">${ico(done ? 'check' : 'star')}${esc(gain)}</p>` : ''}${done && voice ? `<p class="villager-line"><b>${esc(voice[0])}:</b> “${esc(voice[1])}”</p>` : ''}`;
  const lines = done ? '' : `<div class="proj-lines" aria-label="What it needs">${Object.entries(project.cost).map(([material, n]) => {
    const got = Math.min(n, g[material] || 0), left = n - got;
    /* one row per need (owner, 22 Dec 2026): its picture and name lead to its source, one count says what is delivered
       or in hand against what it takes (things that stand in for each other share the row), and a row with something to
       hand over has its own pale Deliver */
    const opts = bundleOptions(id, material), have = opts.reduce((t, item) => t + Math.floor(held(item)), 0), n0 = Math.min(n, got + have), count = `${fmt(n0)} / ${fmt(n)}`;
    const nameOf = item => item === 'coins' ? 'Coins' : D.ITEMS[item].name;
    const names = opts.map(item => {
      const art = item === 'coins' ? ico('coin') : DQ.itemDiscovered?.(item) ? DQ.itemIco(D.ITEMS[item]) : ico('lock'), label = `<span class="proj-ic">${art}</span><span>${esc(nameOf(item))}</span>`;
      return left && item !== 'coins' && UI.needLink ? UI.needLink(item, label, { count, cls: 'proj-item' }) : `<span class="proj-item">${label}</span>`;
    }).map((h, i) => i ? `<span class="proj-alt"><span class="proj-or">or</span>${h}</span>` : h).join('');
    const give = left && have && (material !== 'coins' || have >= left) ? opts.find(item => Math.floor(held(item)) > 0) : null, amount = Math.min(left, have);
    const what = give && `Deliver ${fmt(amount)} ${esc((amount === 1 ? nameOf(give) : give === 'coins' ? 'coins' : DQ.plural(nameOf(give))).toLowerCase())}`;
    const tip = left ? ` data-tip="text:${got ? `${fmt(got)} delivered, ${fmt(have)} in hand. ` : ''}${project.relic ? '' : `${esc(bundleLabel(id, material))}: the crew give you a loaf when it’s all in`}"` : '';
    return `<section class="proj-line project-bundle ${left ? '' : 'ok'}"${tip}><span class="proj-need">${names}</span><b class="proj-n ${n0 >= n ? 'good' : 'short'}">${left ? '' : '✓ '}${count}</b>${give ? `<button class="btn sm" data-do="projectgive" data-a="${id}|${give}" data-b="each" aria-label="${what}" data-tip="text:${what}">Deliver</button>` : ''}</section>`;
  }).join('')}</div>`;
  const actions = done ? '' : `<div class="btnrow project-actions">${canFinish ? `<button class="btn primary" data-do="projectfinish" data-a="${id}">Finish restoration</button>` : canGive ? `<button class="btn primary" data-do="projectgive" data-a="${id}" aria-label="Deliver what you have">Deliver what you have</button>` : `<button class="btn primary" data-do="projectnext" data-a="${id}">Work on this project</button>`}${UI.projectLabourHtml?.(id) || ''}</div>`;
  return `<div class="village-projects"><section class="panel town-projects village-map"><div class="phead"><h2>${esc(D.TOWN[town].name)}</h2></div>
      <div class="village-pan"><div class="village-scene">${UI.scene(town, '', (DQ.sceneK && DQ.sceneK.village) || 2)}${spots}</div></div>${legend}
      ${S().villageProceedsAt ? `<button class="btn sm" data-do="villageproceeds" ${DQ.villageProceeds() ? '' : 'disabled'}>Collect the town’s takings · ${fmt(DQ.villageProceeds())} coins</button>` : ''}
      ${changes.length ? `<div class="village-changes">${changes.map(q=>`<p class="village-change">✓ ${esc(D.QM[q].name)} · ${esc(DQ.questImpact(q))}</p>`).join('')}</div>` : ''}</section>
    <section class="panel project-card ${done ? 'done' : ''}"><div class="phead"><div>${siteNow}<h2>${esc(project.name)}</h2></div>${pinButton(id, true)}</div>
      <div class="project-detail">${story}${lines}</div>${actions}
    </section></div>`;
};

UI.homeSections.unshift(UI.journeyPanel); /* the one primary objective leads Home */
UI.V.projects = () => UI.projectsPanel();
DQ.destLabel = id => destLabel(id);
UI.returnPlan = sum => {
  const next = DQ.journeyNext();
  const status = sum.died ? 'Your hero was defeated. Replenish food and review equipment before resuming combat.' : sum.stopped ? 'Your task finished or stopped. Check the next step before starting another.' : DQ.act ? DQ.actLabel() + ' is still running.' : 'No task is running.';
  return `<section class="return-plan"><h3>${esc(destLabel(S().journey))}</h3><p>${esc(status)}</p><p>${esc(next.detail)}</p>${actionHtml(next)}</section>${UI.returnChoices()}`;
};
/* Other good options after an absence, read from the real save. Each says what it costs, so a choice is a real
   trade-off; nothing is shown as affordable unless it is, and nothing here is timed or expires. */
DQ.returnChoices = () => {
  const out = [];
  const id = DQ.closestRestoration();
  if (id) {
    const project = D.PROJECTS[id], shortfall = DQ.projectShortfall(id);
    const need = Object.entries(DQ.projectNeed(id));
    const lists = entries => entries.map(([item, n]) => `${fmt(n)} ${item === 'coins' ? 'coins' : bundleOptions(id, item).map(id => D.ITEMS[id].name).join(' or ')}`).join(', ');
    out.push({ title: project.name, text: shortfall.length ? `Still to gather: ${lists(shortfall)}.` :
      `Ready to deliver: ${lists(need)}. ${project.reward}`, action: 'openproject', a: id, art: 'project:' + id });
  }
  const near = D.SKILLS.filter(sk => DQ.skillUnlocked(sk.id) && D.UNL[sk.id]).map(sk => { const L = DQ.lvl(sk.id), U = DQ.unlockNews ? DQ.unlockNews(sk.id) : D.UNL[sk.id], nextLvl = Object.keys(U).map(Number).find(l => l > L); return nextLvl === L + 1 ? { sk, nextLvl, pct: DQ.pctNext(sk.id), what: U[nextLvl] } : null; }).filter(Boolean).sort((a, b) => b.pct - a.pct)[0];
  if (near && near.pct >= 50) out.push({ title: `${near.sk.name} ${near.nextLvl} is close`, text: (short => `${Math.round(near.pct)}% of the way there${short ? `; next: ${short}` : ''}.`)(UI.unlockShort ? UI.unlockShort({ what: [].concat(near.what).join(', ') }) : ''), action: 'go', a: near.sk.page, art: 'skill:' + near.sk.id });
  return out;
};
UI.returnChoices = () => { const L = DQ.returnChoices(); return L.length ? `<div class="k" style="margin:14px 0 6px">Other good options</div><div class="return-choices">${L.map(x => `<div><b>${esc(x.title)}</b><small>${esc(x.text)}</small><button class="btn sm" data-do="returnpick" data-a="${x.action}" data-b="${x.a}">Open</button></div>`).join('')}</div>` : ''; };
UI.DO.returnpick = (action, a, el) => { DQ.closeModal(); if (UI.DO[action]) UI.DO[action](a, el && el.dataset ? el.dataset.c : undefined); };
Object.assign(UI.DO, {
  pinproject: id => { if (DQ.pinProject(id)) UI.render(false); },
  openproject: id => { const p=D.PROJECTS[id];if(!p)return;if(p.town!==S().town){const next=DQ.journeyNext(id);return UI.DO[next.action](next.a,next.b);} UI.tab.projectChoice = id; if (UI.view === 'projects') UI.render(false); else DQ.go('projects'); },
  projectnext: id => {
    if (!D.PROJECTS[id]) return;
    if (S().projects[id]) return UI.DO.openproject(id);
    const next = DQ.journeyNext(id); UI.DO[next.action](next.a, next.b);
  },
  destination: id => { if (!destinations[id]) return; S().journey = id; if (id === 'boss') { const b = DQ.regionBoss(); S().journeyTarget = b ? b.id : S().journeyTarget; } DQ.closeModal && DQ.closeModal(); DQ.save(); if (UI.view === 'overview') UI.render(false); else DQ.go('overview'); },
  journeytrain: (focus, mon) => { DQ.closeModal(); S().style.melee = focus; if (!(DQ.act && DQ.act.kind === 'fight')) DQ.startAct('fight', mon, { quiet: true }); DQ.go('combat'); DQ.toast(`Training focus: ${DQ.cap(focus)}`); },
  journeytask: (kind, id) => { DQ.closeModal(); if (DQ.startAct(kind, id, { quiet: true })) DQ.go(DQ.actPage()); else { const page = { fish: 'fishing', wood: 'woodcutting', mine: 'mining', thieve: 'thieving', fight: 'combat' }[kind] || (kind === 'recipe' && D.RECIPES[id] ? D.SK[D.RECIPES[id].skill].page : null); if (page) { if (UI.taskChoice) UI.taskChoice[page] = id; DQ.go(page); } } },
  journeytravel: id => { DQ.closeModal(); DQ.travel(id); DQ.go('overview'); },
  projectfinish: id => { if (DQ.finishProject(id)) UI.render(false); },
  villageproceeds: () => {
    const amount = DQ.villageProceeds();
    if (!amount) return;
    const state = S(), previous = state.villageProceedsAt;
    state.villageProceedsAt += amount * proceedsInterval;
    state.coins += amount;
    if (!DQ.save()) {
      state.villageProceedsAt = previous;
      state.coins -= amount;
      return;
    }
    DQ.log(`Collected ${fmt(amount)} coins from the shops you restored.`, 'good');
    UI.render(false);
  },
  projectpick: id => { if (!D.PROJECTS[id]) return; UI.tab.projectChoice = id; UI.render(false); },
  projectgive: arg => { const [id, item] = String(arg).split('|');
    if (!item) { if (DQ.projectGive(id, null)) UI.render(false); return; }
    /* a row's Deliver hands over everything that counts towards it, stand-ins included */
    const p = D.PROJECTS[id], material = p && Object.keys(p.cost).find(m => bundleOptions(id, m).includes(item));
    let sum = 0; for (const k of [item, ...(material ? bundleOptions(id, material).filter(x => x !== item) : [])]) sum += DQ.projectGive(id, k);
    if (sum) UI.render(false); },
  safetyexport: () => DQ.downloadSave(),
  safetyreload: () => location.reload()
});
let lastJourney = '';
DQ.on('ui', () => {
  if (UI.view !== 'overview') return;
  if (document.querySelector('.home-glance')) return;
  const next = DQ.journeyNext(), signature = JSON.stringify(next);
  if (signature === lastJourney) return;
  lastJourney = signature;
  const panel = document.querySelector('.journey');
  if (!panel || panel.contains(document.activeElement) || panel.matches(':hover')) return;
  const holder = document.createElement('div'); holder.innerHTML = UI.journeyPanel();
  panel.replaceWith(holder.firstElementChild);
});
const health = document.createElement('section');
health.id = 'save-health'; health.className = 'save-health'; health.hidden = true;
health.setAttribute('role', 'alert'); document.body.appendChild(health);
let healthText = '';
setInterval(() => {
  if (healthText === DQ.saveHealth) return;
  healthText = DQ.saveHealth; health.hidden = !healthText;
  health.innerHTML = healthText ? `<strong>${esc(healthText)}</strong><div class="btnrow wrap"><button class="btn" id="save-export">Save to file</button><button class="btn" id="save-reload">Reload latest save</button></div>` : '';
  if (healthText) {
    health.querySelector('#save-export').onclick = () => DQ.downloadSave();
    health.querySelector('#save-reload').onclick = () => location.reload();
  }
}, 500);

/* Starting a task First Steps asks for accepts it, so a new hero's first catches and logs always count. */
const startAct0 = DQ.startAct;
DQ.startAct = (kind, id, o = {}) => {
  const r = startAct0(kind, id, o);
  const first = D.QM.first_steps;
  if (r && !DQ.openingChoiceRequired?.() && !DQ.forecasting && !(DQ.sim && DQ.sim.on) && first && DQ.questState(first) === 'new' && first.obj.some(ob => ({ fish: 'catch', wood: 'chop' })[kind] === ob.ev && (ob.key === id || ob.key === '*'))) {
    DQ.startQuest('first_steps'); DQ.toast && DQ.toast('First Steps accepted: your catch now counts toward it');
  }
  return r;
};

/* the fish that cooks into the most healing and can be caught here at your Fishing level, and the cooking recipe that
   heals most with what is in the pack now */
DQ.bestFishHere = () => Object.values(D.RECIPES).filter(r => r.skill === 'cooking' && r.lvl <= DQ.lvl('cooking') && Object.keys(r.in || {}).length === 1).map(r => {
    const raw = Object.keys(r.in)[0], out = Object.keys(r.out)[0], node = (D.NODES.fish || []).find(n => n.item === raw && n.lvl <= DQ.lvl('fishing') && DQ.nodeHere(n));
    return node && D.ITEMS[out] && D.ITEMS[out].heal ? { r, raw, out, node, heal: D.ITEMS[out].heal } : null; }).filter(Boolean).sort((a, b) => b.heal - a.heal)[0] || null;
const cookHeal = r => Math.max(0, ...Object.keys(r.out).map(id => D.ITEMS[id]?.heal || 0));
DQ.bestCookNow = () => Object.values(D.RECIPES).filter(r => r.skill === 'cooking' && DQ.canMake(r) && DQ.recipeDiscovered(r) && DQ.recipeLvlOk(r) && !DQ.recipeGate?.(r) && cookHeal(r) > 0)
  .sort((a, b) => cookHeal(b) - cookHeal(a))[0] || null;
/* Food before training anywhere: when your food heals less than your own health, catch (about a dozen) and cook the best
   fish you can make here. Returns null when the pack is fine or nothing can be cooked yet. */
DQ.foodStep = why => {
  const food = DQ.foods().reduce((n, f) => n + DQ.have(f) * D.ITEMS[f].heal, 0); if (food >= DQ.maxHp() || !DQ.skillUnlocked('cooking')) return null;
  if (S().town === 'mossbarrow' && DQ.lvl('cooking') >= 5 && DQ.have('sardine') >= 1 && DQ.have('bread') >= 1) {
    return task('Cook Mossbarrow stew', 'A cooked sardine and a loaf make a bowl that restores 14 health.', 'recipe', 'cook_market_stew');
  }
  const o = DQ.bestFishHere(); if (!o) return null; const name = D.ITEMS[o.out].name.toLowerCase(), have = DQ.have(o.raw);
  if (have >= 12 || (DQ.act && DQ.act.kind === 'recipe' && have > 0)) return task(`Cook ${name} for the road`, `${why} You have ${fmt(have)} to cook; food in your pack keeps fights going while you are away.`, 'recipe', o.r.id);
  return task(`Catch fish to cook`, `${why} Catch about a dozen ${D.ITEMS[o.raw].name.toLowerCase()}, cook them, then train.`, 'fish', o.node.id);
};

/* One cached forecast per meaningful change (combat level, gear, food, town), so Home stays fast. */
const fcCache = { key: '', at: 0, res: null };
DQ.bossForecast = id => {
  const m = D.MON[id]; if (!m || m.town !== S().town || DQ.forecasting || !DQ.forecast) return null;
  const food = DQ.foods().reduce((n, f) => n + DQ.have(f) * D.ITEMS[f].heal, 0);
  /* food in steps of half your health (a beginner's whole pack is 6–15 health), current health in quarters, abilities and focus */
  const max = DQ.maxHp(), key = JSON.stringify([id, DQ.combatLvl(), S().equip, Math.min(12, Math.floor(food / Math.max(3, max / 2))), Math.round(S().hp / max * 4), max, S().town, S().abilities, S().style]);
  if (fcCache.key === key && fcCache.res) return fcCache.res;
  if (fcCache.key !== key && Date.now() - fcCache.at < 1500 && fcCache.res) return fcCache.res;
  fcCache.key = key; fcCache.at = Date.now();
  try { fcCache.res = DQ.forecast(id); } catch (e) { fcCache.res = null; }
  return fcCache.res;
};
})();
