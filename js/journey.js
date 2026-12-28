/* Player-chosen destinations and two permanent Withy Green improvements. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui;
const { esc, fmt, ico } = DQ;
const S = () => DQ.S;
/* First Steps says what the chosen route did: Mabel's kitchen route feeds the crew and starts the inn, Peg's timber
   route restocks the timber and starts the well */
DQ.questImpact = id => id === 'first_steps'
  ? ({ kitchen: 'Fed the repair crew and got the inn started.', timber: 'Restocked Withy Green’s timber for the well.' }[DQ.openingRouteId ? DQ.openingRouteId() : ''] || 'Helped Withy Green start on the well.')
  : ({ hungry_cook: 'Brought Mabel’s kitchen back to life.' }[id] || '');
D.PROJECTS = {
  well: { town: 'willowbrook', name: 'Restore the village well', cost: { log_normal: 20, coins: 25 }, reward: 'You heal 10% faster outside fights.', story: 'The winch turns and the new bucket doesn’t leak. There was a queue by seven.', fx: { regen: .1 } },
  inn: { town: 'willowbrook', name: 'Reopen the village inn', cost: { log_normal: 10, shrimp: 12, coins: 50 }, reward: 'Food restores 5% more health.', story: 'Four rooms made up and three taken. Mabel has put a pie in the window to get the fourth.', fx: { heal: .05 } },
  forge: { town: 'willowbrook', name: 'Rekindle the village forge', cost: { bar_bronze: 10, log_hazel: 15, coins: 300 }, reward: 'Smithing is 5% faster.', story: 'The forge has been lit every day this week. Brannoc has moved his stool closer to it.', fx: { speed_smithing: .05 } },
  garden: { town: 'willowbrook', name: 'Plant the village gardens', cost: { crop_potato: 15, crop_onion: 10, coins: 200 }, reward: 'Crops grow 5% faster.', story: 'Potatoes and onions on the old common, and sweet peas on the fence because Hettie asked.', fx: { grow: .05 } },
  library: { town: 'willowbrook', name: 'Reopen the reading room', cost: { log_birch: 25, feather: 20, coins: 800 }, reward: 'XP +2% in every skill.', story: 'Open until nine. Most of the books are about sheep.', fx: { xpAll: .02 } },
  watchtower: { town: 'willowbrook', name: 'Raise the watchtower', cost: { log_birch: 40, bar_iron: 8, coins: 1500 }, reward: 'Creatures deal 2% less damage.', story: 'You can see the hill fort from the top. Orrin has drawn up a rota with one name on it.', fx: { dr: .02 } }
};
/* A villager's reaction when a project is finished. Short, warm and in their own voice. */
/* what each site looks like before anyone has mended it: the line on an unfinished restoration's card (its story is the
   line once it is done) */
D.PROJECT_NOW = {
  well: 'The winch is broken and the bucket has no bottom. It’s a long walk to the river.',
  inn: 'It’s shut. There’s a hole in the roof over the good room, and birds in it.',
  forge: 'The bellows have split and the coal’s wet. Brannoc has been mending pans on his doorstep.',
  garden: 'Nettles up to your waist, and a wheelbarrow in there somewhere.',
  library: 'The roof came in over the shelves. Hettie has the books in her spare room.',
  watchtower: 'The stairs stop at the second floor. Orrin has been using a ladder.',
  market: 'Bare posts. They’ve been selling off the backs of carts, when it isn’t raining.',
  jetty: 'Half the planks have gone, so the fish come up in a bucket on a rope.',
  hearth: 'The chimney’s blocked. The night shift eats its dinner in its coats.',
  lanterns: 'The posts are still there. Most people don’t go out after dark.',
  cistern: 'It cracked in the cold. They’re carrying snow in to melt.',
  bridge: 'One rope and about a third of the boards. The post comes the long way round.',
  refuge: 'Two walls and no roof. People have been sleeping in the lee of it.',
  moss_windmill: 'Two sails are off and the brake has rusted on. They grind at home, by hand.',
  moss_granary: 'The floor has rotted through, and the rats come up from underneath.',
  moss_pond: 'It’s full of weed. The ducks walk across it.',
  moss_tannery: 'The frames are broken and the vats leak. Hides have been going off in the sheds.',
  moss_hall: 'The roof beam’s cracked. They hold meetings in the inn, and nothing gets written down.',
  salt_smokehouse: 'The door’s gone and the racks are down. The fish gets salted or it gets thrown back.',
  salt_nets: 'The nets are in a heap on the quay, with a family of rats in them.',
  salt_lighthouse: 'There’s no light. Two boats hit the same rock in March.',
  salt_saltpans: 'The walls have slumped and the reeds have grown in.',
  salt_boathouse: 'The slip has gone soft and one wall has fallen on the last boat.',
  iron_smelter: 'It’s stone cold, and there’s a lump of old iron stuck in the bottom.',
  iron_lift: 'The cable snapped. It’s four hundred and ten rungs up, with your tools.',
  iron_furstore: 'The moths got in. There are two good coats left for the whole upper shift.',
  iron_assay: 'The scales are bent. Finds get guessed at, and there have been fights.',
  iron_gate: 'It’s off its hinges. They prop it shut with a cart.',
  fen_boardwalk: 'Every third plank is missing, and it isn’t always the same ones.',
  fen_herbary: 'The damp got into it. Everything that was hung up to dry has gone furry.',
  fen_stilthouse: 'Six houses have sunk to the doorstep. The people are sleeping in the loft.',
  fen_eelweir: 'There’s a gap in it and the eels swim straight out.',
  fen_shrine: 'The flame went out in the autumn, and the mist comes right up to the houses.',
  ember_kiln: 'The lining has cracked. All the windows are patched with oiled paper.',
  ember_armoury: 'The racks have come down, and it’s all in one pile with the sharp end out.',
  ember_baths: 'The pipes are blocked, so the pools are full of ash.',
  ember_ward: 'The runes have worn smooth. The outside wall’s too hot to lean on by noon.',
  ember_forge: 'The vents have closed up, and the big anvil’s been cold for two years.',
  sky_windchimes: 'They came down in a gale. They’re all in a box, in one knot.',
  sky_terraces: 'The walls have slipped and most of the soil’s in the valley.',
  sky_scriptorium: 'There’s a window out. The ink freezes, so they copy in the kitchen.',
  sky_eyrie: 'The perches have blown away. The birds sit on the kitchen roof and shout.',
  sky_bell: 'The frame has split, so nobody dares to ring it.',
  hollow_camp: 'There’s one tent and it’s got a hole in it. People don’t stop here.',
  hollow_watch: 'The fire baskets have rusted through. It’s dark by four.',
  hollow_archive: 'The ceiling leaks. The records are in the wet, in heaps.',
  hollow_garden: 'It’s brambles. You can’t read any of the names.',
  hollow_throne: 'The doors are stuck and the floor’s under water.',
  bell: 'There’s an empty hook where the noon bell was.',
  lamps: 'The big lamp has no lens, so the square’s dark by six.',
  star: 'There’s a space over the well where a lantern used to hang.'
};
D.PROJECT_VOICES = {
  well: ['Elder Peg', 'Here, pet, have some of that. It’s so cold it makes your teeth hurt.'],
  inn: ['Mabel the Cook', 'Sit down, love, eat that. Nobody who’s been up a ladder for my sign pays the first time.'],
  forge: ['Old Brannoc', 'Good draw on her. Listen. That’s a sound anvil. Come and use it.'],
  garden: ['Granny Bramble', 'Onions there, potatoes there, and that bit’s for the bees, dear. They’ve been to look.'],
  library: ['Seamstress Hettie', 'I’ve dusted the lot, dear, and there’s one about buttons I’ve had to take home.'],
  watchtower: ['Sergeant Orrin', 'I’ve seen four goblins this morning. Three of them saw me as well, and went home.'],
  market: ['A Mossbarrow trader', 'There’s a roof! I sold more by ten o’clock than I did all last week, and my hair’s dry.'],
  jetty: ['A Saltmere dockhand', 'You can tie a boat up and it’s still there after dinner. Before that it was all gulls.'],
  hearth: ['A Cold Edge miner', 'You come up off a shift and there’s a fire going. I’ve wanted that since about March.'],
  lanterns: ['A Mucklefen guide', 'Follow the yellow ones. If it’s green and it moves, that isn’t one of ours.'],
  cistern: ['A fireguard of Smeltham', 'We filled every bucket in the place. Warden Ignis did the last forty herself.'],
  bridge: ['A Highstairs monk', 'The brothers sing on the way across now. They used to hold their breath.'],
  refuge: ['A weary traveller', 'Is this for anybody? I’ve been sleeping in a wardrobe.']
};
/* Regional projects use that region's own materials and give a distinct benefit. Every regional project also keeps the
   original +2% resting recovery, so players who finished one before this change keep exactly what they had. */
