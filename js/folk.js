/* Folk: the people who give quests. Each has a code-drawn pixel portrait (32 × 32, original art) shown on their quests,
   and a quiet record on the People page that grows as you finish their quests. Notes are never labelled as unlocks:
   the page only shows what you already know, with no counts or hints of what is missing. */
(() => {
  const DQ = window.DQ, D = DQ.data, UI = DQ.ui, S = () => DQ.S, { esc, ico } = DQ;

  /* look: skin, hair [colour, style], beard [colour, style], hat [kind, colour], clothes, extras */
  const SKIN = { fair: ['#f2c9a0', '#d9a77c', '#b9825c'], light: ['#e8b98e', '#cc9a70', '#a87650'], tan: ['#c98e5e', '#a87048', '#84553a'], brown: ['#9a6640', '#7c4f30', '#5e3a24'], deep: ['#6e4428', '#56331d', '#3e2414'], pale: ['#e6dccf', '#c8bcac', '#a89a88'], dwarf: ['#e0a882', '#c48a64', '#a06a48'] };
  const F = [
    { n: 'Old Brannoc', id: 'brannoc', town: 'willowbrook', role: 'Retired miner', look: { skin: 'light', hair: ['#d8d8d0', 'bald'], beard: ['#e8e8e0', 'long'], hat: ['cap', '#6a5038'], clothes: '#7a5a3a', soot: 1, old: 1 },
      notes: [['meet', 'Spent forty years under the hill. Keeps a stool by the cold forge, mostly to grumble from.'], ['mq_smithing', 'Kept Smith Edda’s hammer and notebook when she left for the mountains. He has never read past the first page. He says the rest is hers.'], ['miners_pick', 'Named every pit prop in the old mine. The spare pickaxe he gave you was the one he never quite trusted himself with.'], ['mb_silver', 'Was right about the silver seam after all. He has told the whole tavern twice, and Mabel three times.']] },
    { n: 'Whisper', id: 'whisper', town: 'mossbarrow', role: 'Pickpocket', look: { skin: 'fair', hair: ['#3a2a2a', 'short'], hat: ['hood', '#4a3a6a'], clothes: '#3a2e4a', freckles: 1, grin: 1 },
      notes: [['meet', 'Grins before she speaks. Nobody in Mossbarrow knows her real name, and she likes it that way.'], ['mq_thieving', 'Took your purse to see whether you would chase her. Gave half your lesson fee to the children by the mill that same night.'], ['quick_fingers', 'Turns up wherever there are docks and deep pockets. Says the sea air is good for her fingers.']] },
    { n: 'Seamstress Hettie', id: 'hettie', town: 'willowbrook', role: 'Seamstress', look: { skin: 'fair', hair: ['#e8e4dc', 'bun'], clothes: '#8a6a9a', glasses: '#c8a050', old: 1, tape: 1 },
      notes: [['meet', 'Has sewn every coat in Mossbarrow for fifty years and can tell whose is whose by the stitching alone.'], ['mq_crafting', 'Her hands shake now, but she still threads a needle first time. She kept a scrap of your first leather in her button tin.']] },
    { n: 'Hunter Wynn', id: 'wynn', town: 'mossbarrow', role: 'Hunter', look: { skin: 'tan', hair: ['#8a4a24', 'short'], beard: ['#8a4a24', 'short'], hat: ['hood', '#3e5a2e'], clothes: '#4a5a32' },
      notes: [['meet', 'Talks to the woods more than to people, and never lets anyone hunt with only a sword.'], ['mq_ranged', 'Carved his first bow at nine, from a branch Old Tusk had snapped. He has waited a long time for the rematch.'], ['boar_hunt', 'Leaves the smallest boars alone and will not say why.'], ['king_of_the_wood', 'Hung one of Old Tusk’s tusks over his door. He sat with it a whole evening before he could talk about the hunt.']] },
    { n: 'Archivist Merrow', id: 'merrow', town: 'saltmere', role: 'Archivist', look: { skin: 'brown', hair: ['#1e2a40', 'long'], clothes: '#2e6a6a', glasses: '#c8c8d0', ink: 1 },
      notes: [['meet', 'Smells of seawater and old paper. Dries spellbook pages on a washing line along the quay.'], ['mq_magic', 'Reads the drowned pages aloud at night, in case the words forget how they sound.']] },
    { n: 'Elder Wren', id: 'wren', town: 'willowbrook', role: 'Village elder', look: { skin: 'light', hair: ['#c8c4bc', 'long'], clothes: '#5a7a4a', shawl: '#8a6a3a', old: 1 },
      notes: [['meet', 'Has kept Willowbrook going through three bad winters and one very bad goblin chief. Knows everyone’s name, and their grandmother’s.'], ['first_steps', 'Made sure you could cook before she sent you anywhere. You cannot fix a well on an empty stomach, she says.'], ['wb_tattercaps', 'Sews tiny hats for the tattercaps she catches before letting them go. She thinks they are only copying the goblins.'], ['am_map', 'Knew the Bramble Mill miller when they were both young. Her hands were shaking when she turned the map over.']] },
    { n: 'Sergeant Orrin', id: 'orrin', town: 'willowbrook', role: 'Village sergeant', look: { skin: 'light', hair: ['#6a4a2a', 'short'], beard: ['#6a4a2a', 'moustache'], hat: ['helmet', '#9aa4ac'], clothes: '#8a2a2a' },
      notes: [['meet', 'Willowbrook’s only soldier, and its only drill sergeant. Polishes his helmet every morning whether it needs it or not.'], ['goblin_menace', 'Cuts a notch into the east gatepost after every goblin raid. There are so many marks now that he is running out of room.'], ['chiefs_end', 'Fought Grubnash once, years ago, and lost. He told nobody until you came back from the hill fort.'], ['bl_orrin', 'Walked all the way to Saltmere to warn you. He had never seen the sea before and will not admit he liked it.']] },
    { n: 'Mabel the Cook', id: 'mabel', town: 'willowbrook', role: 'Cook', look: { skin: 'fair', hair: ['#c0602a', 'short'], hat: ['chef', '#f4f0e8'], clothes: '#e8e0d0', rosy: 1 },
      notes: [['meet', 'Feeds half the village from one small kitchen and somehow never runs out of pie.'], ['hungry_cook', 'Kept the burnt shrimp for herself and served you the best ones.'], ['wb_granary', 'Calls her best pie dish Gerald. She took the teeth marks very personally.']] },
    { n: 'Granny Bramble', id: 'bramble', town: 'mossbarrow', role: 'Farmer', look: { skin: 'light', hair: ['#d0ccc4', 'short'], hat: ['kerchief', '#b03a2a'], clothes: '#4a6a3a', rosy: 1, old: 1 },
      notes: [['meet', 'Runs the oldest farm in Mossbarrow and calls everyone “dear”, the goats included.'], ['egg_hunt', 'Knows each hen by name. The fat speckled one is Duchess, and she gets the warm corner.'], ['mb_bellhares', 'Was born under a bellhare moon. She leaves a carrot at the edge of the field every year, just in case.'], ['am_box', 'The miller was her brother. She has never said so, but she kept his note.'], ['bl_ring', 'Cried when the bell rang again, then told everyone it was the wind.'], ['room_for_one_more', 'Has kept two of everything since she was small: two hens on her lap, two cats by the stove, two goats who think they run the farm.']] },
    { n: 'Harbourmaster Ilsa', id: 'ilsa', town: 'saltmere', role: 'Harbourmaster', look: { skin: 'tan', hair: ['#e0c070', 'braids'], hat: ['tricorn', '#1e2a44'], clothes: '#2a3a5a', earring: 1 },
      notes: [['meet', 'Runs Saltmere harbour from memory: every ship, every berth, every debt.'], ['captains_bane', 'Lost her first ship to Barnacle’s crew. Its bell rope sits coiled on her desk.'], ['bl_ledger', 'Reads a smuggler’s ledger faster than a ballad, and out loud like one.'], ['bl_tide', 'Rang every recovered bell herself before sending it home. Her arms ached for a week and she was proud of it.']] },
    { n: 'Mother Silt', id: 'silt', town: 'saltmere', role: 'Smuggler queen', look: { skin: 'tan', hair: ['#9a948a', 'long'], hat: ['kerchief', '#3a2a4a'], clothes: '#3a3a2a', shawl: '#5a2a3a', earring: 1, old: 1 },
      notes: [['meet', 'Keeps the coves’ accounts in a ledger she can recite with her eyes shut. Every load, every debt, every favour.'], ['bl_ledger', 'Took her ledger back and wrote your name in it, in the column for people she owes.'], ['bl_tide', 'Knew exactly which wreck the bells were in. She charged you nothing, which worried Ilsa more than any price.']] },
    { n: 'Chef Piers', id: 'piers', town: 'saltmere', role: 'Chef', look: { skin: 'pale', hair: ['#1a1a1a', 'short'], beard: ['#1a1a1a', 'moustache'], hat: ['chef', '#f4f0e8'], clothes: '#e8e0d0' },
      notes: [['meet', 'Saltmere’s only chef, and the harbour feast’s only cook, as he will tell you.'], ['salt_cod', 'Learned to cook on a whaler. He will not say whose salt cod recipe it is, only that she would be proud.']] },
    { n: 'Smith Tolla', id: 'tolla', town: 'saltmere', role: 'Smith', look: { skin: 'deep', hair: ['#141414', 'short'], clothes: '#6a4a2a', apron: '#4a3020', soot: 1 },
      notes: [['meet', 'Works the forge with her sleeves rolled and her temper short. Bars first, then nails. Always that order.'], ['forged_in_salt', 'Hammers in time with the tide bell. She says it keeps her steady.'], ['sm_fleet', 'Named the first boat of the new fleet after her mother, and will not tell you which boat it is.']] },
    { n: 'Foreman Dagna', id: 'dagna', town: 'ironpeak', role: 'Mine foreman', look: { skin: 'dwarf', hair: ['#b0482a', 'braids'], hat: ['minecap', '#d8b040'], clothes: '#5a4a3a' },
      notes: [['meet', 'Has run Ironpeak’s deep shafts for thirty years without losing a miner.'], ['deep_vein', 'Can tell good ore from bad by the sound it makes when it falls.'], ['ip_gold', 'Wants the hall doors gilded so the mountain remembers who it belongs to, and because her grandmother saw them shine.']] },
    { n: 'Hearthkeeper Brunn', id: 'brunn', town: 'ironpeak', role: 'Hearthkeeper', look: { skin: 'dwarf', hair: ['#c0602a', 'short'], beard: ['#c0602a', 'full'], hat: ['wool', '#8a3a2a'], clothes: '#6a4a2e', rosy: 1 },
      notes: [['meet', 'Keeps the great hearth of Ironpeak burning. He has never once let it go out.'], ['frozen_catch', 'Hums while he cooks for three hundred. The tune is older than the hold.'], ['ip_frostpelt', 'Gives his own coat to whoever is cold on watch, then grumbles about the draught all night.']] },
    { n: 'Smith Grotta', id: 'grotta', town: 'ironpeak', role: 'Smith', look: { skin: 'dwarf', hair: ['#1e1a18', 'bald'], beard: ['#1e1a18', 'braided'], clothes: '#4a3a2e', apron: '#3a2a1e', soot: 1 },
      notes: [['meet', 'Speaks to the anvil before she speaks to you.'], ['dwarven_steel', 'Calls you kin now. She has not said that to anyone from outside the hold in twenty years.']] },
    { n: 'Captain Hrod', id: 'hrod', town: 'ironpeak', role: 'Captain of the watch', look: { skin: 'dwarf', hair: ['#9a9a94', 'short'], beard: ['#b4b4ac', 'full'], hat: ['horned', '#8a949c'], clothes: '#3a4a5a', scar: 1, old: 1 },
      notes: [['meet', 'His scar came from a troll, and you will hear the story whether you ask or not.'], ['ip_chimes', 'Takes the coldest watch himself and pretends it is the warmest.'], ['ip_raiders', 'Knows every watchman’s family, and sends sweets home whenever one is hurt.'], ['frostmaw_hunt', 'Has stood in Frostmaw’s shadow every winter of his life. He laughed out loud when the pass opened.']] },
    { n: 'Boatwright Sorrel', id: 'sorrel', town: 'gloomfen', role: 'Boatwright', look: { skin: 'brown', hair: ['#2a2018', 'short'], beard: ['#2a2018', 'stubble'], hat: ['brim', '#4a5030'], clothes: '#3e4a2e' },
      notes: [['meet', 'Builds boats that float on bog water, which everyone else says cannot be done.'], ['gf_lanterns', 'Lights a lantern for every boat that leaves, and does not put it out until the boat is back.'], ['gf_rivets', 'Keeps a rivet from every boat that ever sank, in a jar by the door. The jar is nearly full.']] },
    { n: 'Gravewarden Lysa', id: 'lysa', town: 'gloomfen', role: 'Gravewarden', look: { skin: 'pale', hair: ['#e8e8f0', 'long'], hat: ['hood', '#1e1e28'], clothes: '#24242e' },
      notes: [['meet', 'Tends the fen graves, and the graves that will not stay closed.'], ['gf_reeds', 'Walks the path to Morwenna’s hut every evening, as far as the reeds and no further.'], ['witchs_bane', 'Morwenna was her sister. She ran out of prayers long before she ran out of grief.']] },
    { n: 'Mother Alder', id: 'alder', town: 'gloomfen', role: 'Herb-wife', look: { skin: 'deep', hair: ['#8a9a7a', 'wild'], clothes: '#4a5a3a', shawl: '#6a7a4a', old: 1 },
      notes: [['meet', 'Swears monkfish cures anything. She has never been ill, so who can argue?'], ['gf_wraithlight', 'Leaves a candle in her window for travellers, and a spoon by the pot for anyone who comes in.']] },
    { n: 'Magmasmith Kael', id: 'kael', town: 'emberfall', role: 'Magmasmith', look: { skin: 'deep', hair: ['#141414', 'bald'], clothes: '#6a2a1a', glasses: '#e88a2a', soot: 1 },
      notes: [['meet', 'Works runite in the lava tubes with bare forearms and a wide grin.'], ['ef_glass', 'Keeps the prettiest glass shards and gives them to the garrison children.']] },
    { n: 'Quartermaster Vess', id: 'vess', town: 'emberfall', role: 'Quartermaster', look: { skin: 'tan', hair: ['#5a3a20', 'short'], hat: ['beret', '#9a2a24'], clothes: '#4a3a2a', scar: 1 },
      notes: [['meet', 'Counts every ration in the garrison, twice.'], ['drakehide_deal', 'Was a ranger once. She still checks the stitching on every drakehide coat herself.'], ['ef_anglers', 'Salted the anglerfish for the wardens’ last march, and packed one extra for whoever does not come back.']] },
    { n: 'Brother Aldous', id: 'aldous', town: 'skyreach', role: 'Monk', look: { skin: 'light', hair: ['#7a5a3a', 'tonsure'], hat: ['cowl', '#b8b0a0'], clothes: '#a8a090', grin: 1 },
      notes: [['meet', 'The youngest monk on Skyreach, and the only one who laughs out loud in the gardens.'], ['sr_feathers', 'Writes a name on every prayer flag. Yours is on one now.'], ['af_star', 'Watched the star fall from the high terrace, and has been sketching it ever since.']] },
    { n: 'Abbot Seren', id: 'seren', town: 'skyreach', role: 'Abbot', look: { skin: 'fair', hair: ['#d8dce4', 'long'], hat: ['cowl', '#5a6a8a'], clothes: '#4a5a7a', old: 1 },
      notes: [['meet', 'Speaks softly and expects to be heard.'], ['sr_astral', 'The cracked bells were cast in her first year as abbot. She wanted star iron so the new ones would outlast her.'], ['sr_hermit', 'Was a gale hermit herself, before the monastery. The riddles are hers.'], ['storm_breaker', 'Rebuilt the first sky bridge with her own hands, and walked it first.']] },
    { n: 'The Last Herald', id: 'herald', town: 'hollow', role: 'Herald', look: { skin: 'pale', hair: ['#2a2234', 'long'], hat: ['circlet', '#c8c8d8'], clothes: '#3a2a4a', glow: '#b88af8' },
      notes: [['meet', 'Carries a list of names and adds to it every night.'], ['hc_echoes', 'Recognised one of the echoes, and would not say whose voice it was.'], ['hc_threads', 'Was a herald of the Hollow King’s court, before the court went hollow.'], ['crownfall', 'Read every name on the list aloud at the drowned throne, then set the list down for good.']] },
    { n: 'Hester', id: 'hester', town: 'hollow', role: 'Innkeeper', look: { skin: 'tan', hair: ['#8a8a86', 'bun'], hat: ['kerchief', '#7a3a2a'], clothes: '#5a4a3a', apron: '#d8d0c0', old: 1 },
      notes: [['meet', 'Has kept the one lit inn in the Hollow Crown for eleven years, for whoever comes next.'], ['hc_soup', 'Writes every customer in a book. You are the first entry in eleven years.'], ['hc_ledgers', 'Was the King’s cook once, and remembers which town every spoon came from.'], ['hc_lamps', 'Left her lamp in your window, and lit a new one in the inn’s.']] },
    { n: 'Warden Ignis', id: 'ignis', town: 'emberfall', role: 'Warden', look: { skin: 'tan', hair: ['#c83a1a', 'long'], hat: ['plume', '#b8803a'], clothes: '#7a2a1a' },
      notes: [['meet', 'Leads the wardens of Emberfall, and has remade every banner Pyrrhax burned.'], ['ef_hounds', 'Knows the hounds’ pack calls, and can answer them.'], ['wyrm_slayer', 'Sewed a new banner the night Pyrrhax fell, with your name stitched small in one corner.']] },
    { n: 'Foreman Dunmore', id: 'dunmore', town: 'ironpeak', role: 'Mine foreman', look: { skin: 'dwarf', hair: ['#6a4a2a', 'short'], beard: ['#6a4a2a', 'full'], hat: ['minecap', '#d8b040'], clothes: '#4a4a3a' },
      notes: [['meet', 'Checks every lamp himself before a shift.'], ['al_lantern', 'The lamplighter was his father.'], ['al_rest', 'Keeps the finished lens on his desk and lights it every evening, at the hour his father went down.']] },
    { n: 'The Last Warden', id: 'warden', town: 'hollow', role: 'Warden of the crater', look: { skin: 'pale', hair: ['#c8ccd8', 'long'], beard: ['#c8ccd8', 'long'], hat: ['hood', '#4a4e64'], clothes: '#3a3e54', glow: '#e8e0a0', old: 1 },
      notes: [['meet', 'Has guarded the crater alone for longer than anyone can remember.'], ['af_home', 'Smiled when the star went home, for the first time anyone at the Crown can recall.']] },
    { n: 'Fencing-master Corwen', id: 'corwen', town: 'willowbrook', role: 'Fencing master', look: { skin: 'tan', hair: ['#4a4a52', 'short'], beard: ['#4a4a52', 'moustache'], hat: ['beret', '#2e4a6a'], clothes: '#d8d0c0', scar: 1 },
      notes: [['meet', 'Runs the duelling circuit from a chalk ring behind the granary. Chalks it fresh every morning, and it is always a little off round.'], ['ladder_melee', 'Lost the old master’s rank by one touch, thirty years ago. He still describes the touch with his hands.']] },
    { n: 'Fletcher Sibbie', id: 'sibbie', town: 'mossbarrow', role: 'Fletcher', look: { skin: 'brown', hair: ['#2a1e18', 'braids'], hat: ['kerchief', '#7a8a3a'], clothes: '#5a6a3a', freckles: 1, grin: 1 },
      notes: [['meet', 'Fletches every arrow for the shooting match and marks the gold herself. Keeps a feather behind one ear and forgets which.'], ['ladder_ranged', 'Has never entered the match. Says somebody has to be trusted with the scores, and it might as well be the one who could win.']] },
    { n: 'Examiner Pell', id: 'pell', town: 'saltmere', role: 'Examiner', look: { skin: 'pale', hair: ['#b8b0a4', 'bun'], clothes: '#3a3a5a', glasses: '#c8c8d0', ink: 1, old: 1 },
      notes: [['meet', 'Sets the papers for the Examination and has failed three archmages, two of them twice.'], ['ladder_magic', 'Keeps every candidate’s first paper in a drawer. Yours has a scorch mark she has decided not to mention.']] },
    { n: 'Coach Marro', id: 'marro', town: 'ironpeak', role: 'Coach', look: { skin: 'brown', hair: ['#3a2a1e', 'short'], beard: ['#3a2a1e', 'stubble'], hat: ['wool', '#c8503a'], clothes: '#3e5a6a', grin: 1 },
      notes: [['meet', 'Runs the gauntlet’s top stations and times every lap on a sand-glass she swears is honest. It is a little slow.'], ['guild_athletics_welcome', 'Ran the pass road every morning for forty years. She still does, and still claims it is downhill both ways.'], ['guild_athletics_specialist', 'Wrote your best times on the wall of the hut, under her own, and then moved hers down a line.']] },
  ];
  /* Rook (owner, 7 Dec 2026): the one man behind every Wanted warrant, met on the board, never in a town. He tells his
     story a piece at a time, one piece for each region whose warrants you start serving (DQ.rookBeat, js/wanted.js). */
  F.push({ n: 'Rook', id: 'rook', town: 'willowbrook', drifter: 1, role: 'Writes the warrants', look: { skin: 'light', hair: ['#2a2018', 'short'], beard: ['#2a2018', 'short'], hat: ['brim', '#2a2a30'], clothes: '#3e3630', scar: 1 },
    notes: [['meet', 'Pins his warrants up before dawn and is gone before anyone reads them. Pays to the coin, in old Willowbrook money.'],
      ['rook:1', 'Grew up round here, he says. Knew which belfry step creaks before you did.'],
      ['rook:2', 'Asked whether the noon bell’s rope is still on Wren’s desk. Didn’t wait for the answer.'],
      ['rook:3', 'His name is Rook Harrow. The Harrows rang Willowbrook’s bell for three generations.'],
      ['rook:4', 'The bells were not just taken. The King’s crews came with carts and hired swords, town after town, and the towns fought them. People call it the Bell Raids now, as if it were weather.'],
      ['rook:5', 'His mother and father were the bell-ringers. They held the belfry door. They did not come down.'],
      ['rook:6', 'He was nine, hidden in the bell pit under the floor. He heard the crew’s captain laugh, and he has been listening for that laugh in every town since.'],
      ['rook:7', 'Every warrant he pinned cleared a road the raiding crews once used. You have been helping him follow them.'],
      ['rook:8', 'The crews answered to the Hollow King. Rook means to be there when the King answers for them, and says he won’t need you for that part. You are not sure he is right.']] });
  const BY = {}; for (const f of F) BY[f.n] = f;
  D.FOLK = F; DQ.folkOf = giver => BY[giver] || null;

  /* ---------- portrait painter (32 × 32, top-left light, outlined) ---------- */
  /* hue-shifted like every sprite (docs/pixel-art-style.md, 28 Nov 2026): shadows lean cool, lights lean warm */
  const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), to = k < 0 ? [26, 24, 56] : [255, 242, 200], t = Math.min(1, Math.abs(k) * (k < 0 ? 1.1 : 1)), c = [n >> 16, n >> 8 & 255, n & 255].map((v, i) => Math.max(0, Math.min(255, Math.round(v + (to[i] - v) * t)))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
  /* the selective outline: every empty pixel touching the portrait takes a deep, cool shade of what it touches */
  const outline = g => { const d = g.getImageData(0, 0, 32, 32), p = d.data, src = new Uint8ClampedArray(p), at = (x, y) => x >= 0 && y >= 0 && x < 32 && y < 32 && src[(y * 32 + x) * 4 + 3] > 0 ? (y * 32 + x) * 4 : -1;
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const i = (y * 32 + x) * 4; if (src[i + 3]) continue; const n = [at(x, y + 1), at(x + 1, y), at(x, y - 1), at(x - 1, y)].find(v => v >= 0); if (n == null) continue;
      p[i] = Math.round(src[n] * .26 + 16 * .74); p[i + 1] = Math.round(src[n + 1] * .26 + 12 * .74); p[i + 2] = Math.round(src[n + 2] * .26 + 34 * .74); p[i + 3] = 255; }
    g.putImageData(d, 0, 0); };
  /* fr: an idle-life frame (polish stage 4, js/life.js): blink (eyes shut), breathe (shoulders up a pixel) and eager
     (brows up and a smile while a quest of theirs is ready); none is the plain portrait */
  /* polished (owner, 5 Dec 2026: direction A, docs/creature-polish.md batch 4): the portrait is drawn by the people
     painter (js/pixel_polish_4.js A.PEOPLE.bust) from the same look, at the detail it is shown at; the painter below is
     the fallback when that file is not loaded */
  const paint = (f, fr = {}, K = 1) => { const PA = DQ.pixelArt, PE = PA && PA.PEOPLE;
    if (PE && PA.toCanvas) { const c = PA.toCanvas(PE.bust(f.look, fr, K)), u = (K > 1 || !PA.hires ? c : PA.hires(c)).toDataURL(); if (K > 1 && PA.setLogical) PA.setLogical(u, 32, 32); return u; }
    const L = f.look, c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
    const P = (x, y, col, w = 1, h = 1) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
    const sk = SKIN[L.skin] || SKIN.light, [hc, hs] = L.hair || ['#5a3a20', 'short'], hd = shade(hc, -.35), hl = shade(hc, .25);
    const inFace = (x, y) => ((x - 15.5) / 6.6) ** 2 + ((y - 16) / 7.6) ** 2 <= 1;
    const cl = L.clothes || '#5a4a3a', cd = shade(cl, -.35), ch = shade(cl, .2);
    // shoulders
    const up = fr.breathe ? 1 : 0; /* a breath lifts the shoulders a pixel */
    for (let y = 24 - up; y < 32; y++) { const hw = 7 + (y - 24 + up) * 1.3; for (let x = Math.round(15.5 - hw); x <= Math.round(15.5 + hw); x++) P(x, y, x > 18 ? cd : x < 11 ? ch : cl); }
    for (let y = 24 - up; y < 32; y++) { const hw = 7 + (y - 24 + up) * 1.3; P(Math.round(15.5 - hw) - 1, y, shade(cl, -.6)); P(Math.round(15.5 + hw) + 1, y, shade(cl, -.6)); }
    if (L.apron) { for (let y = 26 - up; y < 32; y++) P(12, y, L.apron, 8); }
    if (L.shawl) { for (let y = 24 - up; y < 29 - up; y++) { const hw = 8 + (y - 24 + up) * 1.2; P(Math.round(15.5 - hw), y, L.shawl, Math.round(hw * 2)); } }
    if (L.tape) { for (let i = 0; i < 9; i++) P(9 + i, 25 - up + (i > 4 ? 1 : 0), '#e8c040'); }
    // neck
    P(13, 22, sk[1], 6, 3); P(13, 22, sk[2], 1, 3);
    // long hair behind the face
    if (['long', 'braids', 'wild'].includes(hs)) { for (let y = 9; y < (hs === 'long' ? 27 : 24); y++) { P(8, y, hd, 2); P(22, y, hd, 2); } if (hs === 'braids') { for (let y = 22; y < 30; y++) { P(7, y, y % 2 ? hc : hd, 2); P(23, y, y % 2 ? hc : hd, 2); } } }
    // face with top-left light
    for (let y = 8; y < 25; y++) for (let x = 8; x < 24; x++) if (inFace(x, y)) P(x, y, x >= 19 || y >= 22 ? sk[1] : (x <= 11 && y <= 13) ? shade(sk[0], .12) : sk[0]);
    for (let y = 8; y < 25; y++) for (let x = 7; x < 25; x++) if (!inFace(x, y) && (inFace(x + 1, y) || inFace(x - 1, y) || inFace(x, y + 1) || inFace(x, y - 1))) P(x, y, sk[2]);
    P(8, 15, sk[1], 1, 3); P(23, 15, sk[2], 1, 3); // ears
    // eyes, brows, nose, mouth
    const eye = L.glow || '#1e1610';
    if (fr.blink) { P(12, 15, sk[0], 2, 2); P(18, 15, sk[0], 2, 2); P(12, 16, sk[2], 2); P(18, 16, sk[2], 2); } /* shut: a lid line */
    else { P(12, 15, eye, 2, 2); P(18, 15, eye, 2, 2); if (!L.glow) { P(12, 15, '#ffffff'); P(18, 15, '#ffffff'); P(11, 16, '#f4efe6'); P(20, 16, '#f4efe6'); } } /* the storybook's white at the outer corner */
    const by = fr.eager ? 12 : 13, bc = hs === 'bald' ? sk[2] : hd; P(12, by, bc, 3); P(11, by + 1, bc); P(17, by, bc, 3); P(20, by + 1, bc); /* tapered: the outer tip drops */
    P(16, 17, sk[1], 1, 2); P(15, 19, sk[2], 2, 1);
    if (L.grin) { P(13, 21, '#7a2a24', 6); P(14, 21, '#f4ece0', 4); } else P(14, 21, '#8a4434', 4);
    if (fr.eager && !L.grin) { P(13, 20, '#8a4434'); P(18, 20, '#8a4434'); } /* the corners of a smile */
    if (L.rosy) { P(10, 18, '#e08a7a', 2); P(20, 18, '#d07a6a', 2); }
    if (L.freckles) { P(11, 18, sk[2]); P(13, 19, sk[2]); P(19, 18, sk[2]); P(20, 19, sk[2]); }
    if (L.old) { P(11, 17, sk[2], 2); P(19, 17, sk[2], 2); P(12, 22, sk[2]); P(19, 22, sk[2]); }
    if (L.scar) { for (let i = 0; i < 5; i++) P(19 + (i > 2 ? 1 : 0), 12 + i, '#a85a4a'); }
    if (L.soot) { P(10, 19, '#5a4a40', 2); P(20, 12, '#5a4a40'); }
    if (L.ink) P(20, 19, '#2a3a6a', 2);
    if (L.glasses) { const gc = L.glasses; for (const x0 of [11, 17]) { P(x0, 14, gc, 4); P(x0, 17, gc, 4); P(x0, 15, gc, 1, 2); P(x0 + 3, 15, gc, 1, 2); } P(15, 15, gc, 2); }
    // hair on top
    const top = (y0, y1, side) => { for (let y = y0; y <= y1; y++) for (let x = 7; x < 25; x++) if (inFace(x, y + 1) || inFace(x, y)) { if (y > 10 && x > 10 && x < 21 && !side) continue; P(x, y, y <= y0 + 1 ? hl : (x > 19 ? hd : hc)); } };
    if (hs === 'short' || hs === 'braids' || hs === 'long' || hs === 'bun' || hs === 'wild') top(7, 12, false);
    if (hs === 'long' || hs === 'braids') { for (let y = 10; y < 22; y++) { P(8, y, hc); P(23, y, hd); } }
    if (hs === 'bun') { for (let y = 3; y < 8; y++) for (let x = 13; x < 19; x++) if ((x - 15.5) ** 2 + (y - 5.5) ** 2 <= 7) P(x, y, x < 15 ? hl : hc); }
    if (hs === 'wild') { for (let x = 6; x < 26; x += 2) P(x, 6 + (x % 4 ? 0 : 1), hc, 1, 3); for (let y = 10; y < 24; y += 2) { P(6, y, hc, 2); P(24, y, hd, 2); } }
    if (hs === 'bald') { P(8, 13, hc, 2, 4); P(22, 13, hd, 2, 4); }
    if (hs === 'tonsure') { for (let x = 8; x < 24; x++) if (inFace(x, 11)) P(x, 11, hc); P(8, 12, hc, 2, 4); P(22, 12, hd, 2, 4); }
    // beards
    if (L.beard) { const [bc, bs] = L.beard, bd = shade(bc, -.3), bl = shade(bc, .2);
      if (bs === 'moustache') { P(13, 20, bc, 6); P(12, 21, bd); P(19, 21, bd); }
      if (bs === 'stubble') { for (let y = 19; y < 24; y++) for (let x = 10; x < 22; x++) if (inFace(x, y) && (x + y) % 2) P(x, y, shade(bc, .1)); }
      if (['short', 'full', 'long', 'braided'].includes(bs)) { const yEnd = bs === 'short' ? 24 : bs === 'full' ? 27 : 30;
        for (let y = 18; y < yEnd; y++) for (let x = 8; x < 24; x++) { const inside = inFace(x, y) && y >= 19 || (y >= 23 && Math.abs(x - 15.5) < (bs === 'long' || bs === 'braided' ? 5 - (y - 23) * .45 : 6 - (y - 23)) ); if (inside && !(y === 21 && x >= 14 && x <= 17)) P(x, y, x < 13 ? bl : x > 18 ? bd : bc); }
        P(13, 20, bc, 6); if (bs === 'braided') for (let y = 25; y < 31; y++) { P(13, y, y % 2 ? bd : bc, 2); P(17, y, y % 2 ? bd : bc, 2); } }
    }
    // headwear
    if (L.hat) { const [k, hc2] = L.hat, h2 = shade(hc2, -.3), h3 = shade(hc2, .25);
      if (k === 'cap' || k === 'wool' || k === 'beret') { for (let y = 5; y < 11; y++) for (let x = 7; x < 25; x++) if (inFace(x, y + 2)) P(x, y, y < 7 ? h3 : x > 19 ? h2 : hc2); if (k === 'cap') P(6, 10, h2, 20, 1); if (k === 'wool') P(14, 4, h3, 4, 2); if (k === 'beret') { P(17, 5, hc2, 8, 2); P(23, 7, h2, 2, 1); } }
      if (k === 'minecap') { for (let y = 4; y < 11; y++) for (let x = 7; x < 25; x++) if (inFace(x, y + 3)) P(x, y, y < 6 ? h3 : x > 19 ? h2 : hc2); P(6, 10, h2, 20, 1); P(14, 5, '#fff2b0', 4, 3); }
      if (k === 'helmet' || k === 'horned') { for (let y = 4; y < 12; y++) for (let x = 7; x < 25; x++) if (inFace(x, y + 3)) P(x, y, y < 6 ? h3 : x > 19 ? h2 : hc2); P(7, 11, h2, 18, 1); P(15, 11, h2, 2, 6); if (k === 'horned') { for (let i = 0; i < 5; i++) { P(5 - (i > 2 ? 1 : 0), 9 - i, '#e8e0c8'); P(26 + (i > 2 ? 1 : 0), 9 - i, '#d0c8b0'); } } }
      if (k === 'hood' || k === 'cowl') { for (let y = 3; y < 28; y++) for (let x = 4; x < 28; x++) { const out = ((x - 15.5) / 10) ** 2 + ((y - 15) / 12) ** 2 <= 1, inn = ((x - 15.5) / 6.8) ** 2 + ((y - 16.5) / 7.8) ** 2 <= 1; if (out && !inn) P(x, y, x < 10 ? h3 : x > 21 ? h2 : hc2); } }
      if (k === 'chef') { for (let y = 0; y < 10; y++) for (let x = 8; x < 24; x++) if (((x - 15.5) / 8) ** 2 + ((y - 4.5) / 5) ** 2 <= 1 || y >= 7) P(x, y, x > 19 ? '#d8d0c4' : '#f8f4ec'); P(8, 9, '#c8c0b4', 16, 1); }
      if (k === 'kerchief') { for (let y = 5; y < 12; y++) for (let x = 7; x < 25; x++) if (inFace(x, y + 2)) P(x, y, x > 19 ? h2 : hc2); for (let x = 9; x < 23; x += 3) P(x, 8, h3); P(22, 12, hc2, 3, 3); }
      if (k === 'tricorn') { P(4, 8, h2, 24, 2); for (let y = 2; y < 8; y++) P(9, y, hc2, 14); P(9, 2, h3, 14, 1); P(14, 5, '#d8b040', 4, 1); }
      if (k === 'brim') { P(4, 9, h2, 24, 2); for (let y = 4; y < 9; y++) P(10, y, hc2, 12); P(10, 4, h3, 12, 1); }
      if (k === 'circlet') { P(8, 10, hc2, 16, 1); P(15, 8, hc2, 2, 2); P(15, 9, '#b88af8', 2, 1); }
      if (k === 'plume') { for (let y = 4; y < 12; y++) for (let x = 7; x < 25; x++) if (inFace(x, y + 3)) P(x, y, y < 6 ? h3 : x > 19 ? h2 : hc2); P(7, 11, h2, 18, 1); for (let i = 0; i < 6; i++) P(15 + i, 4 - Math.floor(i / 2), '#d83a2a', 2, 2); }
    }
    if (L.earring) P(23, 18, '#e8c040');
    const A = DQ.pixelArt; if (K > 1) return fine(g, L, fr, K);
    outline(g); return (A && A.hires ? A.hires(c) : c).toDataURL();
  };
  /* one pixel size (owner, 5 Dec 2026): a portrait shown at k times its 32 x 32 is drawn at k times the detail. The
     portrait painted above (before its outline) is carried onto the fine grid, its stairs cut into fine diagonals
     (A.fineSmooth), then outlined in one fine pixel and touched by hand at the new detail: a catchlight and a lower lid
     in each eye, a lit edge on the nose, a parted line in the lips, a fine highlight in the hair. */
  const fine = (g, L, fr, K) => { const A = DQ.pixelArt, W = 32 * K, src = g.getImageData(0, 0, 32, 32).data, hex = i => src[i + 3] ? (src[i] << 16 | src[i + 1] << 8 | src[i + 2]) + 1 : 0;
    let C = new Array(W * W); for (let Y = 0; Y < W; Y++) for (let X = 0; X < W; X++) C[Y * W + X] = hex((((Y / K) | 0) * 32 + ((X / K) | 0)) * 4);
    if (A && A.fineSmooth) C = A.fineSmooth(C, W, W, K);
    const c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d'), im = x.createImageData(W, W), d = im.data;
    for (let i = 0; i < C.length; i++) { const v = C[i]; if (!v) continue; const n = v - 1; d[i * 4] = n >> 16; d[i * 4 + 1] = n >> 8 & 255; d[i * 4 + 2] = n & 255; d[i * 4 + 3] = 255; }
    /* the outline, one fine pixel: every empty fine pixel touching the portrait takes a deep, cool shade of what it touches */
    const s2 = new Uint8ClampedArray(d), at = (X, Y) => X >= 0 && Y >= 0 && X < W && Y < W && s2[(Y * W + X) * 4 + 3] ? (Y * W + X) * 4 : -1;
    for (let Y = 0; Y < W; Y++) for (let X = 0; X < W; X++) { const i = (Y * W + X) * 4; if (s2[i + 3]) continue; const n = [at(X, Y + 1), at(X + 1, Y), at(X, Y - 1), at(X - 1, Y)].find(v => v >= 0); if (n == null) continue;
      d[i] = Math.round(s2[n] * .26 + 16 * .74); d[i + 1] = Math.round(s2[n + 1] * .26 + 12 * .74); d[i + 2] = Math.round(s2[n + 2] * .26 + 34 * .74); d[i + 3] = 255; }
    x.putImageData(im, 0, 0);
    const q = 1 / K, F = (col, a, b, w = q, h = q) => { x.fillStyle = col; x.fillRect(Math.round(a * K), Math.round(b * K), Math.max(1, Math.round(w * K)), Math.max(1, Math.round(h * K))); };
    const sk = SKIN[L.skin] || SKIN.light, [hc, hs] = L.hair || ['#5a3a20', 'short'];
    if (!fr.blink && !L.glow) for (const ex of [12, 18]) { F('#2a2018', ex, 17 - q, 2, q); F('#ffffff', ex + q, 15 + q); F(shade(sk[0], -.12), ex, 17, 2, q); } /* catchlight, the iris's lower edge, a lower lid */
    else if (L.glow && !fr.blink) for (const ex of [12, 18]) F('#fffbe0', ex + q, 15 + q);
    F(shade(sk[0], .2), 16, 17, q, 2 - q); F(sk[2], 16 + 1 - q, 18 + 1 - q, q, q); /* the nose: lit down its left side, a shadow under the tip */
    if (!L.grin) { F(shade('#8a4434', -.3), 14 + q, 21 + q, 4 - 2 * q, q); F(shade('#8a4434', .35), 15, 22 - q, 2, q); } /* the lips: parted, the lower one catching the light */
    if (['short', 'braids', 'long', 'bun', 'wild'].includes(hs) && !(L.hat && ['hood', 'cowl', 'helmet', 'horned', 'chef', 'plume', 'minecap'].includes(L.hat[0]))) for (let i = 0; i < 5; i++) F(shade(hc, .45), 10 + i * 1.5 + q, 8 + (i % 2) * q); /* a fine sheen along the hair */
    if (A && A.finishCanvas) A.finishCanvas(c, 0); /* the bold finish, as on the hero and the creatures (owner, 12 Dec 2026) */
    const u = c.toDataURL(); if (A && A.setLogical) A.setLogical(u, 32, 32); return u; };
  const cache = {};
  /* k: drawn at k times the detail, for a portrait shown at k times its size (folkPortrait picks it from the size) */
  const kOf = k => { const A = DQ.pixelArt; return A && A.fineK ? A.fineK(k) : 1; };
  DQ.folkUrl = (f, k = 1) => { const K = kOf(k), id = K > 1 ? f.id + '@' + K : f.id; return cache[id] || (cache[id] = paint(f, {}, K)); };
  /* the same portrait in an idle-life frame; key: 'e' eager, 'b' blink, 'r' breathe, in that order (js/life_rules.js
     portraitKey); '' is the plain portrait */
  DQ.folkFrameUrl = (f, key = '', k = 1) => { if (!key) return DQ.folkUrl(f, k); const K = kOf(k), id = f.id + ':' + key + (K > 1 ? '@' + K : ''); return cache[id] || (cache[id] = paint(f, { eager: key.includes('e'), blink: key.includes('b'), breathe: key.includes('r') }, K)); };
  /* the whole scale a box shows the 32 x 32 portrait at (64 is 2, 192 is 6); a size that is not a whole multiple keeps the plain drawing */
  DQ.folkK = size => (size % 32 === 0 && size >= 64 ? size / 32 : 1);
  DQ.folkPortrait = (giver, size = 64, cls = '') => { const f = DQ.folkOf(giver), k = DQ.folkK(size); return f ? `<img class="px folk-face ${cls}" data-folk="${f.id}"${k > 1 ? ` data-fk="${k}"` : ''} src="${DQ.folkUrl(f, k)}" width="${size}" height="${size}" alt="${esc(f.n)}">` : ''; };

  /* what you know: a note shows once its quest is finished; "meet" once any of their quests is under way */
  const qs = f => D.QUESTS.filter(q => q.giver === f.n);
  const met = f => f.drifter ? !!(DQ.rookMet && DQ.rookMet()) : qs(f).some(q => ['active', 'ready', 'done'].includes(DQ.questState(q)));
  const known = f => f.notes.filter(([k]) => k === 'meet' ? met(f) : k.startsWith('rook:') ? (DQ.rookBeat ? DQ.rookBeat() : 0) >= +k.slice(5) : DQ.questState(D.QM[k] || {}) === 'done');
  DQ.folkMet = () => F.filter(met);
  /* the states of someone's quests as the journal shows them (js/life.js reads it for their mood) */
  DQ.folkQuestStates = id => { const f = F.find(x => x.id === id); return f ? qs(f).map(q => DQ.questState(q)) : []; };

  /* a quiet line in the bell when you learn something new about someone (no pop-up, no count of what is left) */
  const sync = () => {
    const st = S(); if (!st || !st.q) return; const first = !st.folkSeen; st.folkSeen = st.folkSeen || {};
    for (const f of F) { const n = known(f).length, was = st.folkSeen[f.id] || 0;
      if (n > was && !first) DQ.notify({ kind: 'folk', key: 'folk:' + f.id + ':' + n, icon: 'users', col: '#d8a64a', page: 'people', title: was ? `You learned something about ${f.n}` : `You met ${f.n}`, text: known(f)[n - 1][1], sound: false });
      st.folkSeen[f.id] = Math.max(was, n); }
  };
  DQ.on && DQ.on('quests', () => setTimeout(sync, 0)); DQ.on && DQ.on('warrant', () => setTimeout(sync, 0));

  /* ---------- People page ---------- */
  UI.V.people = () => {
    const ppl = DQ.folkMet(); if (!ppl.length) return `<section class="panel"><h2>People</h2>${UI.emptyState('bench', 'An empty bench. Everyone is busy, or hiding.', 'Accept a quest and the person who gave it will appear here.')}</section>`;
    const sel = ppl.find(f => f.id === UI.tab.folk) || ppl[0]; UI.tab.folk = sel.id;
    const list = ppl.map(f => `<button class="folk-card ${f === sel ? 'on' : ''}" data-do="folk" data-a="${f.id}" aria-pressed="${f === sel}"><img class="px folk-face" data-folk="${f.id}" data-fk="2" src="${DQ.folkUrl(f, 2)}" width="64" height="64" alt=""><b>${esc(f.n)}</b><small>${esc(f.drifter ? 'On the road' : D.TOWN[f.town].name)}</small></button>`).join('');
    const done = qs(sel).filter(q => DQ.questState(q) === 'done');
    const personality=DQ.folkPersonality?.(sel.n);
    const notes = known(sel).map(([, t]) => `<li>${esc(t)}</li>`).join('');
    return `<div class="folk-layout"><nav class="panel folk-list" aria-label="People you have met"><div class="phead"><h2>People</h2><small>${ppl.length} met</small></div><div class="folk-grid">${list}</div></nav>
      <section class="panel folk-detail"><div class="folk-head"><img class="px folk-face big" data-folk="${sel.id}" data-fk="4" src="${DQ.folkUrl(sel, 4)}" width="128" height="128" alt="${esc(sel.n)}"><div><h2>${esc(sel.n)}</h2><small>${esc(sel.role)} · ${esc(sel.drifter ? 'On the road' : D.TOWN[sel.town].name)}</small></div></div>
      ${personality?`<div class="folk-personality"><p>${esc(personality.outlook)}</p><p><b>Mostly talks about</b> ${esc(personality.major[0].toLowerCase()+personality.major.slice(1))}.</p><p><b>Also fond of</b> ${esc(personality.minor[0].toLowerCase()+personality.minor.slice(1))}.</p></div>`:''}<div class="k">What you know</div><ul class="folk-notes">${notes}</ul>
      ${done.length ? `<div class="k">You have helped with</div><div class="folk-quests">${done.map(q => `<span class="chip">${ico(q.main ? 'star' : 'quest')}${esc(q.name)}</span>`).join('')}</div>` : ''}</section></div>`;
  };
  UI.DO.folk = id => { UI.tab.folk = id; UI.render(false); };
  UI.DO.folkfrom = giver => { const f = DQ.folkOf(giver); if (!f) return; if (met(f)) { UI.tab.folk = f.id; DQ.go('people'); } else DQ.toast && DQ.toast(`You will get to know ${f.n} as you help them.`); };
})();
