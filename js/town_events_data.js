/* Idlewick: the towns' great events, the words and numbers (owner, 28 Dec 2026: "Permanent", "All three", "After full
   restoration", "One new thing to do"; rules js/town_events.js, scenes js/town_event_art.js). A town with every building
   restored shows two small signs and then, a few hours on, something happens to it that stays: Withy Green gets a river, the
   hill behind Mossbarrow wakes up, a ship runs aground at Saltmere, two mammoths thaw out at Cold Edge, mushrooms the size
   of houses come up at Mucklefen, the mountain splits open at Smeltham, a whale moors at Highstairs and the old court comes
   back to the Hollow Crown for a ball. Each brings one new thing to do and no choices.
   Loaded before the engine's lists are read, so the eel is a fish like any other, the mushroom a tree and the crystal a
   rock: it is only that nobody can work at one, or is told of it, until its event has happened. */
(() => {
const Q = window.DQ, D = Q.data, HOUR = 3600000, MIN = 60000;
const E = D.TOWN_EVENTS = {
  /* how long after the last building: the first sign, the second, and the night itself (time away stops short of it) */
  sign: [20 * MIN, 100 * MIN], wait: 3 * HOUR, eve: 10 * MIN,
  order: ['willowbrook', 'mossbarrow', 'saltmere', 'ironpeak', 'gloomfen', 'emberfall', 'skyreach', 'hollow'],
  town: {
    willowbrook: { icon: 'fishing', col: '#5fa8d8', title: 'Withy Green has a river', name: 'The river', spot: 'The river', mark: 'river:card',
      news: 'It rained all night and the ditch came over the grass. It hasn’t gone back down. One cottage floated off, landed on an island and stayed there.',
      line: 'The ditch came up in the night and never went back down. The Tansleys’ cottage floated off with the Tansleys in it, and they say the view’s better from the island.',
      gives: 'There are withy eels in the river, and nowhere else.',
      signs: [['There’s water in the ditch', 'Old Brannoc: “The ditch at the bottom of the green has filled right up, and I only cleared it last month. I can’t work out where the water’s coming from.”'],
        ['The ditch is over its banks', 'Elder Peg: “There’s water on the grass past the washing line now, pet. I’ve moved the hens up the lane, to be on the safe side.”']] },
    mossbarrow: { icon: 'cooking', col: '#93ad58', title: 'The hill at Mossbarrow has woken up', name: 'The giant', spot: 'The giant', mark: 'giant:card',
      news: 'It’s a giant. He’s been asleep behind the hedge for four hundred years with sheep on his head, and he’d like something to eat.',
      line: 'He lay down behind the hedge for an hour, four hundred years ago. The sheep were on him when he woke up and he doesn’t like to move them.',
      gives: 'He asks for enormous meals, and pays with what he finds in his hill.',
      signs: [['The hill looks taller', 'Hunter Wynn: “The hill behind the hedge... was it that high yesterday? I only ask because I was counting the sheep on it.”'],
        ['The hill is snoring', 'Granny Bramble: “I put my ear to that hill this morning, dear, and it’s snoring. The goats won’t go near it.”']] },
    saltmere: { icon: 'sailing', col: '#d8a25a', title: 'A ship has run aground at Saltmere', name: 'The Good Intentions', spot: 'The Good Intentions', mark: 'ship:card',
      news: 'She came in on the storm and hit the rocks by the jetty. Everybody got off safely, and most of them have got back on again to hang up the washing.',
      line: 'She’s called the Good Intentions. She was bringing two hundred doors up the coast when the captain saw a light and steered for it. It was the lighthouse.',
      gives: 'There are five decks to search, a bit at a time.',
      signs: [['A lantern in the harbour', 'Harbourmaster Ilsa: “There’s a ship’s lantern floating by the jetty and it’s still lit. I’ve asked round every boat we have, and nobody’s missing one.”'],
        ['More things in the harbour', 'Harbourmaster Ilsa: “Two barrels, a crate and part of a mast have come in since breakfast. None of it’s on my list, and I’ve been through the list twice.”']] },
    ironpeak: { icon: 'farming', col: '#b98458', title: 'There are mammoths at Cold Edge', name: 'The mammoths', spot: 'The mammoths', mark: 'mammoth:card',
      news: 'The ice by the valley road melted all at once, and two mammoths and a calf walked out of it. They’ve found the warm pool and they won’t get out.',
      line: 'They were in the ice for ten thousand years and they came out wanting a bath. Smith Grotta knitted the calf a scarf. She says she didn’t.',
      gives: 'They like being combed, and you can keep the wool.',
      signs: [['There’s a tusk in the snow', 'Foreman Dagna: “Right. There’s a tusk sticking out of the snow by the valley road. Has anybody lost a tusk? No? Then nobody touches it till I’ve put a rope round it.”'],
        ['Something’s in the ice', 'Hearthkeeper Brunn: “Come and look at this! The ice has gone clear as a window, and there’s a great big hairy... hold on, that’s the soup boiling over. Go and look, though!”']] },
    gloomfen: { icon: 'woodcutting', col: '#8a6ad0', title: 'Giant mushrooms have come up at Mucklefen', name: 'The mushrooms', spot: 'The mushrooms', mark: 'mushroom:card',
      news: 'They came up in one night. The biggest is taller than the ferry house, and two families have already moved into it.',
      line: 'Nobody planted them. Boatwright Sorrel went to bed next to a shed and woke up next to a mushroom, and the shed was on top of it.',
      gives: 'You can cut the stalks for mushroom wood, and they grow back.',
      signs: [['Mushrooms by the boardwalk', 'Mother Alder: “There’s a ring of mushrooms come up by the boardwalk. Don’t eat one. If you’ve already eaten one, come and see me and bring a bucket.”'],
        ['The mushrooms are bigger', 'Boatwright Sorrel: “I’m sorry to bother you with it. Those mushrooms were up to my ankle at breakfast. I’ve just tied a boat to one.”']] },
    emberfall: { icon: 'mining', col: '#c98ae6', title: 'The mountain at Smeltham has split open', name: 'The split mountain', spot: 'The split mountain', mark: 'crystal:card',
      news: 'It went off like a dropped tray at four in the morning. The mountain’s open from top to bottom, and it’s full of crystal.',
      line: 'It was hollow the whole time. Quartermaster Bax has started counting the crystals. He’s up to nine hundred and he’s asked everybody to stop talking to him.',
      gives: 'You can mine the crystal, and nobody’s found the back of it.',
      signs: [['There’s a crack in the mountain', 'Dob the smith: “There’s a crack in the mountain, and it’s glowing! It isn’t the forge, I went and checked. Mind yourself if you go up and look.”'],
        ['The crack’s wider', 'Warden Ignis: “The crack’s twice as wide as it was yesterday, and bits are falling out of it. I’m worried about it. I’ve moved everybody who sleeps on that side of the wall.”']] },
    skyreach: { icon: 'sailing', col: '#7fb4dd', title: 'There’s a whale at Highstairs', name: 'The sky whale', spot: 'The sky whale', mark: 'whale:card',
      news: 'It came down out of the clouds and lay along the top of the peak. There’s a house on its back, with washing out.',
      line: 'It’s a sky whale, and it’s stopped here for a rest. The Pennywhistles have lived on its back for three generations, and they’ve let down a ladder.',
      gives: 'You can ride the whale. It goes out in the morning and comes back for its tea.',
      signs: [['There’s an odd cloud', 'Brother Aldous: “There’s a cloud... give me a moment... there’s a cloud by the top stair, and it’s going the wrong way. The others are going left. It’s leek soup today.”'],
        ['The cloud has a tail', 'Abbot Tull: “Have you ever seen a cloud with a tail? I’ve been watching one all morning, and I think it’s been watching me.”']] },
    hollow: { icon: 'thieving', col: '#93bce6', title: 'The old court has come back', name: 'The ball', spot: 'The ball', mark: 'ghost:card',
      news: 'All the candles lit themselves at midnight and the whole court walked in through the walls. They’re having the ball they never got round to.',
      line: 'They’ve been dead for a hundred years and they’ve still got all their jewellery on. None of them has noticed that the roof’s gone.',
      gives: 'Nobody at the ball is watching their pockets.',
      signs: [['Somebody’s laid the table', 'Hester: “Was it you who laid the long table? It’s set for forty. I’ve only got two people staying, and one of them’s in bed with a cold.”'],
        ['There’s music in the palace', 'The Last Herald: “I heard the band tuning up for the ball. That is, there was going to be a ball. It was a hundred years ago. I’m so sorry, but I did hear it.”']] }
  },
  /* ---------- the ship: one deck after another, down to the hold, which every tide fills again ---------- */
  ship: { id: 'search_ship', lvl: 20, town: 'saltmere',
    decks: [
      { id: 'deck', name: 'The main deck', need: 20, out: { string: 15 }, line: 'The wheel came off in your hands. It had been tied on with string.', keep: ['ship_wheel', 'Ship’s wheel', 'One of the handles is a spoon. They must have run out of handles.'] },
      { id: 'cabin', name: 'The captain’s cabin', need: 30, out: { feather: 32 }, line: 'The last page of the log says “Saw a light. Went to have a look.” There were two pillows on the bed and fourteen under it.', keep: ['ship_hat', 'Captain’s hat', 'It comes down over your ears. You asked who it belongs to and nobody would say.'] },
      { id: 'galley', name: 'The galley', need: 40, out: { ground_pepper: 6 }, line: 'Ninety tins of pears and no tin opener. The cook’s been using a sword.', keep: ['ship_pears', 'Tins of pears', 'Six of the ninety. You’ll need to find your own sword.'] },
      { id: 'bunks', name: 'The crew’s quarters', need: 50, out: { cloth: 2 }, line: 'Nine hammocks, nine blankets and eleven boots. Somebody had been keeping a crab in the twelfth.', keep: ['ship_hammock', 'Ship’s hammock', 'It’s comfortable once you’re in. Getting in takes a run-up.'] },
      { id: 'hold', name: 'The hold', need: 60, out: { plank_oak: 6 }, line: 'The doors are all down here, two hundred of them, stacked in the dark. You knocked on a few, just to be sure.', keep: ['ship_door', 'Spare door', 'There was a letter in the letterbox. It’s a bill for two hundred doors.'] }],
    done: 'The tide brings more doors up from under the hold every day, and the planks are good oak.' },
  /* ---------- the giant: something you can already cook, and a great deal of it ---------- */
  giant: { town: 'mossbarrow', least: 30, more: 5, most: 60, sleep: 3 * HOUR, pays: 1.15,
    keeps: { 1: ['giant_button', 'Giant’s button', 'It came off his coat when he sat up. It makes a good table.'], 4: ['giant_spoon', 'Giant’s spoon', 'It’s a shovel with a ribbon on. He told you which farmer, and he’s sorry.'], 8: ['giant_sock', 'Giant’s sock', 'He has another one somewhere. The cat was already in this one.'] },
    ask: ['Good morning. I’m Dodd. I’ve been asleep, and I think I’ve missed breakfast. Could you make me {n} {food}, please?', 'It’s Dodd again. I had a dream about {food}. Could I have {n}?', 'I can smell somebody’s oven. If it’s yours, would you make me {n} {food}?', 'The sheep say hello. Could you make me {n} {food}? I’ll chew more quietly this time.', 'Would {n} {food} be too many? I had to use my fingers to count, and I was careful.'],
    thanks: ['Thank you. That was very good. I found these under my elbow, and I’d like you to have them.', 'Thank you, that’s the best I’ve had in four hundred years. These were digging into my back.', 'I’m full, nearly. Take these. I’ve been lying on them.', 'That was lovely. Mind your head, I’m going to roll over. These came loose last time.'] }
};
/* ---------- the withy eel, its pie and the one with the collar ---------- */
const like = (from, over) => Object.assign(JSON.parse(JSON.stringify(from)), over), I = D.ITEMS;
I.raw_withyeel = like(I.raw_bream, { id: 'raw_withyeel', name: 'Raw withy eel', col: '#6b7444', val: 7, desc: 'It’s still arguing. It cooks into an eel pie.' });
I.rare_fish_withyeel = { id: 'rare_fish_withyeel', name: 'White eel in a collar', type: 'curio', ic: 'gem', col: '#f0c84a', val: 180, buy: 0, rare: true, desc: 'It has a brass collar with a name on it. The name’s worn off.', depthRare: 'fish:withyeel' };
I.eel_pie = like(I.mackerel_pie, { id: 'eel_pie', name: 'Eel pie', col: '#cc8840', val: 16, heal: 17, dish: { vessel: 'pie', fish: '#6b7444', crop: '#e0c070' } });
const eel = like(D.NODE['fish:flounder'], { id: 'withyeel', name: 'Withy eel', town: 'willowbrook', lvl: 28, xp: 66, t: 2550, item: 'raw_withyeel', col: '#6b7444', event: 'willowbrook' });
D.NODES.fish.push(eel); D.NODE['fish:withyeel'] = eel;
const add = r => { D.RECIPES[r.id] = r; (D.RLIST[r.skill] = D.RLIST[r.skill] || []).push(r); return r; };
add(like(D.RECIPES.cook_mackerel_pie, { id: 'cook_eel_pie', name: 'Eel pie', lvl: 29, xp: 107, in: { raw_withyeel: 1, crop_wheat: 1 }, out: { eel_pie: 1 }, event: 'willowbrook' }));
const sh = E.ship; add({ id: sh.id, skill: 'exploration', lvl: sh.lvl, name: 'The Good Intentions', tab: 'The ship', in: { bread: 1 }, out: { ...sh.decks[0].out }, t: 20000, xp: Math.round(20 * (6 + sh.lvl * .42)), ev: 'survey', cross: true, ship: true, event: 'saltmere', note: 'Search the ship one deck at a time.' });
/* ---------- Cold Edge: combing a mammoth (Farming's bench, but out in the snow; js/town_event_ui.js puts it there) ---------- */
const thing = (id, name, ic, col, val, desc, o = {}) => (I[id] = Object.assign({ id, name, ic, col, val, type: 'resource', buy: Math.ceil(val * 5), desc }, o));
thing('mammoth_wool', 'Mammoth wool', 'bit', '#955f3e', 18, 'Ten thousand years old and it’s barely been worn.', { type: 'produce' });
add({ id: 'proc_mammoth_wool', verb: 'Comb', skill: 'farming', tab: 'Mammoths', name: 'Mammoth wool', lvl: 50, xp: 72, t: 3000, in: { feed: 1 }, out: { mammoth_wool: 2 }, ev: 'process', event: 'ironpeak', act: 'Comb a mammoth', lead: 'A mammoth stands still for as long as there’s feed in front of it.', scene: { spec: 'comb', land: 'ironpeak', landKind: 'hunt', landKey: 'hunting', pic: 'mammoth', picName: 'A mammoth' } });
add({ id: 'craft_mammoth_cloth', skill: 'crafting', tab: 'Leather', name: 'Mammoth cloth', lvl: 44, xp: 86, t: 2800, in: { mammoth_wool: 2 }, out: { cloth: 3 }, ev: 'craft', event: 'ironpeak' });
/* ---------- Mucklefen: a mushroom is felled like a tree and sawn like one ---------- */
const spot = (kind, from, o) => { const n = like(D.NODE[kind + ':' + from], o); D.NODES[kind].push(n); D.NODE[kind + ':' + n.id] = n; return n; };
const curio = (kind, id, name, val, desc) => { const k = `rare_${kind}_${id}`; I[k] = { id: k, name, type: 'curio', ic: 'gem', col: '#f0c84a', val, buy: 0, rare: true, desc, depthRare: `${kind}:${id}` }; };
thing('log_mushroom', 'Mushroom wood', 'log', '#8a6ad0', 52, 'It’s as light as bread and it squeaks when you cut it.');
thing('plank_mushroom', 'Mushroom planks', 'plank', '#e2cfb4', 63, 'They’re soft underfoot. Furniture made of them never scrapes the floor.', { wood: 'mushroom' });
spot('wood', 'mangrove', { id: 'mushroom', name: 'House mushroom', lvl: 64, xp: 171, t: 3300, item: 'log_mushroom', col: '#8a6ad0', event: 'gloomfen' });
curio('wood', 'mushroom', 'Mushroom with a front door', 360, 'It has a door, two windows and a tiny doormat. Nobody answers.');
add(like(D.RECIPES.saw_yew, { id: 'saw_mushroom', name: 'Mushroom planks', lvl: 65, xp: 104, in: { log_mushroom: 1 }, out: { plank_mushroom: 1 }, event: 'gloomfen' }));
/* ---------- Smeltham: the crystal in the mountain ---------- */
thing('ore_crystal', 'Mountain crystal', 'ore', '#c98ae6', 131, 'It hums if you hold it up to your ear.');
spot('mine', 'obsidian', { id: 'crystal', name: 'Mountain crystal', lvl: 74, xp: 122, t: 3950, item: 'ore_crystal', col: '#c98ae6', event: 'emberfall' });
curio('mine', 'crystal', 'Crystal with a snail in it', 410, 'The snail’s fine. It looks round at you when you turn the crystal over.');
thing('crystal_charm', 'Crystal charm', 'amulet', '#c98ae6', 534, undefined, { type: 'gear', slot: 'amulet', b: {}, charm: { skill: 'enchanting', xp: .07 }, sub: '+7% XP in Enchanting while worn' }); delete I.crystal_charm.desc;
add(like(D.RECIPES.craft_obsidian_charm, { id: 'craft_crystal_charm', name: 'Crystal charm', lvl: 76, xp: 152, in: { ore_crystal: 3, string: 1 }, out: { crystal_charm: 1 }, event: 'emberfall' }));
/* ---------- Highstairs: a ride on the whale. It is a voyage, but no ship of yours goes there, so it is kept out of D.VOYAGES ---------- */
thing('whale_plum', 'Whaleback plums', 'food', '#8a4f9e', 60, 'They grow on the whale’s back, about where you’d put a saddle.', { type: 'produce' });
D.VOYAGE.whale = { id: 'whale', name: 'The sky whale', lvl: 84, boat: 0, xp: 3220, t: 78000, coins: [700, 1400], loot: [['whale_plum', [3, 6], .9], ['raw_skyfin', [3, 6], .7], ['gem_diamond', [1, 1], .25]], blurb: 'It goes out over the clouds and round the back of the moon, and it stops for anybody who waves.', event: 'skyreach' };
curio('sail', 'whale', 'Whale’s other hat', 460, 'It was behind the chimney. The Pennywhistles say the whale has a better one for Sundays.');
Object.assign(I.whale_crumble = like(I.eel_pie, { id: 'whale_crumble', name: 'Whaleback crumble', col: '#b06a4a', val: 262, heal: 30 }), { buy: 655, desc: 'Plums underneath and oats on top. The whale has asked for the recipe.' }); delete I.whale_crumble.dish; delete I.whale_crumble.sub;
add(like(D.RECIPES.cook_honey_roast, { id: 'cook_whale_crumble', name: 'Whaleback crumble', lvl: 87, xp: 292, in: { whale_plum: 3, butter: 1, rolled_oats: 1 }, out: { whale_crumble: 1 }, event: 'skyreach' }));
/* ---------- the Hollow Crown: a pocket at the ball ---------- */
spot('thieve', 'steward', { id: 'ghost', name: 'Ghost at the ball', lvl: 92, xp: 95, t: 2400, cmin: 262, cmax: 600, dmg: 25, loot: ['gem_diamond', .05], col: '#93bce6', event: 'hollow' });
curio('thieve', 'ghost', 'Ghost’s dance card', 500, 'Every dance is taken. The last one’s been promised to eleven people.');
/* ---------- made at Carpentry's bench once there's something to make it from (js/decor.js lists them with the rest) ---------- */
E.decor = [['mammoth_chair', 'parlour', 'Mammoth-wool armchair', 'You sit down for five minutes and it’s Thursday.', 'ironpeak', 54, { plank_yew: 8, mammoth_wool: 20 }, 2450],
  ['mushroom_stool', 'kitchen', 'Mushroom stool', 'It gives a bit when you sit on it, and then it gives it back.', 'gloomfen', 66, { plank_mushroom: 10 }, 3750],
  ['mushroom_parasol', 'bedroom', 'Mushroom parasol', 'It keeps the rain off. You’re indoors, but it’s nice to know.', 'gloomfen', 71, { plank_mushroom: 16, cloth: 3 }, 4200],
  ['crystal_lamp', 'quarters', 'Crystal lamp', 'You can’t find a way to turn it off. You’ve put a sock on it at night.', 'emberfall', 76, { plank_magic: 8, ore_crystal: 10 }, 4900]].map(([id, room, name, line, event, lvl, input, xp]) => {
  I['made_' + id] = like(I.made_rocking_chair, { id: 'made_' + id, name, furniture: id }); D.FURNITURE[id] = lvl;
  add(like(D.RECIPES.furnish_rocking_chair, { id: 'furnish_' + id, name, lvl, xp, in: input, out: { ['made_' + id]: 1 }, furniture: id, event }));
  return { id, room, name, price: 0, line, made: true, event }; });
/* ---------- what's left over goes on a shelf (js/decor.js; Q.decorKeep gives it) ---------- */
D.KEEPSAKES = D.KEEPSAKES || {}; for (const [id, name, line] of [...sh.decks.map(d => d.keep), ...Object.values(E.giant.keeps)]) D.KEEPSAKES['keep_' + id] = { id: 'keep_' + id, name, line, price: 0, keep: id };
})();