const regionalProjects = [
 ['mossbarrow','market','Repair the market shelter','There’s a roof on it now, and forty stalls. The cheese man has the driest corner.',{coins:100,log_birch:12,flax:6},{coin:.03},'Coins you win or find +3%, and you heal 2% faster outside fights.'],
 ['saltmere','jetty','Rebuild the fishing jetty','Boats unload at the steps again. The fish used to come up in a bucket on a rope.',{coins:200,log_palm:16,raw_sardine:12},{speed_fishing:.05},'Fishing is 5% faster, and you heal 2% faster outside fights.'],
 ['ironpeak','hearth','Relight the communal hearth','It’s lit day and night. Boots go on the left, socks on the rail.',{coins:1200,log_willow:30,ore_coal:25},{speed_mining:.05},'Mining is 5% faster, and you heal 2% faster outside fights.'],
 ['gloomfen','lanterns','Restore the marsh lanterns','Sixty lanterns from the ferry to the gate, and somebody goes round with a can at dusk.',{coins:2500,log_maple:30,bar_iron:15},{dr:.03},'Creatures deal 3% less damage, and you heal 2% faster outside fights.'],
 ['emberfall','cistern','Repair the cooling cistern','The water’s back in all three courtyards, and there are ducks in one already.',{coins:5000,log_yew:30,bar_steel:15},{heal:.05},'Food restores 5% more health, and you heal 2% faster outside fights.'],
 ['skyreach','bridge','Repair the monastery bridge','New rope, new boards and a handrail on both sides. They asked for the handrail in writing.',{coins:9000,log_magic:25,bar_mithril:12},{gather:.03},'Gathering is 3% faster, and you heal 2% faster outside fights.'],
 ['hollow','refuge','Rebuild the travellers’ refuge','Four walls, a stove and eight beds, and a book somebody left for the next person.',{coins:15000,log_elder:25,bar_adamant:12},{xpAll:.03},'XP +3% in every skill, and you heal 2% faster outside fights.']
];
for(const [town,id,name,story,cost,fx,reward] of regionalProjects)D.PROJECTS[id]={town,name,story,cost,reward,fx:Object.assign({regen:.02},fx)};
/* Every region restores six places, like Withy Green (Nov 2026). The five below each town's first project use that
   region's own materials and grow in cost; their bonuses are small and mostly skill-specific so that finishing all of
   them across the map adds up to a pleasant edge rather than a new balance curve. art = the restoration piece drawn. */
