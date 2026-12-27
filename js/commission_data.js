/* Idlewick: pieces made to order (programme step 10c; owner, 25 Dec 2026: "A named piece on show", "Pick one of three"). At
   60, 75 and 90 in Cooking, Smithing and Crafting somebody asks for a one-off piece for their town. Three finished designs
   for each; the one you make goes on show there with your name on it, and you keep the pattern. The other two can be made
   whenever you like, and which one is on show is changed for nothing. js/commissions.js has the rules and the page.
   gift: what the pattern gives you: 'food' a dish to cook from then on, 'decor' a piece for a shelf at home, 'hat', 'tunic'
   or 'cloak' something to wear. None of it makes you stronger.
   own: what each design needs on top of the cost; dish: what a food design is cooked from afterwards. */
(() => {
const Q = window.DQ, D = Q.data;
const d = (id, name, line, own, o) => Object.assign({ id, name, line, own }, o);
D.COMMISSIONS = [
  { id: 'window', skill: 'cooking', lvl: 60, town: 'saltmere', who: 'piers', title: 'A pie for the window', name: 'A pie for the window', gift: 'food', coins: 1200,
    cost: { crop_wheat: 20, egg: 10, fish_oil: 10 },
    ask: 'I have a window that looks on to the harbour, and there is nothing in it but a card with our hours on. I would like a pie to stand there, in the shape of something people in Saltmere would know. Would you bake it for me? Please bring your own flour. Pasco has let me down again.',
    thanks: 'The pie has been in my window for one morning, and eleven people have come in to ask what is in it. I shall varnish it tonight. Thank you. You have the recipe, so please make yourself one that you can eat.',
    designs: [d('pie_boat', 'Boat pie', 'Fish in the hull, and a pastry sail.', { raw_monkfish: 4 }, { dish: { raw_monkfish: 1, crop_wheat: 2 } }),
      d('pie_lighthouse', 'Lighthouse pie', 'Ham and egg, all the way up.', { raw_boar: 12 }, { dish: { raw_boar: 3, egg: 2, crop_wheat: 2 } }),
      d('pie_crab', 'Crab pie', 'Potato and cheese. There’s no crab in it.', { cheese: 5 }, { dish: { cheese: 1, crop_potato: 3, crop_wheat: 2 } })] },
  { id: 'midwinter', skill: 'cooking', lvl: 75, town: 'ironpeak', who: 'brunn', title: 'A midwinter cake', name: 'A midwinter cake', gift: 'food', coins: 3000,
    cost: { crop_wheat: 30, egg: 16, butter: 8, sap: 12 },
    ask: 'Come in, come in, and shut the door! We have a cake here every midwinter, and it’s been the same cake since my grandmother. One year a goat got in, and, hang on, that’s the soup. Where was I? Would you make us a new one? Something they can see from the forge!',
    thanks: 'Look at that! I’ve put it on the trestle by the brewhouse, where everybody goes past. Dagna’s had a bit off the back already and thinks I didn’t see. Thank you! Now, have you eaten?',
    designs: [d('cake_peak', 'Mountain cake', 'Dark fruit cake with sugar for snow, and a path up one side.', { crop_strawberry: 20 }, { dish: { crop_strawberry: 4, butter: 1, crop_wheat: 2 } }),
      d('cake_log', 'Log cake', 'Rolled up and iced to look like bark. Don’t leave it by the fire.', { milk: 16 }, { dish: { milk: 3, butter: 1, egg: 2 } }),
      d('cake_goat', 'Gingerbread goat', 'It stands up by itself if you mind the front legs.', { honey: 5 }, { dish: { honey: 1, butter: 1, crop_wheat: 2 } })] },
  { id: 'longtable', skill: 'cooking', lvl: 90, town: 'hollow', who: 'hester', title: 'Something for the long table', name: 'Something for the long table', gift: 'food', coins: 7500,
    cost: { butter: 12, crop_goldleaf: 20, fish_oil: 15, sap: 15 },
    ask: 'There’s a long table in my front room that seats thirty, and there were four of you in last night, all in the corner. I’d like something in the middle of it that makes people want to sit down. Would you cook it for me? I’ll not charge you for the room.',
    thanks: 'We had nine at the table last night, and two of them hadn’t booked. I’ve carried it out to the front so that people can see it from the road. Thank you. Room two is yours whenever you want it.',
    designs: [d('feast_crown', 'Crown roast', 'Ribs stood up in a ring, with a potato on every one.', { raw_mutton: 24 }, { dish: { raw_mutton: 6, crop_potato: 6, butter: 1 } }),
      d('feast_ray', 'Whole storm ray', 'It hangs over the plate at both ends.', { raw_stormray: 4 }, { dish: { raw_stormray: 1, butter: 1 } }),
      d('feast_tower', 'Butterspud tower', 'Take from the top.', { crop_butterspud: 8 }, { dish: { crop_butterspud: 1, butter: 1, cheese: 1 } })] },

  { id: 'hooks', skill: 'smithing', lvl: 60, town: 'emberfall', who: 'vess', title: 'Something for two hooks', name: 'Something for two hooks', gift: 'decor', coins: 1600,
    cost: { bar_mithril: 12, ore_dust: 10 },
    ask: 'I have two hundred and six things hung up in my armoury, and two hooks on the town wall with nothing on them. I count them every morning. Would you make something to go up there? It’s only for show, so it needn’t be sharp, but it does have to reach both hooks.',
    thanks: 'That makes two hundred and seven, and no empty hooks. I’ve had it down once to dust it, and it went back up in the same condition. Thank you. I’ve written your name in the book.',
    designs: [d('wall_flame', 'Wavy sword', 'It’s as long as you are, and only for hanging up.', { bar_steel: 8 }),
      d('wall_axe', 'Two-headed axe', 'One head for each hook.', { log_maple: 6 }),
      d('wall_flail', 'Spiked ball on a chain', 'Don’t swing it indoors.', { bar_iron: 16 })] },
  { id: 'vane', skill: 'smithing', lvl: 75, town: 'willowbrook', who: 'wren', title: 'A weathervane for the church', name: 'A weathervane', gift: 'decor', coins: 3600,
    cost: { bar_adamant: 12, ore_dust: 15, bar_gold: 2 },
    ask: 'We’ve had a bit of bent tin on top of that church for as long as I’ve been alive, pet. Would you make us a proper weathervane? I don’t mind what’s on it, so long as it goes round.',
    thanks: 'The weathervane went round twice and stopped at Orrin’s, and we all went and had a look to see why. Your name’s on the pole, pet, low down where I can read it. Thank you. Make yourself one while you’ve got the pattern.',
    designs: [d('own_vane_cock', 'Cockerel weathervane', 'The usual sort, crowing at nobody.', { bar_bronze: 20 }),
      d('own_vane_hare', 'Hare weathervane', 'Flat out, with the wind behind it.', { ore_copper: 40 }),
      d('own_vane_pig', 'Pig weathervane', 'It’s got wings, and it looks surprised about them.', { feather: 60 })] },
  { id: 'crown', skill: 'smithing', lvl: 90, town: 'hollow', who: 'herald', title: 'A crown for the Hollow Crown', name: 'A crown', gift: 'decor', coins: 9000,
    cost: { bar_rune: 6, bar_gold: 20, ore_dust: 20 },
    ask: 'People come a long way to the Hollow Crown, and they ask me where the crown is. I tell them it’s at the polisher’s. It was, I think, about three hundred years ago. Forgive me. Would you make us another, so that I’ve something to show them?',
    thanks: 'I’ve put your crown on the stone where the King’s sits. Sat. A family came from Saltmere this morning, and they asked, and I pointed, and there it was. Thank you. I’ve been pointing at that stone for years.',
    designs: [d('crown_band', 'Plain crown', 'Gold, with nothing on it. It’s heavier than it looks.', { bar_gold: 10 }),
      d('crown_candle', 'Candle crown', 'There’s a candle on every point, so don’t nod.', { tallow: 60 }),
      d('crown_oak', 'Oak-leaf crown', 'Leaves and acorns, all beaten out by hand.', { gem_emerald: 6 })] },

  { id: 'scarecrow', skill: 'crafting', lvl: 60, town: 'mossbarrow', who: 'bramble', title: 'A hat for the scarecrow', name: 'A hat for the scarecrow', gift: 'hat', coins: 1000,
    cost: { cloth: 14, string: 12, sinew: 10 },
    ask: 'Peter has eaten the scarecrow’s hat, dear, brim and all, and now Duchess sits up there and lays on his head. I can’t have that. Would you make him another one? Something a goat wouldn’t fancy.',
    thanks: 'The scarecrow looks very well in his hat. Duchess had one look and went back to the hen house, and Peter’s only licked it. Thank you, dear. Make yourself one as well. You’ve the head for it.',
    designs: [d('stovepipe', 'Stovepipe hat', 'Tall and black, with a dent in it from a low door.', { fur_pelt: 20 }),
      d('poppyhat', 'Poppy hat', 'A big soft brim with poppies round the band.', { crop_sunbloom: 3 }),
      d('bellhat', 'Hat with bells', 'Three points and three bells. Everybody will know you’re coming.', { bar_bronze: 25 })] },
  { id: 'figurehead', skill: 'crafting', lvl: 75, town: 'gloomfen', who: 'sorrel', title: 'A coat for the figurehead', name: 'A coat for the figurehead', gift: 'tunic', coins: 2600,
    cost: { cloth: 30, string: 20, sinew: 15 },
    ask: 'Sorry to bother you, I know you’re busy. It’s about the old ferry. I’ve broken her up for planks, but I’ve kept the carved lady off the front, and she’s stood in the rain by my landing in nothing but paint. Would you make her a coat? She’s about your size.',
    thanks: 'Sorry, I should have come and told you sooner. It fits her. People on the ferry stand up to look, and I’ve had to ask them to sit down again. Thank you. You keep the pattern, I wouldn’t know what to do with it.',
    designs: [d('captaincoat', 'Captain’s coat', 'Navy blue, with two rows of buttons and gold at the cuffs.', { bar_gold: 6 }),
      d('scalecoat', 'Scale coat', 'Bogscale, sewn on like slates. The rain runs straight off.', { bogscale: 8 }),
      d('quiltcoat', 'Quilted coat', 'Red, padded and very warm. You can’t quite put your arms down.', { down: 90 })] },
  { id: 'monk', skill: 'crafting', lvl: 90, town: 'skyreach', who: 'aldous', title: 'A cloak for the stone monk', name: 'A cloak for the stone monk', gift: 'cloak', coins: 6500,
    cost: { cloth: 50, resin: 15, sinew: 20 },
    ask: 'Give me a minute. It’s a lot of stairs. There’s a stone monk at the top of them, and he’s had frost on his shoulders every winter since he was carved. We all think he looks cold. Would you make him a cloak? It’s barley soup for lunch, if you’re stopping.',
    thanks: 'I’ve been up and put the cloak on our stone monk. I had to go up twice, because I had it on back to front. He looks a good deal warmer, and so am I. Thank you. Keep the pattern and make one for yourself. It’s dumplings today.',
    designs: [d('cloudcloak', 'Cloud cloak', 'Cloud silk. It’s so light that you have to pin it down.', { cloud_silk: 5 }),
      d('feathercloak', 'Feather cloak', 'Four hundred feathers, all pointing down.', { feather: 400 }),
      d('nightcloak', 'Night cloak', 'Dark blue, with the stars sewn on where they ought to be.', { gem_diamond: 5 })] }
];
D.COMMISSION = {}; D.COMMISSION_OF = {};
for (const c of D.COMMISSIONS) { D.COMMISSION[c.id] = c; for (const x of c.designs) D.COMMISSION_OF[x.id] = c; }
/* the dishes: what each heals keeps to the ladder (one of the best at its level, never better than the next fish up) */
D.COMMISSION_DISH = { window: { heal: 24, val: 88, xp: 175, t: 2400 }, midwinter: { heal: 27, val: 118, xp: 226, t: 2400 }, longtable: { heal: 31, val: 235, xp: 300, t: 2400 } };
})();
