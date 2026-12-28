/* Idlewick: the towns' great events, the words and numbers (owner, 28 Dec 2026: "Permanent", "All three", "After full
   restoration", "One new thing to do"; rules js/town_events.js, scenes js/town_event_art.js). A town with every building
   restored shows two small signs and then, a few hours on, something happens to it that stays: Withy Green gets a river, a
   ship runs aground at Saltmere and the hill behind Mossbarrow wakes up. Each brings one new thing to do and no choices.
   Loaded before the engine's lists are read, so the eel is a fish like any other: it is only that nobody can fish for it,
   or is told of it, until the river is there. */
(() => {
const Q = window.DQ, D = Q.data, HOUR = 3600000, MIN = 60000;
const E = D.TOWN_EVENTS = {
  /* how long after the last building: the first sign, the second, and the night itself (time away stops short of it) */
  sign: [20 * MIN, 100 * MIN], wait: 3 * HOUR, eve: 10 * MIN,
  order: ['willowbrook', 'mossbarrow', 'saltmere'],
  town: {
    willowbrook: { icon: 'fishing', col: '#5fa8d8', title: 'Withy Green has a river', name: 'The river', spot: 'The river',
      news: 'It rained all night and the ditch came over the grass. It hasn’t gone back down. One cottage floated off, landed on an island and stayed there.',
      line: 'The ditch came up in the night and never went back down. The Tansleys’ cottage floated off with the Tansleys in it, and they say the view’s better from the island.',
      gives: 'There are withy eels in the river, and nowhere else.',
      signs: [['There’s water in the ditch', 'Old Brannoc: “The ditch at the bottom of the green has filled right up, and I only cleared it last month. I can’t work out where the water’s coming from.”'],
        ['The ditch is over its banks', 'Elder Peg: “There’s water on the grass past the washing line now, pet. I’ve moved the hens up the lane, to be on the safe side.”']] },
    mossbarrow: { icon: 'cooking', col: '#93ad58', title: 'The hill at Mossbarrow has woken up', name: 'The giant', spot: 'The giant',
      news: 'It’s a giant. He’s been asleep behind the hedge for four hundred years with sheep on his head, and he’d like something to eat.',
      line: 'He lay down behind the hedge for an hour, four hundred years ago. The sheep were on him when he woke up and he doesn’t like to move them.',
      gives: 'He asks for enormous meals, and pays with what he finds in his hill.',
      signs: [['The hill looks taller', 'Hunter Wynn: “The hill behind the hedge... was it that high yesterday? I only ask because I was counting the sheep on it.”'],
        ['The hill is snoring', 'Granny Bramble: “I put my ear to that hill this morning, dear, and it’s snoring. The goats won’t go near it.”']] },
    saltmere: { icon: 'sailing', col: '#d8a25a', title: 'A ship has run aground at Saltmere', name: 'The Good Intentions', spot: 'The Good Intentions',
      news: 'She came in on the storm and hit the rocks by the jetty. Everybody got off safely, and most of them have got back on again to hang up the washing.',
      line: 'She’s called the Good Intentions. She was bringing two hundred doors up the coast when the captain saw a light and steered for it. It was the lighthouse.',
      gives: 'There are five decks to search, a bit at a time.',
      signs: [['A lantern in the harbour', 'Harbourmaster Ilsa: “There’s a ship’s lantern floating by the jetty and it’s still lit. I’ve asked round every boat we have, and nobody’s missing one.”'],
        ['More things in the harbour', 'Harbourmaster Ilsa: “Two barrels, a crate and part of a mast have come in since breakfast. None of it’s on my list, and I’ve been through the list twice.”']] }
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
/* ---------- what's left over goes on a shelf (js/decor.js; Q.decorKeep gives it) ---------- */
D.KEEPSAKES = D.KEEPSAKES || {}; for (const [id, name, line] of [...sh.decks.map(d => d.keep), ...Object.values(E.giant.keeps)]) D.KEEPSAKES['keep_' + id] = { id: 'keep_' + id, name, line, price: 0, keep: id };
})();