const moreProjects = {
 mossbarrow: [
  ['moss_windmill','windmill','Mend the windmill sails','All four sails go round again, and the miller starts at five.',{coins:250,log_hazel:30,wool:8},{grow:.03},'Crops grow 3% faster.',['Miller Tansy','Hear that creak? That’s a good creak, that is. The bad one was lower.']],
  ['moss_granary','granary','Rebuild the granary','It’s off the ground on stone feet, it smells of dry barley and there’s a cat for the rats.',{coins:400,log_birch:40,crop_wheat:20},{xp_farming:.05},'Farming XP +5%.',['Farmer Hobb','Not one rat in the seed corn. I counted it bag by bag, then I went and told the wife.']],
  ['moss_pond','pond','Clear the mill pond','They pulled fourteen carts of weed out of it. There are carp in there, and a hat.',{coins:600,ore_flint:30,raw_carp:20},{speed_fishing:.03},'Fishing is 3% faster.',['A Mossbarrow child','I saw one THIS big. Well, this big. It was a long way down.']],
  ['moss_tannery','tannery','Reopen the tannery','There are hides on all the frames, and people have started eating their lunch upwind.',{coins:900,cowhide:20,log_oak:30},{xp_crafting:.05},'Crafting XP +5%.',['Tanner Joss','You get used to the smell. My wife hasn’t, but you do. Bring me hides.']],
  ['moss_hall','hall','Raise the harvest hall','One long room with two fireplaces and forty benches, and a kitchen at the end.',{coins:1200,crop_cabbage:25,bar_bronze:20,milk:15},{heal:.03},'Food restores 3% more health.',['A Mossbarrow trader','Everybody sat down at the same time last night. I didn’t know there were that many of us.']]],
 saltmere: [
  ['salt_smokehouse','smokehouse','Relight the smokehouse','The racks are full, the street smells of oak and the cats have moved in opposite.',{coins:800,log_palm:40,raw_herring:25},{xp_cooking:.05},'Cooking XP +5%.',['Smoker Marla','Herring’s twelve hours, mackerel’s nine. I had a go at an egg and I wouldn’t bother.']],
  ['salt_nets','nets','Mend the drying nets','All the holes are mended and the nets are up on their poles to dry.',{coins:1100,string:30,log_oak:30},{xp_fishing:.05},'Fishing XP +5%.',['A Saltmere dockhand','First haul, nothing fell out! I kept looking behind the boat for it.']],
  ['salt_lighthouse','beacon','Light the harbour beacon','There’s a fire at the harbour mouth every night, and a boy with a shed to mind it.',{coins:1500,ore_quartz:40,bar_iron:15},{dr:.01},'Creatures deal 1% less damage.',['Keeper Ansel','The rocks haven’t moved, but it’s nice to be shown where they are.']],
  ['salt_saltpans','saltpans','Rake the salt pans','Neat white squares all the way along the shore. Don’t let the dog in.',{coins:2000,ore_quartz:30,raw_mackerel:25},{coin:.02},'Coins you win or find +2%.',['Salter Gwen','My gran raked this one, and then it was reeds for ten years. It’s good salt, taste it.']],
  ['salt_boathouse','boathouse','Rebuild the boathouse','There’s one on the slip already and a second one drawn in chalk on the floor.',{coins:2600,log_willow:40,bar_iron:20},{speed_woodcutting:.03},'Woodcutting is 3% faster.',['Shipwright Odo','Dry timber! I’ve been using what washes up. My last boat had a pub sign in the bottom.']]],
 ironpeak: [
  ['iron_smelter','smelter','Fire the great smelter','It took two days to get hot and hasn’t been out since. The ingots are stacked to the door.',{coins:1800,ore_coal:40,ore_iron:40},{speed_smithing:.03},'Smithing is 3% faster.',['Smelter Dagny','Seven years cold, she was, and she lit first time. Bring your ore, she’s hungry.']],
  ['iron_lift','lift','Repair the mine lift','The cage goes up and down in about a minute. It used to be four hundred and ten rungs.',{coins:2500,bar_iron:25,log_pine:30},{xp_mining:.05},'Mining XP +5%.',['A pit boy','No more ladders! I’ve been up twice today and I didn’t even need to.']],
  ['iron_furstore','furstore','Stock the fur store','There’s a coat for everybody on the upper shift, and three sizes of hat.',{coins:3200,frost_pelt:15,log_cedar:30},{regen:.05},'You heal 5% faster outside fights.',['Old Gunnhild','Arms up. Turn round. That’s yours, then, and wear the hat. It’s no good in your bag.']],
  ['iron_assay','assay','Reopen the assay office','Every find gets weighed on a proper scale, and you get a ticket.',{coins:4000,ore_silver:25,bar_steel:12},{speed_crafting:.03},'Crafting is 3% faster.',['Assayer Thrain','Bring it here before you sell it. A lad last week had a ruby propping his door open.']],
  ['iron_gate','gate','Rehang the hold gate','Two tonnes, on new hinges. It shuts at eight and opens at five.',{coins:5000,bar_steel:25,ore_jet:20},{dr:.01},'Creatures deal 1% less damage.',['A hold guard','You can shut it with one hand. The wolves came and had a look at it and went away.']]],
 gloomfen: [
  ['fen_boardwalk','boardwalk','Lay the boardwalk','Dry planks from the ferry to the far bank, with a rail on the deep side.',{coins:3500,log_mangrove:30,log_maple:30},{gather:.02},'Gathering is 2% faster.',['A Mucklefen guide','There’s been one boot lost since it opened, and he was dancing.']],
  ['fen_herbary','herbary','Reopen the herbary','There’s bogmint and goldleaf hung up to dry, and you have to duck.',{coins:4500,crop_goldleaf:20,log_maple:25},{xp_herbalism:.05},'Herbalism XP +5%.',['Herbwife Mora','Bogmint for a fever and goldleaf for a cough. If you’ve got both, you want your bed.']],
  ['fen_stilthouse','stilthouse','Raise the stilt houses','Six houses up out of the wet, with new ladders, and curtains in one of them.',{coins:5500,log_mangrove:40,bogscale:10},{heal:.03},'Food restores 3% more health.',['A fen mother','The baby crawled right across the floor yesterday and came up dry.']],
  ['fen_eelweir','eelweir','Mend the eel weir','They’ve woven the gap shut with willow, and the baskets fill up overnight.',{coins:6500,raw_catfish:30,log_maple:30},{speed_fishing:.03},'Fishing is 3% faster.',['Eel-catcher Pip','Half for us and half goes through to breed, that’s how Dad did it. Mind your fingers.']],
  ['fen_shrine','shrine','Rekindle the marsh shrine','There’s one small flame, kept in by a glass, and the mist stops about ten yards short.',{coins:8000,ore_bogiron:20,bar_steel:20},{xp_magic:.05},'Magic XP +5%.',['Sister Wyn','The lights used to come right up to the window. It’s nice to have the curtain open.']]],
 emberfall: [
  ['ember_kiln','kiln','Restore the glass kiln','They blow window glass on the early shift. The chapel’s getting the first of it.',{coins:7000,ore_obsidian:20,log_cinderbark:30},{speed_crafting:.03},'Crafting is 3% faster.',['Glassblower Ines','Blow gently, turn it, keep turning it. If you need to sneeze, put it down first. I didn’t.']],
  ['ember_armoury','armoury','Restock the armoury','Blades on the left, shields on the right, and a list on the door of who’s got what.',{coins:9000,bar_mithril:15,log_yew:30},{xp_smithing:.05},'Smithing XP +5%.',['Armourer Vass','That’s eighty straps replaced. One patrol’s been going out tied together with string.']],
  ['ember_baths','baths','Reopen the hot baths','Three pools, hot, very hot and one for people who’ve made a mistake.',{coins:11000,ore_obsidian:25,bar_mithril:10},{regen:.05},'You heal 5% faster outside fights.',['A fireguard of Smeltham','I went in at six with a bad shoulder, and by eight I couldn’t tell you which one.']],
  ['ember_ward','ward','Raise the flame wards','They’re cut into the outside wall every ten feet, and the paint’s stopped blistering.',{coins:13000,ember_core:3,bar_mithril:20},{dr:.01},'Creatures deal 1% less damage.',['Warden Ignis','I held my hand against it at noon and it was only warm. We’re keeping the buckets.']],
  ['ember_forge','greatforge','Relight the dragon forge','The mountain’s own fire comes up through the floor. They’ve had to move the coat hooks.',{coins:16000,drakehide:6,log_cinderbark:40},{speed_smithing:.03},'Smithing is 3% faster.',['Old Brannoc’s cousin','It’s hotter than Brannoc’s forge at home. Don’t tell him, he’ll want to come and look.']]],
 skyreach: [
  ['sky_windchimes','chimes','Hang the wind chimes','Thirty-two of them. You can tell which way the wind is with your eyes shut.',{coins:12000,ore_skyglass:10,log_windpine:30},{xp_research:.05},'Scholarship XP +5%.',['Brother Aldous','I sat under them for an hour and I didn’t think of anything! Then I thought of lunch.']],
  ['sky_terraces','terraces','Replant the terraces','Sunbloom on twelve terraces. The top one gets watered with a jug on a rope.',{coins:15000,crop_sunbloom:20,log_magic:20},{grow:.03},'Crops grow 3% faster.',['Gardener Lio','The plants at the top are twice as tall as the ones at the bottom, and so are the slugs.']],
  ['sky_scriptorium','scriptorium','Reopen the scriptorium','All six desks by the big window are in use, now the ink’s stopped freezing.',{coins:18000,log_magic:30,feather:60},{xp_enchanting:.05},'Enchanting XP +5%.',['Scribe Oriel','We do everything twice, in case the wind has one. It had page nine this morning.']],
  ['sky_eyrie','eyrie','Rebuild the eyrie','There are nineteen birds up there and they all know the way to the next peak.',{coins:22000,log_windpine:40,bar_adamant:10},{xp_exploration:.05},'Exploration XP +5%.',['Falconer Brisa','She’s back on the letters. Hold your hand flat, she’ll want a bit of bacon for it.']],
  ['sky_bell','bigbell','Raise the great bell','It rings at dawn and at dusk. You can feel it through the floor in the kitchens.',{coins:26000,bar_mithril:30,ore_skyglass:15},{xpAll:.01},'XP +1% in every skill.',['Abbot Tull','Did you hear it? Were you outside? Shall we go and stand under it tomorrow?']]],
 hollow: [
  ['hollow_camp','camp','Pitch the waystation','Tents, a stove and a shelf of tins. It’s written on the wall who brought what.',{coins:20000,log_wraithbark:30,cloth:20},{heal:.03},'Food restores 3% more health.',['A weary traveller','A fire! I could weep.']],
  ['hollow_watch','watchfire','Light the watchfires','Nine fires along the old wall, lit at dusk. You can count them from the causeway.',{coins:25000,log_elder:30,bar_adamant:15},{dr:.01},'Creatures deal 1% less damage.',['A Hollow scout','We can see them coming now. Last night it was a fox, but we saw it.']],
  ['hollow_archive','archive','Dig out the old archive','Four hundred years of court records, dried page by page and put back in order.',{coins:30000,log_wraithbark:40,ore_nullite:10},{xp_research:.05},'Scholarship XP +5%.',['Archivist Merrow','It’s births, debts, a hedge, and then nine orders for bells (I’ve boxed those separately).']],
  ['hollow_garden','gravegarden','Tend the memorial garden','White flowers on all the graves. Somebody comes on Fridays and does the edges.',{coins:36000,crop_moonmelon:15,ore_voidstone:10},{regen:.05},'You heal 5% faster outside fights.',['A mourner','She’s in the third row. I’ve put snowdrops in. She’d have said they’re too close.']],
  ['hollow_throne','throne','Restore the throne hall','They’ve hung the banners up again and swept it, and there’s a table down the middle.',{coins:45000,bar_rune:12,log_elder:40},{coin:.02},'Coins you win or find +2%.',['The last steward','We had supper in here on Tuesday, eighteen of us. Watch the puddle by the throne.']]]
};
for (const [town, list] of Object.entries(moreProjects)) for (const [id, art, name, story, cost, fx, reward, voice] of list) { D.PROJECTS[id] = { town, art, name, story, cost, fx, reward }; D.PROJECT_VOICES[id] = voice; }
/* Carpentry (Nov 2026): from Saltmere on, restoration is built with sawn planks rather than raw logs; Withy Green and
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
  `<button class="btn sm" data-do="openproject" data-a="${id}" data-tip="text:${fmt(count)} still needed for ${esc(D.PROJECTS[id].name)}">${ico('house')}${esc(label)} (${fmt(count)})</button>`).join('');
const openRestorations = () => DQ.projectsForTown(S().town).filter(([id, p]) => !S().projects[id] && !p.relic)
  .sort(([x], [y]) => missingValue(x) - missingValue(y)).map(([id]) => id);
DQ.closestRestoration = () => openRestorations()[0];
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
/* Village site markers (owner chose option A for every state, 26 Nov 2026): always-visible signs. Finish (gold,
   the site glows), Give (blue, the item you can hand in now) and Needs (faint dashed parchment, the next missing item
   greyed out; a lock if you have never come across it, so undiscovered materials stay hidden). */
const SITE_WORD = { ready: 'Finish', can: 'Give', needs: 'Needs', done: 'Restored' };
const siteMarkArt = (id, ps, ic) => { const itemArt = k => D.ITEMS[k] && DQ.pixelArt && DQ.pixelArt.itemUrl ? `<img class="sm-item" data-item="${k}" data-fk="2" src="${DQ.itemFineUrl ? DQ.itemFineUrl(k, 2) : DQ.pixelArt.itemUrl(k)}" width="32" height="32" alt="" draggable="false">` : '';
  if (ps === 'can') { const k = (DQ.projectContribution(id).find(([i]) => i !== 'coins') || [])[0]; return itemArt(k) || ico(ic); }
  if (ps === 'needs') { const k = Object.keys(DQ.projectNeed(id)).find(i => i !== 'coins'); return k && (!DQ.itemDiscovered || DQ.itemDiscovered(k)) ? itemArt(k) || ico(ic) : ico('lock'); }
  return ico(ic); };
DQ.contributionText = id => DQ.projectContribution(id).map(([k, n]) => k === 'coins' ? `${fmt(n)} coins` : `${fmt(n)} ${D.ITEMS[k].name.toLowerCase()}`).join(', ');
/* The opening arc: what each Withy Green villager says when you finish their job, and what it changed. Shown on
   the quest-complete card (not the bell), so the first half hour has visible acknowledgement. Words only. */
Object.entries({
  first_steps: 'Oh, well done, pet. That’s wood for the winch, and supper too. You could put the money towards the well, or get yourself something for your head first, because Grubnash is still up there.',
  goblin_menace: 'Six of them? That is what I counted too. Thank you. It has been quiet on the east road since you went out. Their chief is called Grubnash, and he is up at the hill fort. He always shouts before he swings, so listen for it.',
  hungry_cook: 'Eight of them, and you haven’t burnt a single one! You should have seen my first lot. Thank you, love. Here, take this, and eat something before you go up to that fort.',
  chiefs_end: 'You did it. I walked round the fort twice to make sure, and it is empty. The road to Mossbarrow is open again. They could do with your help over there, because something big has been trampling their crops.'
}).forEach(([id, line]) => { if (D.QM[id]) D.QM[id].thanks = line; });
/* A boss victory is felt in its town: a villager speaks on the victory card, townsfolk return to the scenes, and a
   later note on the door remembers it (touches.js). [speaker, on the day, a note some time later] */
D.BOSS_VOICES = {
  grubnash: ['Elder Peg', 'Listen to that, pet. That’s nobody shouting. I’d forgotten we had sheep.', 'Orrin’s hung the war-horn over the inn door with a card under it. The card says do not blow. It’s been blown nine times.'],
  oldtusk: ['Granny Bramble', 'They’ve gone straight back out to plant, dear. I’m doing pumpkins. Mrs Cobb says it’s too late for pumpkins, so I’m doing two rows.', 'There’s a sack of turnips on your step, dear. It’s from the farmers. They’re the ones he sat on, but they’re fine if you peel them.'],
  barnacle: ['Harbourmaster Ilsa', 'They rang every bell in the bay at noon, for six minutes without a break. I normally stop them after one.', 'Forty-one boats went out this morning and all forty-one came back. It’s so loud down here that I’ve had to do the book in the cupboard.'],
  frostmaw: ['Captain Hrod', 'The first cart has come through the pass, and the drivers have painted your name on the side of it. I have asked them not to do both sides.', 'I have sent you a mug. It is dwarf-made. If you find it heavy, that is correct.'],
  morwenna: ['Nan Poole', 'They’re all quiet, love. I did my round and nobody wanted anything. I didn’t know what to do with myself, so I washed the lamps.', 'I put some marsh-lilies in round her hut. Morwenna’s. They’ve come up already, she’d have been cross about that.'],
  pyrrhax: ['Warden Ignis', 'We can put banners up again. He’d burned the lot, so I’m sewing, and I can’t sew. I’ve asked for more thimbles.', 'The new banners came. One of them’s got you on it, on a horse. Do you ride? I said I wasn’t sure.'],
  zephyrion: ['Abbot Tull', 'The bridges are holding. Who do you think went over first? It was the cook. Isn’t that good?', 'They’ve named the new bridge after you. There are three ways of spelling you, it turns out. Which one do you like?'],
  hollowking: ['The Last Herald', 'It’s empty, the chair. I did look. The bells are going home, and you’ve already told them all about it, or you’re about to. They ask you to tell it again.', 'They all rang today, at noon. I counted eight. I was early, so I waited, and then I counted them again.']
};
const destinations = { boss: 'Defeat Grubnash', house: 'Build my first home', well: D.PROJECTS.well.name, inn: D.PROJECTS.inn.name, village: 'Restore Withy Green' };
const nextVillageProject = () => { const open = DQ.projectsForTown('willowbrook').map(([id]) => id).filter(id => !S().projects[id]); return open.find(id => !projectStep(id).blocked) || open[0]; };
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
/* The step that gets a material now, or null while there is nothing to do for it: its skill is not learned, its level or
   town not reached, or it only has to finish growing. Home pressed "Catch raw carp" at Fishing 4 and "Get potato" at a
   planted field before this (24 Dec 2026, docs/evidence-2026-12.md). n is how many are wanted, gap how many are missing. */
/* the next thing to do towards a skill that opens by doing, or null while only a level, a town or a tool is left */
const learnStep = (sk, depth) => {
  const left = DQ.actionProgress(sk).filter(r => r.have < r.need || r.kind === 'consumed'), open = left.filter(r => r.kind !== 'consumed'), to = `, to learn ${D.SK[sk].name}.`, tally = r => `${fmt(Math.min(r.have, r.need))} / ${fmt(r.need)} `;
  for (const r of open) {
    if (r.stat === 'chop') return task('Gather timber', `${tally(r)}logs chopped${to}`, 'wood', 'normal');
    if (r.stat === 'catch' && DQ.skillUnlocked('fishing')) return task('Catch shrimp', `${tally(r)}fish caught${to}`, 'fish', 'shrimp');
    if (r.item && !r.item.startsWith('tool_') && !r.item.startsWith('boat_')) { const now = workFor(r.item, r.need, r.need - r.have, depth + 1, `${tally(r)}${D.ITEMS[r.item].name.toLowerCase()}${to}`); if (now) return now; }
  }
  const seed = !open.length && left.find(r => r.item && r.item.startsWith('seed_')); if (!seed || !UI.DO.tasteplant) return null;
  const name = D.ITEMS[seed.item].name.toLowerCase();
  if (seed.have >= seed.need) return { ...step(`Plant your ${name}`, `Planting ${name} opens ${D.SK[sk].name}.`, 'tasteplant', seed.item.slice(5)), label: `Plant ${name}` };
  return (D.SHOPS[S().town] || []).includes(seed.item) && S().coins >= DQ.buyPrice(seed.item) ? step(`Buy ${name}`, `${tally(seed)}${name}${to}`, 'journeysupply', seed.item, '10') : null;
};
const workFor = (item, n, gap, depth = 0, why = '') => {
  const it = D.ITEMS[item], name = it.name.toLowerCase(), detail = why || `${fmt(n - gap)} / ${fmt(n)} ${name} ready.`;
  if (item === 'log_normal') return task('Gather timber', why || `${fmt(DQ.have(item))} / ${fmt(n)} logs ready.`, 'wood', 'normal');
  const { ok, src } = DQ.sourceReach(item); if (!src) return null;
  if (!ok) { /* a recipe that only waits for an ingredient never held yet: that ingredient is the step (copper ore for a bronze bar) */
    if (depth > 2) return null;
    if (src.skill && D.SK[src.skill] && D.SK[src.skill].actionReq && !DQ.skillUnlocked(src.skill)) return learnStep(src.skill, depth);
    const r = src.kind === 'recipe' && D.RECIPES[src.id]; if (!r || !DQ.skillUnlocked(r.skill) || DQ.lvl(r.skill) < DQ.recipeLvl(r) || (DQ.recipeGate && DQ.recipeGate(r))) return null;
    for (const [k, c] of Object.entries(r.in)) { if (DQ.itemDiscovered(k)) continue; const want = c * Math.ceil(gap / (r.out[item] || 1)), got = DQ.have(k);
      const now = workFor(k, want, want - got, depth + 1, `${fmt(got)} / ${fmt(want)} ${D.ITEMS[k].name.toLowerCase()} for the ${name}.`); if (now) return now; }
    return null; }
  const sold = id => (D.SHOPS[S().town] || []).includes(id) && S().coins >= DQ.buyPrice(id), F = S().farm || {};
  /* it comes from another town you have reached: offered after everything there is to do here */
  const away = title => ({ ...step(`${title} in ${D.TOWN[src.town].name}`, detail, 'route', item), far: true });
  if (src.kind === 'farm') {
    const crop = item.replace(/^crop_/, ''), seed = 'seed_' + crop, plots = F.plots || [], can = UI.DO.tasteplant && UI.DO.tasteharvest;
    if (!can) return step(`Grow ${name}`, detail, 'route', item);
    if (plots.some(p => p.crop === crop && DQ.plotRipe(p))) return { ...step(`Harvest your ${name} crop`, detail, 'tasteharvest'), label: 'Harvest the crop' };
    if (plots.some(p => p.crop === crop) || !plots.some(p => !p.crop)) return null; /* growing, or no plot free */
    if (DQ.have(seed) > 0) return { ...step(`Plant ${name} seeds`, detail, 'tasteplant', crop), label: 'Plant the seeds' };
    return sold(seed) ? step(`Buy ${name} seeds`, detail, 'journeysupply', seed) : null;
  }
  if (src.kind === 'animal') {
    const animal = D.ANIMALS.find(a => a.prod === item), mine = (F.animals || []).filter(a => a.id === animal.id);
    if (mine.some(a => a.stored)) return { ...step(`Collect your ${name}`, detail, 'collectall'), label: `Collect ${name}` };
    return !mine.length && S().coins >= animal.price && (F.animals || []).length < DQ.penSlots() ? step(`Buy a ${animal.name.toLowerCase()} for ${name}`, detail, 'route', item) : null;
  }
  if (src.kind === 'shop') return sold(item) ? step(`Buy ${name}`, detail, 'journeysupply', item, gap >= 10 ? '10' : '1') : src.town !== S().town && S().coins >= DQ.buyPrice(item) ? away(`Buy ${name}`) : null;
  if (src.kind === 'fight') return D.MON[src.id].town === S().town ? task(`Hunt for ${name}`, detail, 'fight', src.id) : away(`Hunt for ${name}`);
  if (src.kind === 'recipe') {
    const r = D.RECIPES[src.id], per = r.out[item] || 1, batches = Math.ceil(gap / per), make = task(`${DQ.findVerb(item)} ${name}`, detail, 'recipe', r.id);
    /* everything for the whole amount first, so the step does not flip with every piece made; one already being made carries on */
    const short = Object.entries(r.in).filter(([k, c]) => DQ.have(k) < c * batches);
    if (!short.length || (DQ.canMake(r) && DQ.act && DQ.act.kind === 'recipe' && DQ.act.id === r.id)) return DQ.canMake(r) ? make : null;
    if (depth < 3) for (const [k, c] of short) { const want = c * batches, got = DQ.have(k);
      const now = workFor(k, want, want - got, depth + 1, `${fmt(got)} / ${fmt(want)} ${D.ITEMS[k].name.toLowerCase()} for the ${name}.`); if (now) return now; }
    return DQ.canMake(r) ? make : null;
  }
  if (['fish', 'wood', 'mine', 'thieve'].includes(src.kind)) return task(`${DQ.findVerb(item)} ${name}`, detail, src.kind, src.id);
  return step(`${DQ.findVerb(item)} ${name}`, detail, 'route', item);
};
const projectStep = id => DQ.journeyNext(id);
/* the closest restoration here with something to do for it now, or undefined */
DQ.workableRestoration = () => openRestorations().find(id => !projectStep(id).blocked);
DQ.journeyNext = (id = S().journey || 'boss') => {
  if (id === 'village') { const v = nextVillageProject(), next = v && DQ.journeyNext(v); return v ? next.blocked ? DQ.journeyNext('boss') : next : step('Withy Green is restored', 'Every project here is finished. The buildings’ bonuses are yours for good.', 'go', 'projects'); }
  if (D.PROJECTS[id]) {
    const project = D.PROJECTS[id];
    if (S().projects[id]) return step('Project complete', project.story + ' ' + project.reward, 'go', 'map');
    if (S().town !== project.town) return step('Return to '+D.TOWN[project.town].name, 'Hand the materials over there.', 'journeytravel', project.town);
    const shortfall = DQ.projectShortfall(id);
    if (!shortfall.length) return step('Finish the restoration', project.reward + ' Hand over the last materials.', 'projectfinish', id);
    if (id === 'inn' && shortfall.some(([item]) => item === 'shrimp')) {
      if (!DQ.skillUnlocked('cooking')) return (S().stats.catch || 0) < 5 ? task('Learn Cooking', `Catch five fish and chop five logs for a cooking fire. ${DQ.unlockHow('cooking')}.`, 'fish', 'shrimp') : task('Learn Cooking', `Chop logs for a cooking fire. ${DQ.unlockHow('cooking')}.`, 'wood', 'normal');
      if (!DQ.have('raw_shrimp')) return task('Catch shrimp for the inn', 'The inn still needs '+DQ.projectNeed(id).shrimp+' cooked shrimp. Gather raw shrimp first.', 'fish', 'shrimp');
      return task('Cook for the inn', fmt(DQ.have('shrimp')) + ' / '+DQ.projectNeed(id).shrimp+' cooked shrimp ready. Some may burn.', 'recipe', 'cook_shrimp');
    }
    /* the first missing material, routed to where it comes from */
    const need = DQ.projectNeed(id);
    const missing = shortfall.filter(([item]) => item !== 'coins');
    let far = null;
    for (const [item, gap] of missing) { const now = workFor(item, need[item], gap); if (now && !now.far) return now; far = far || now; }
    if (far) return far;
    if (missing.length) {
      /* nothing it lacks can be got now: the first one is still named for a player who asks, and Home offers something else */
      const [item, gap] = missing[0], it = D.ITEMS[item], src = DQ.sourceOf(item), lock = (DQ.sourceReach(item) || {}).lock;
      return Object.assign(step(lock ? lock : `${it.name}: nothing to do yet`, `${fmt(need[item] - gap)} / ${fmt(need[item])} ${it.name.toLowerCase()} ready.`, src ? 'route' : 'go', src ? item : 'character'), { blocked: true });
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
    return step('Buy your cottage', 'You have the level, coins and materials.', 'go', 'house');
  }
  const bossQuest = D.QUESTS.find(q => q.obj.some(o => o.ev === 'boss' && o.key === 'grubnash'));
  if (bossQuest && DQ.questState(bossQuest) === 'ready') return step('Claim your reward', `${bossQuest.giver} is waiting to thank you.`, 'qclaim', bossQuest.id);
  if (S().towns.willowbrook.boss) return DQ.regionNext();
  if (S().town !== 'willowbrook') return step('Return to Withy Green', 'Grubnash is still out past the last fence.', 'journeytravel', 'willowbrook');
  const first = D.QM.first_steps, firstState = DQ.questState(first);
  if (firstState === 'new') return step('Meet Elder Peg', 'Goblins broke the well. Elder Peg needs food and timber.', 'qstart', first.id);
  if (firstState === 'ready') return step('Claim First Steps', 'Collect your XP and coins from Elder Peg. Her broken well is waiting on timber, and Grubnash is still up at the fort.', 'qclaim', first.id);
  if (firstState === 'active') {
    const p = S().q[first.id], index = first.obj.findIndex((o, i) => DQ.objProg(first, p, i) < o.n);
    if (index >= 0) return index === 0 ? task('Catch five shrimp', 'First Steps: 5 shrimp and 5 logs.', 'fish', 'shrimp') : task('Chop five logs', 'First Steps: 5 logs for the well.', 'wood', 'normal');
  }
  if (bossQuest && DQ.questState(bossQuest) === 'new') return step(`Accept “${bossQuest.name}”`, `${bossQuest.giver} asks you to beat Grubnash. Accept the quest first so the win counts.`, 'qstart', bossQuest.id);
  if (!DQ.skillUnlocked('cooking')) return (S().stats.catch || 0) < 5 ? task('Learn Cooking', 'Catch five fish and chop five logs to learn Cooking.', 'fish', 'shrimp') : task('Learn Cooking', 'Chop five logs for a cooking fire, then cook your catch.', 'wood', 'normal');
  const food = DQ.foods().reduce((n, id) => n + DQ.have(id) * D.ITEMS[id].heal, 0), req = D.MON.grubnash.boss.req;
  /* never send a beginner to fight with nothing to eat: mudlings swing back, and a knock-out ends the session's training */
  if (DQ.combatLvl() < req && food < DQ.maxHp()) return DQ.have('raw_shrimp') >= 12 || (DQ.act && DQ.act.kind === 'recipe' && DQ.have('raw_shrimp') > 0)
    ? task('Cook food for training', `Cook your ${fmt(DQ.have('raw_shrimp'))} raw shrimp before training.`, 'recipe', 'cook_shrimp')
    : task('Catch shrimp to cook', 'Catch and cook about 12 shrimp before training.', 'fish', 'shrimp');
  /* an idle beginner keeps the starting focus (Strength) forever; point at the skill that is falling behind */
  if (false /* 4 Dec 2026: every fight trains Defence, so there is no focus to switch */ && DQ.combatLvl() < req && DQ.weaponStyle() === 'melee') {
    const sk = ['melee', 'defence'].map(k => [k, DQ.lvl(k)]).sort((a, b) => a[1] - b[1]), [low, lv] = sk[0], top = sk[sk.length - 1][1];
    const want = { melee: 'aggressive', defence: 'defensive' }[low];
    if (top - lv >= 3 && S().style.melee !== want) return step(`Train ${D.SK[low].name} for Grubnash`, `Combat ${DQ.combatLvl()} / ${req}. ${D.SK[low].name} ${lv} trails ${D.SK[sk[sk.length - 1][0]].name} ${top}: ${low === 'defence' ? 'more damage taken' : 'more misses, smaller hits'}. This switches focus and fights mudlings.`, 'journeytrain', want, 'mudling');
  }
  /* the forge detour (owner, 20 Dec 2026, polish sweep step 3): from Combat 5, before more mudlings, Brannoc's pickaxe,
     The Cold Forge, enough smelting for Smithing 3 and a bronze helm the hero made, worn before the first try */
  const forge = DQ.combatLvl() < req && DQ.forgeStep(req);
  if (forge) return forge;
  if (DQ.combatLvl() < req) return task('Train for Grubnash', 'Combat ' + DQ.combatLvl() + ' / ' + req + '. Every mudling you beat raises your Combat level.' + (food < DQ.maxHp() ? ' Cook a little food on the way.' : ''), 'fight', 'mudling');
  /* Ready by level: let the battle forecast decide what, if anything, is missing. */
  const f = DQ.bossForecast ? DQ.bossForecast('grubnash') : null;
  if (f && f.winRate >= .75) return task('Challenge Grubnash', `Your odds: about ${Math.round(f.winRate * 100)}% wins with the gear and food you have now.`, 'fight', 'grubnash');
  /* not ready yet: the helm the hero can make comes before anything to buy */
  const forgeLate = DQ.forgeStep(req);
  if (forgeLate) return forgeLate;
  /* the most useful concrete step from the real save: rest, armour you own or can afford, his weakness, food */
  const prep = DQ.prepAdvice ? DQ.prepAdvice('grubnash', f).filter(x => x.key !== 'food' && x.key !== 'level' && x.actionable!==false && !autoSets(x)) : [];
  if (prep[0]?.key === 'rest') return restStep(prep[0]);
  if (prep.length && (prep[0].preparing || prep[0].afford !== false)) return step(prep[0].title, `${f ? `Your odds: about ${Math.round(f.winRate * 100)}% wins. ` : ''}${prep[0].text}`, prep[0].action || 'go', prep[0].a || 'combat');
  const provisions = DQ.prepAdvice ? DQ.prepAdvice('grubnash', f).find(x => x.key === 'food') : null;
  if (provisions) return provisionsStep(provisions, f);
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
  if (!S().equip.head && DQ.have(helm) > 0) return step('Wear your bronze helm', 'Put the helm on before you fight Grubnash.', 'equip', helm);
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
  if (ps === 'active') return objStep(pick, `${pick.giver}’s spare pickaxe is yours for finishing the job.`);
  if (ps === 'ready') return step('Collect your pickaxe', `${pick.giver} has the pickaxe ready. Mining opens with it.`, 'qclaim', pick.id);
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
      return task('Smelt bronze bars', `Smithing ${lv} / ${r.lvl} for the helm. Every bar counts towards that level.`, 'recipe', 'smelt_bronze');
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
DQ.countName = (n, name) => n > 1 && !/(ore|wheat|starfruit|flax|wool|down|timber|cloth|leather|hide|sand|clay|coal|dust|resin|sap|thatch|straw|glass|stone|silk|tallow|wax|oil|ivory|bone|fur|mash|meat|game|beef|pork|mutton|venison|tuna|milk|cheese|honey|bait|fish|shrimp|stew|bread|shortbread|porridge|trout|salmon|carp|pike|perch|bream|mackerel|char|grayling)$/i.test(name) ? DQ.plural(name) : name;
DQ.plural = n => /goose$/i.test(n) ? n.slice(0, -5) + 'geese' : /(ch|sh|x|ss|ato)$/i.test(n) ? n + 'es' : /wolf$/i.test(n) ? n.slice(0, -1) + 'ves' : /[^aeiou]y$/i.test(n) ? n.slice(0, -1) + 'ies' : /s$/.test(n) ? n : n + 's';
DQ.regionBoss = () => { for (const t of D.TOWNS) { const b = D.MON[t.boss]; if (b && !(S().towns[t.id] && S().towns[t.id].boss)) return b; } return null; };
DQ.regionNext = () => {
  const b = DQ.regionBoss(); if (!b) return DQ.lateStep() || Object.assign(step('Every boss is beaten', 'Put the kettle on. There’s still plenty to do.', 'go', 'bestiary'), { label: 'Open the field guide' });
  const town = D.TOWN[b.town], short = b.boss.short || b.name, bq = D.QUESTS.find(q => q.obj.some(o => o.ev === 'boss' && o.key === b.id));
  if (S().town !== b.town) return step(`Travel to ${town.name}`, `${short} is the next challenge on the road.`, 'journeytravel', b.town);
  if (bq && DQ.questState(bq) === 'ready') return step('Claim your reward', `${bq.giver} is waiting to thank you.`, 'qclaim', bq.id);
  if (bq && DQ.questState(bq) === 'new') return step(`Accept “${bq.name}”`, `${bq.giver} asks you to beat ${short}. Accept the quest first so the win counts.`, 'qstart', bq.id);
  const req = b.boss.req;
  if (DQ.combatLvl() < req) { const fs = DQ.foodStep && DQ.foodStep(`Training here hits back harder than mudlings.`); if (fs) return fs; }
  const targets = D.MONLIST.filter(m => m.town === b.town && !m.boss && !m.mini && !m.hl && !m.tower);
  const trainingLevel = b.id === 'oldtusk' ? Math.min(16, DQ.combatLvl()) : DQ.combatLvl() + 2;
  const candidate = targets.filter(m => m.cl <= trainingLevel).sort((a, c) => c.cl - a.cl)[0] || targets[0];
  const train = detail => task(`Train for ${short}`, `${detail}${candidate ? ` Fight ${DQ.plural(candidate.name).toLowerCase()} to raise your Combat level.` : ''}`, 'fight', candidate?.id || b.id);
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
  if (tip?.key === 'food') return provisionsStep(tip);
  if (tip?.key === 'rest') return restStep(tip);
  if (tip) return step(tip.title, `${f ? `Your odds: about ${Math.round(f.winRate * 100)}% wins. ` : ''}${tip.text}`, tip.action, tip.a);
  const food = DQ.foodStep?.(`Bring enough food to train for ${short}.`);
  return food || train('A bit more practice first. The boss preview shows what counters the boss, and your max hit.');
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
  DQ.notify({ kind: 'quest', page: 'projects', key: 'project:' + id, title: project.name, text: project.story + ' ' + project.reward + (voice ? ` ${voice[0]}: “${voice[1]}”` : '') + DQ.townSpecAsk(project.town), icon: 'house', sound: 'restore' });
  DQ.emit('project', id);
  DQ.save(); return true;
}
const proceedsInterval = 5 * 60000;
DQ.villageProceeds = (now = Date.now()) => S().villageProceedsAt ?
  Math.max(0, Math.floor((now - S().villageProceedsAt) / proceedsInterval)) : 0;
const pinButton = (id, small) => { const on = S().pinnedProject === id, word = on ? 'Unpin project' : 'Pin project';
  return small ? `<button class="btn sm icon-only project-pin-btn" data-do="pinproject" data-a="${id}" aria-pressed="${on}" aria-label="${word}" data-tip="text:${word}">${ico('pin')}</button>`
    : `<button class="btn sm" data-do="pinproject" data-a="${id}" aria-pressed="${on}">${ico('pin')}${word}</button>`; };
UI.projectPinHtml = () => {
  const id = S().pinnedProject, project = D.PROJECTS[id];
  if (!project || (UI.view === 'projects' && project.town === S().town && (UI.tab.projectChoice || DQ.projectsForTown(S().town)[0]?.[0]) === id) || (UI.view === 'overview' && S().journey === id)) return '';
  const done = S().projects[id];
  return `<div class="project-pin" role="group" aria-label="Pinned village project"><button class="project-pin-open" data-do="openproject" data-a="${id}">${ico('pin')}<span><b>${esc(project.name)}</b><small>${done ? '✓ Restored, benefit active' : Object.keys(project.cost).map(item=>`<span data-b="projectneed:${id}:${item}"></span>`).join(', ')}</small></span></button><button class="btn sm project-pin-next" data-do="projectnext" data-a="${id}" data-b="projectaction:${id}"></button><button class="iconb sm" data-do="pinproject" data-a="${id}" aria-label="Unpin village project">${ico('close')}</button></div>`;
};
UI.B.projectneed = (el, id, item) => {
  const required = D.PROJECTS[id].cost[item], got = given(id)[item] || 0, held = got + (item === 'coins' ? S().coins : DQ.have(item));
  const label = item === 'coins' ? 'coins' : item === 'log_normal' ? 'logs' : item === 'shrimp' ? 'shrimp' : D.ITEMS[item].name.toLowerCase();
  UI.set(el, `${Math.min(held, required)}/${required} ${label}`); el.classList.toggle('ok', held >= required);
};
UI.B.projectaction = (el, id) => UI.set(el, S().projects[id] ? 'View village' : DQ.journeyNext(id).title);
/* How you will know the next step is done, and when it is a good moment to stop: shown under the one action that leads Home */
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
    const nb = DQ.regionBoss(), detail = goal === 'boss' ? `${t.name} is defeated.${nextTown ? ` ${nextTown.name} is now open.` : ''}` : goal === 'house' ? 'Your cottage is yours. Rooms and fittings add lasting bonuses.' : goal === 'village' ? 'Every Withy Green project is finished, and you keep the buildings’ bonuses.' : `${D.PROJECTS[goal].name} is complete. ${D.PROJECTS[goal].reward}`;
    const primary = claim ? `<button class="btn primary" data-do="qclaim" data-a="${bq.id}">Claim reward</button>` : goal === 'boss' && nb ? `<button class="btn primary" data-do="destination" data-a="boss">Next goal: defeat ${esc(nb.boss.short || nb.name)}</button>` : '';
    return `<section class="panel journey goal-done"><div class="phead"><div><span class="k">Goal complete</span><h2>${ico('check')} ${esc(label)}</h2></div></div>
      <p class="journey-why">${esc(detail)}</p>
      <div class="btnrow wrap">${primary}${nextTown && !claim && S().town !== nextTown.id ? `<button class="btn" data-do="journeytravel" data-a="${nextTown.id}">Travel to ${esc(nextTown.name)}</button>` : ''}<button class="btn" data-do="choosegoal">Choose another goal</button></div>
      ${(g => g.length ? `<div class="also-goals"><span class="k">Also worth doing</span><ul>${g.map(x => `<li><small>${esc(x.span)}</small><button class="linkish" data-do="${x.action}" data-a="${x.a}"${x.tip ? ` data-tip="text:${esc(x.tip)}"` : ''}>${esc(x.text)}</button></li>`).join('')}</ul></div>` : '')(DQ.optionalGoals ? DQ.optionalGoals() : [])}</section>`;
  }
  /* the next step is Home's and quest progress is the quest row's (owner, 22 Dec 2026: one home for each thing), so this
     keeps only the goal you chose, how to change it and what else is worth doing */
  const also = fresh() ? [] : DQ.optionalGoals();
  return `<section class="panel journey"><div class="phead"><div><span class="k">Your goal</span><h2>${esc(label)}</h2></div><div class="btnrow">${D.PROJECTS[S().journey] ? pinButton(S().journey) : ''}<button class="btn sm" data-do="choosegoal">Change goal</button></div></div>
    ${also.length ? `<div class="also-goals"><span class="k">Also worth doing</span><ul>${also.map(x => `<li><small>${esc(x.span)}</small><button class="linkish" data-do="${x.action}" data-a="${x.a}"${x.tip ? ` data-tip="text:${esc(x.tip)}"` : ''}>${esc(x.text)}</button></li>`).join('')}</ul></div>` : ''}</section>`;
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
    return `<button class="site-spot ${sp.X < 30 ? 'at-left ' : ''}ps-${ps} ${ps === 'ready' ? 'deliver-ready' : ''} st${st} ${sp.id === id ? 'on' : ''}" style="left:${((sp.X - 5) / W * 100).toFixed(3)}%;top:${((sp.Y - 6) / H * 100).toFixed(3)}%;width:${(42 / W * 100).toFixed(3)}%;height:${(42 / H * 100).toFixed(3)}%" data-do="projectpick" data-a="${sp.id}" aria-pressed="${sp.id === id}" aria-label="${esc(p.name)}: ${esc(lab)}${give && ps !== 'done' ? '. You can give ' + esc(give) : ''}" data-tipcard="site:${sp.id}" data-tip="text:${esc(p.name)}: ${esc(lab)}${give && ps !== 'done' ? ': you can give ' + esc(give) : ''}"><span class="site-mark">${siteMarkArt(sp.id, ps, ic)}<span class="sm-t">${esc(SITE_WORD[ps] || lab)}</span></span></button>`; }).join('') : '';
  const states = ['needs', 'can', 'ready', 'done'].map(k => ({ k, n: entries.filter(([key]) => DQ.projectState(key) === k).length }));
  /* each count is a button (owner, 6 Dec 2026: "the needs and finished areas should be clickable"): it selects the
     next site in that state after the one shown, so repeated clicks walk through them */
  const order = entries.map(([k]) => k), nextIn = k => { const of = order.filter(x => DQ.projectState(x) === k); return of[(of.indexOf(id) + 1) % of.length] || of[0]; };
  const legend = `<div class="site-legend" role="group" aria-label="Sites by what each one needs">${states.map(({ k, n }) => `<button class="sl ps-${k}" ${n ? `data-do="projectpick" data-a="${nextIn(k)}"` : 'disabled'} aria-label="${n} ${esc(DQ.PROJECT_STATE[k][0].toLowerCase())}${n ? ': show ' + (n > 1 ? 'the next site' : 'the site') : ''}" data-tip="text:${esc(DQ.PROJECT_STATE[k][0])}${n ? '. Click to show ' + (n > 1 ? 'the next site' : 'the site') : ''}"><span class="sl-sign">${esc(SITE_WORD[k])}</span><b>${n}</b></button>`).join('')}</div>`;
  const now = DQ.projectState(id), nowGive = DQ.contributionText(id);
  const shortfall = DQ.projectShortfall(id);
  const [missing, count] = shortfall.find(([item]) => item !== 'coins') || shortfall[0] || [];
  /* Kept short (owner, 6 Dec 2026: "It just needs to say a bit about the building's restoration, show the things it
     needs and that's it"): one line of story, one of benefit, then a row per thing it still needs. */
  const siteNow = `<small class="site-now ps-${done ? 'done' : now}">${esc(D.TOWN[town].name)}: ${esc(DQ.PROJECT_STATE[done ? 'done' : now][0])}</small>`;
  const gain = String(done ? DQ.projectGain(id) : project.reward || '').split(/(?<=\.)\s/)[0];
  const story = `<p class="proj-story">${esc(done ? project.story : D.PROJECT_NOW[id] || '')}</p>${gain ? `<p class="proj-benefit">${ico(done ? 'check' : 'star')}${esc(gain)}</p>` : ''}${done && voice ? `<p class="villager-line"><b>${esc(voice[0])}:</b> “${esc(voice[1])}”</p>` : ''}`;
  const lines = done ? '' : `<div class="proj-lines" aria-label="What this building needs">${Object.entries(project.cost).map(([material, n]) => {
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
    const tip = left ? ` data-tip="text:${got ? `${fmt(got)} delivered, ${fmt(have)} in hand. ` : ''}${project.relic ? '' : `${esc(bundleLabel(id, material))}: the crew give you a loaf when everything’s in`}"` : '';
    return `<section class="proj-line project-bundle ${left ? '' : 'ok'}"${tip}><span class="proj-need">${names}</span><b class="proj-n ${n0 >= n ? 'good' : 'short'}">${left ? '' : '✓ '}${count}</b>${give ? `<button class="btn sm" data-do="projectgive" data-a="${id}|${give}" data-b="each" aria-label="${what}" data-tip="text:${what}">Deliver</button>` : ''}</section>`;
  }).join('')}</div>`;
  const actions = done ? '' : `<div class="btnrow project-actions">${canFinish ? `<button class="btn primary" data-do="projectfinish" data-a="${id}">Finish restoration</button>` : canGive ? `<button class="btn primary" data-do="projectgive" data-a="${id}" aria-label="Deliver what you have">Deliver what you have</button>` : `<button class="btn primary" data-do="projectnext" data-a="${id}">Work on this project</button>`}${UI.projectLabourHtml?.(id) || ''}</div>`;
  return `<div class="village-projects"><section class="panel town-projects village-map"><div class="phead"><h2>${esc(D.TOWN[town].name)}</h2></div>
      <div class="village-pan"><div class="village-scene">${UI.scene(town, '', (DQ.sceneK && DQ.sceneK.village) || 2)}${spots}</div></div>${legend}
      ${S().villageProceedsAt && DQ.villageProceeds() ? `<button class="btn sm" data-do="villageproceeds">Collect the town’s takings: ${fmt(DQ.villageProceeds())} coins</button>` : ''}
      ${changes.length ? `<div class="village-changes">${changes.map(q=>`<p class="village-change">✓ ${esc(D.QM[q].name)}. ${esc(DQ.questImpact(q))}</p>`).join('')}</div>` : ''}</section>
    <section class="panel project-card ${done ? 'done' : ''}"><div class="phead"><div>${siteNow}<h2>${esc(project.name)}</h2></div>${pinButton(id, true)}</div>
      <div class="project-detail">${story}${lines}</div>${actions}${done && UI.joineryLine ? UI.joineryLine(id) : ''}
    </section></div>`;
};

UI.homeSections.unshift(UI.journeyPanel); /* the one primary objective leads Home */
UI.V.projects = () => UI.projectsPanel();
DQ.destLabel = id => destLabel(id);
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
    if (sum) UI.render(false); }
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
    DQ.startQuest('first_steps'); DQ.questTaken('first_steps');
  }
  return r;
};

/* the fish that cooks into the most healing and can be caught here at your Fishing level, and the cooking recipe that
   heals most with what is in the pack now */
DQ.bestFishHere = () => Object.values(D.RECIPES).filter(r => r.skill === 'cooking' && r.lvl <= DQ.lvl('cooking') && Object.keys(r.in || {}).length === 1).map(r => {
    const raw = Object.keys(r.in)[0], out = Object.keys(r.out)[0], node = (D.NODES.fish || []).find(n => n.item === raw && n.lvl <= DQ.lvl('fishing') && DQ.nodeHere(n));
    return node && D.ITEMS[out] && D.ITEMS[out].heal ? { r, raw, out, node, heal: D.ITEMS[out].heal } : null; }).filter(Boolean).sort((a, b) => b.heal - a.heal)[0] || null;
/* Food for a boss: the dish that heals most, cooked now, unless a better fish bites here (it used to cook whatever came
   first and then send everyone for shrimp; the defaults run met Frostmaw with sardines: 17% against 96% with salmon) */
const provisionsStep = (tip, f) => {
  const recipe = DQ.bestCookNow(), fish = DQ.bestFishHere(), text = `${f ? `Your odds: about ${Math.round(f.winRate * 100)}% wins. ` : ''}${tip.text}`;
  if (recipe && (!fish || cookHeal(recipe) >= fish.heal)) return task(tip.title, text, 'recipe', recipe.id);
  if (fish) return DQ.have(fish.raw) >= D.BOSS_MEALS || (DQ.act && DQ.act.kind === 'recipe' && DQ.act.id === fish.r.id && DQ.have(fish.raw) > 0)
    ? task(tip.title, text, 'recipe', fish.r.id) : task(`Catch ${D.ITEMS[fish.raw].name.toLowerCase()} for your provisions`, text, 'fish', fish.node.id);
  return recipe ? task(tip.title, text, 'recipe', recipe.id) : task('Catch shrimp for your provisions', text, 'fish', 'shrimp');
};
/* low health heals outside a fight, so the step starts something useful meanwhile (26 Dec 2026: its button only opened the
   Fishing page, and nothing happened) */
const restStep = tip => task(tip.title, tip.text, 'fish', DQ.bestFishHere()?.node.id || 'shrimp');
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
