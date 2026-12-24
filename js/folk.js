/* Folk: the people who give quests. Each has a code-drawn pixel portrait (32 × 32, original art) shown on their quests,
   and a quiet record on the People page that grows as you finish their quests. Notes are never labelled as unlocks:
   the page only shows what you already know, with no counts or hints of what is missing. */
(() => {
  const DQ = window.DQ, D = DQ.data, UI = DQ.ui, S = () => DQ.S, { esc, ico } = DQ;

  /* look: skin, hair [colour, style], beard [colour, style], hat [kind, colour], clothes, extras */
  const SKIN = { fair: ['#f2c9a0', '#d9a77c', '#b9825c'], light: ['#e8b98e', '#cc9a70', '#a87650'], tan: ['#c98e5e', '#a87048', '#84553a'], brown: ['#9a6640', '#7c4f30', '#5e3a24'], deep: ['#6e4428', '#56331d', '#3e2414'], pale: ['#e6dccf', '#c8bcac', '#a89a88'], dwarf: ['#e0a882', '#c48a64', '#a06a48'] };
  const F = [
    { n: 'Old Brannoc', id: 'brannoc', town: 'willowbrook', role: 'Retired miner', look: { skin: 'light', hair: ['#d8d8d0', 'bald'], beard: ['#e8e8e0', 'long'], hat: ['cap', '#6a5038'], clothes: '#7a5a3a', soot: 1, old: 1 },
      notes: [['meet', 'Forty years down the old mine. Walks to the cold forge every morning and sits on the stool there until dinner time.'], ['mq_smithing', 'Kept Smith Edda’s hammer and notebook when she left for the mountains. He has read as far as page one, which is about sweeping up.'], ['miners_pick', 'Named the pit props in the old mine after the men he worked with. The pickaxe he gave you was a leaving present and had never been used.'], ['mb_silver', 'Said for years there was silver behind the north wall, and has now told everybody in the tavern that he said so.']] },
    { n: 'Whisper', id: 'whisper', town: 'mossbarrow', role: 'Pickpocket', look: { skin: 'fair', hair: ['#3a2a2a', 'short'], hat: ['hood', '#4a3a6a'], clothes: '#3a2e4a', freckles: 1, grin: 1 },
      notes: [['meet', 'Works the market on Thursdays and the harbour the rest of the week. Whisper is what the stallholders call her.'], ['mq_thieving', 'Took your purse to see if you’d chase her. Half your lesson fee went to the children who sleep at the mill.'], ['quick_fingers', 'Moves to Saltmere when the herring boats are in, because that’s when sailors get paid.']] },
    { n: 'Seamstress Hettie', id: 'hettie', town: 'willowbrook', role: 'Seamstress', look: { skin: 'fair', hair: ['#e8e4dc', 'bun'], clothes: '#8a6a9a', glasses: '#c8a050', old: 1, tape: 1 },
      notes: [['meet', 'Has made every coat in Withy Green for fifty years, and can tell whose is whose from the stitching.'], ['mq_crafting', 'Her hands shake, but she threads a needle first time. She kept a scrap of the first leather you sewed and put it in her button tin.']] },
    { n: 'Hunter Wynn', id: 'wynn', town: 'mossbarrow', role: 'Hunter', look: { skin: 'tan', hair: ['#8a4a24', 'short'], beard: ['#8a4a24', 'short'], hat: ['hood', '#3e5a2e'], clothes: '#4a5a32' },
      notes: [['meet', 'Lives in the last house before the trees. He’s easier to talk to when you’re both looking at a set of tracks.'], ['mq_ranged', 'Carved his first bow at nine, from a branch Old Tusk had snapped off. He still has the bow.'], ['boar_hunt', 'Puts out acorns for the young boars in a hard winter, then grumbles about boars.'], ['king_of_the_wood', 'One of Old Tusk’s tusks hangs over his door now. He sat looking at it all evening before he told you how the hunt went.']] },
    { n: 'Archivist Merrow', id: 'merrow', town: 'saltmere', role: 'Archivist', look: { skin: 'brown', hair: ['#1e2a40', 'long'], clothes: '#2e6a6a', glasses: '#c8c8d0', ink: 1 },
      notes: [['meet', 'Looks after the drowned library. Dries the pages on a washing line along the quay and brings them in when it rains.'], ['mq_magic', 'Reads the rescued pages aloud at night. The lamplighter says it’s mostly about tides.']] },
    { n: 'Elder Peg', id: 'wren', town: 'willowbrook', role: 'Village elder', look: { skin: 'light', hair: ['#c8c4bc', 'long'], clothes: '#5a7a4a', shawl: '#8a6a3a', old: 1 },
      notes: [['meet', 'Has run Withy Green through three bad winters and Grubnash. She sat with half the village when they were born.'], ['first_steps', 'Wouldn’t send you anywhere until you could cook. Her brother went off at sixteen with a loaf and came back in a week.'], ['wb_tattercaps', 'Knits hats for the tattercaps she catches, then lets them go. She has done about thirty.'], ['am_map', 'Used to walk out with the miller at Bramble Mill when they were both nineteen. She read his map twice and asked you to sit down.']] },
    { n: 'Sergeant Orrin', id: 'orrin', town: 'willowbrook', role: 'Village sergeant', look: { skin: 'light', hair: ['#6a4a2a', 'short'], beard: ['#6a4a2a', 'moustache'], hat: ['helmet', '#9aa4ac'], clothes: '#8a2a2a' },
      notes: [['meet', 'Withy Green’s only soldier. He is on the gate by six and polishes his helmet while the kettle boils.'], ['goblin_menace', 'Cuts a notch in the east gatepost after every goblin raid. He has started on the other gatepost.'], ['chiefs_end', 'Fought Grubnash once, eleven years ago, and lost. He told you the night you came back from the hill fort.'], ['bl_orrin', 'Walked to Saltmere to warn you, three days each way. He had never seen the sea and brought home a shell.']] },
    { n: 'Mabel the Cook', id: 'mabel', town: 'willowbrook', role: 'Cook', look: { skin: 'fair', hair: ['#c0602a', 'short'], hat: ['chef', '#f4f0e8'], clothes: '#e8e0d0', rosy: 1 },
      notes: [['meet', 'Cooks for half the village in a kitchen with one window. Supper is at six and there’s usually a spare plate.'], ['hungry_cook', 'Ate the burnt shrimp herself and gave you the good ones.'], ['wb_granary', 'Calls her best pie dish Gerald, after a man who never finished his dinner. There are goblin teeth marks in the rim.']] },
    { n: 'Granny Bramble', id: 'bramble', town: 'mossbarrow', role: 'Farmer', look: { skin: 'light', hair: ['#d0ccc4', 'short'], hat: ['kerchief', '#b03a2a'], clothes: '#4a6a3a', rosy: 1, old: 1 },
      notes: [['meet', 'Runs the oldest farm in Mossbarrow. She was up a ladder mending the barn roof when you met.'], ['egg_hunt', 'Knows every hen by name. The fat speckled one is Duchess, and she has the nest box by the chimney.'], ['mb_bellhares', 'Was born the night the bellhares came down to the farm. She leaves a carrot at the edge of the field every year on her birthday.'], ['am_box', 'The miller was her brother. She has his last note in the tea caddy.'], ['bl_ring', 'Cried when the bell rang again, and said it was the wind.'], ['room_for_one_more', 'Keeps animals in twos so none of them is lonely: two hens on her lap, two cats by the stove, two goats in the good parlour.']] },
    { n: 'Harbourmaster Ilsa', id: 'ilsa', town: 'saltmere', role: 'Harbourmaster', look: { skin: 'tan', hair: ['#e0c070', 'braids'], hat: ['tricorn', '#1e2a44'], clothes: '#2a3a5a', earring: 1 },
      notes: [['meet', 'Runs Saltmere harbour. She can tell you who is in which berth, how long they’ve been there and what they owe.'], ['captains_bane', 'Barnacle’s crew took her first ship. She got the bell rope back and keeps it on her desk.'], ['bl_ledger', 'Read the smugglers’ ledger at one sitting. She found three of her own warehouse keys listed in it.'], ['bl_tide', 'Rang each of the bells herself before it was sent home. She couldn’t lift a cup for a week.']] },
    { n: 'Mother Silt', id: 'silt', town: 'saltmere', role: 'Smuggler queen', look: { skin: 'tan', hair: ['#9a948a', 'long'], hat: ['kerchief', '#3a2a4a'], clothes: '#3a3a2a', shawl: '#5a2a3a', earring: 1, old: 1 },
      notes: [['meet', 'Keeps the coves’ accounts. Every family out there has a page, and hardly any of them are in debt.'], ['bl_ledger', 'Has your name in the ledger now, under people she owes.'], ['bl_tide', 'Knew which wreck the bells were in and told you for nothing. Ilsa is still trying to work out why.']] },
    { n: 'Chef Piers', id: 'piers', town: 'saltmere', role: 'Chef', look: { skin: 'pale', hair: ['#1a1a1a', 'short'], beard: ['#1a1a1a', 'moustache'], hat: ['chef', '#f4f0e8'], clothes: '#e8e0d0' },
      notes: [['meet', 'Saltmere’s only chef. He cooks the harbour feast on his own and is cross about it from May onwards.'], ['salt_cod', 'Learned to cook on a whaler, for thirty men in bad weather. The salt cod recipe belongs to the ship’s old cook, and he writes to her.']] },
    { n: 'Smith Tolla', id: 'tolla', town: 'saltmere', role: 'Smith', look: { skin: 'deep', hair: ['#141414', 'short'], clothes: '#6a4a2a', apron: '#4a3020', soot: 1 },
      notes: [['meet', 'Does the harbour’s ironwork: chain, hinges, anchors and about four thousand nails a month.'], ['forged_in_salt', 'Keeps time with the tide bell when she’s hammering. While it was missing she bent a lot of nails.'], ['sm_fleet', 'Named the first boat of the new fleet after her mother, and let the crew think the harbourmaster chose it.']] },
    { n: 'Foreman Dagna', id: 'dagna', town: 'ironpeak', role: 'Mine foreman', look: { skin: 'dwarf', hair: ['#b0482a', 'braids'], hat: ['minecap', '#d8b040'], clothes: '#5a4a3a' },
      notes: [['meet', 'Has run Cold Edge’s deep shafts for thirty years without losing a miner. She counts everybody out herself.'], ['deep_vein', 'Can tell good ore from bad by the sound it makes on the floor. She did it four times running with her eyes shut.'], ['ip_gold', 'Wants the hall doors gilded again. Her grandmother saw them shine once, at a wedding, and talked about it for years.']] },
    { n: 'Hearthkeeper Brunn', id: 'brunn', town: 'ironpeak', role: 'Hearthkeeper', look: { skin: 'dwarf', hair: ['#c0602a', 'short'], beard: ['#c0602a', 'full'], hat: ['wool', '#8a3a2a'], clothes: '#6a4a2e', rosy: 1 },
      notes: [['meet', 'Keeps the great hearth at Cold Edge. It was lit before he was born and he sleeps next to it.'], ['frozen_catch', 'Hums while he cooks for three hundred. His father hummed the same tune, and only ever the first half of it.'], ['ip_frostpelt', 'Gave his own coat to the lad on the night watch, then complained about the draught until breakfast.']] },
    { n: 'Smith Grotta', id: 'grotta', town: 'ironpeak', role: 'Smith', look: { skin: 'dwarf', hair: ['#1e1a18', 'bald'], beard: ['#1e1a18', 'braided'], clothes: '#4a3a2e', apron: '#3a2a1e', soot: 1 },
      notes: [['meet', 'Makes tools for the whole hold and most of the locks. Her door is open but she doesn’t look up.'], ['dwarven_steel', 'Calls you kin now. The last person from outside she said it to was twenty years ago.']] },
    { n: 'Captain Hrod', id: 'hrod', town: 'ironpeak', role: 'Captain of the watch', look: { skin: 'dwarf', hair: ['#9a9a94', 'short'], beard: ['#b4b4ac', 'full'], hat: ['horned', '#8a949c'], clothes: '#3a4a5a', scar: 1, old: 1 },
      notes: [['meet', 'The scar is from a troll. He was nineteen and on his first patrol, and he tells it quite well.'], ['ip_chimes', 'Takes the four o’clock watch himself, which is the coldest, and tells the others he likes the quiet.'], ['ip_raiders', 'Knows every watchman’s family. When somebody’s hurt he takes sweets round for the children.'], ['frostmaw_hunt', 'Has watched Frostmaw’s ridge every winter of his life. When the pass opened he laughed, and two of the watch had never heard him do it.']] },
    { n: 'Boatwright Sorrel', id: 'sorrel', town: 'gloomfen', role: 'Boatwright', look: { skin: 'brown', hair: ['#2a2018', 'short'], beard: ['#2a2018', 'stubble'], hat: ['brim', '#4a5030'], clothes: '#3e4a2e' },
      notes: [['meet', 'Builds flat-bottomed boats for bog water. People come from the coast to look at them.'], ['gf_lanterns', 'Lights a lantern when a boat goes out, and sits up until it’s back.'], ['gf_rivets', 'Keeps a rivet from every boat the fen has sunk, in a jar by the door. He knows which is which.']] },
    { n: 'Nan Poole', id: 'lysa', town: 'gloomfen', role: 'Gravewarden', look: { skin: 'pale', hair: ['#e8e8f0', 'long'], hat: ['hood', '#1e1e28'], clothes: '#24242e' },
      notes: [['meet', 'Looks after the fen graves. Some of them open again after heavy rain, and she goes out and closes them.'], ['gf_reeds', 'Walks the path to Morwenna’s hut every evening, as far as the reeds, and then turns round.'], ['witchs_bane', 'Morwenna was her sister. They shared a bedroom until Nan was seventeen.']] },
    { n: 'Mother Alder', id: 'alder', town: 'gloomfen', role: 'Herb-wife', look: { skin: 'deep', hair: ['#8a9a7a', 'wild'], clothes: '#4a5a3a', shawl: '#6a7a4a', old: 1 },
      notes: [['meet', 'Has a stall of roots and bottles by the ferry. Most of the fen owes her for a cough.'], ['gf_wraithlight', 'Leaves a candle in the window and a spoon beside the pot, in case somebody comes in late.']] },
    { n: 'Dob the smith', id: 'kael', town: 'emberfall', role: 'Magmasmith', look: { skin: 'deep', hair: ['#141414', 'bald'], clothes: '#6a2a1a', glasses: '#e88a2a', soot: 1 },
      notes: [['meet', 'Works runite in the lava tubes with his sleeves cut off. He gets through a barrel of water a day.'], ['ef_glass', 'Picks the best bits of glass out of the slag and saves them for the garrison children.']] },
    { n: 'Quartermaster Bax', id: 'vess', town: 'emberfall', role: 'Quartermaster', look: { skin: 'tan', hair: ['#5a3a20', 'short'], hat: ['beret', '#9a2a24'], clothes: '#4a3a2a', scar: 1 },
      notes: [['meet', 'Looks after the garrison stores. She counts the rations at night and again in the morning.'], ['drakehide_deal', 'Was a ranger for nine years. She still checks the stitching on every drakehide coat before it goes out.'], ['ef_anglers', 'Salted the anglerfish for the wardens’ march and packed one over, in case her count was wrong.']] },
    { n: 'Brother Aldous', id: 'aldous', town: 'skyreach', role: 'Monk', look: { skin: 'light', hair: ['#7a5a3a', 'tonsure'], hat: ['cowl', '#b8b0a0'], clothes: '#a8a090', grin: 1 },
      notes: [['meet', 'The youngest monk at Highstairs. He does the shopping, which is four hundred steps each way.'], ['sr_feathers', 'Writes a name on every prayer flag. Yours is on the blue one by the steps.'], ['af_star', 'Saw the star fall from the top terrace. He has drawn it twenty times and says none of them look right.']] },
    { n: 'Abbot Tull', id: 'seren', town: 'skyreach', role: 'Abbot', look: { skin: 'fair', hair: ['#d8dce4', 'long'], hat: ['cowl', '#5a6a8a'], clothes: '#4a5a7a', old: 1 },
      notes: [['meet', 'Runs the monastery. She lets you finish a sentence, waits, and then answers.'], ['sr_astral', 'The cracked bells were cast in her first year as abbot. She chose the metal, and it was the wrong metal.'], ['sr_hermit', 'Lived with the gale hermits for six years before she came to the monastery. She wrote the riddles.'], ['storm_breaker', 'Tied the first rope of the new sky bridge, and was first to walk across it.']] },
    { n: 'The Last Herald', id: 'herald', town: 'hollow', role: 'Herald', look: { skin: 'pale', hair: ['#2a2234', 'long'], hat: ['circlet', '#c8c8d8'], clothes: '#3a2a4a', glow: '#b88af8' },
      notes: [['meet', 'Carries a list of the people who lived here, and adds to it when another one comes back to them.'], ['hc_echoes', 'Knew one of the echoes by its cough. They wouldn’t tell you who it was.'], ['hc_threads', 'Was a herald at the Hollow King’s court. The job was mostly reading out who had arrived for dinner.'], ['crownfall', 'Read the whole list aloud at the drowned throne. It took until dark. The list is still there, under a stone.']] },
    { n: 'Hester', id: 'hester', town: 'hollow', role: 'Innkeeper', look: { skin: 'tan', hair: ['#8a8a86', 'bun'], hat: ['kerchief', '#7a3a2a'], clothes: '#5a4a3a', apron: '#d8d0c0', old: 1 },
      notes: [['meet', 'Has kept the one lit inn in the Hollow Crown for eleven years. She airs all nine rooms on Mondays.'], ['hc_soup', 'Writes every customer in a book. You’re the first name in it for eleven years, so it took her a while to find a pen.'], ['hc_ledgers', 'Used to cook for the King. She remembers which town each of the spoons came from.'], ['hc_lamps', 'Put her own lamp in your window and lit a new one at the inn.']] },
    { n: 'Warden Ignis', id: 'ignis', town: 'emberfall', role: 'Warden', look: { skin: 'tan', hair: ['#c83a1a', 'long'], hat: ['plume', '#b8803a'], clothes: '#7a2a1a' },
      notes: [['meet', 'Leads the wardens of Smeltham. When Pyrrhax burns a banner she cuts out a new one that night.'], ['ef_hounds', 'Knows the hounds’ calls, and they come to hers. It took her two summers.'], ['wyrm_slayer', 'Sewed a new banner the night Pyrrhax fell. Your name is in the bottom corner, quite small.']] },
    { n: 'Foreman Dunmore', id: 'dunmore', town: 'ironpeak', role: 'Mine foreman', look: { skin: 'dwarf', hair: ['#6a4a2a', 'short'], beard: ['#6a4a2a', 'full'], hat: ['minecap', '#d8b040'], clothes: '#4a4a3a' },
      notes: [['meet', 'Checks every lamp himself before a shift, then checks the first one again.'], ['al_lantern', 'The lamplighter was his father. He was on the wrong side of a rockfall on a Friday.'], ['al_rest', 'Keeps the finished lens on his desk. He lights it at ten to six, when his father used to go down.']] },
    { n: 'The Last Warden', id: 'warden', town: 'hollow', role: 'Warden of the crater', look: { skin: 'pale', hair: ['#c8ccd8', 'long'], beard: ['#c8ccd8', 'long'], hat: ['hood', '#4a4e64'], clothes: '#3a3e54', glow: '#e8e0a0', old: 1 },
      notes: [['meet', 'Guards the crater. There were twelve wardens once, and a rota.'], ['af_home', 'Watched the star go home, and stood there for a good while after it had gone.']] },
    { n: 'Fencing-master Corwen', id: 'corwen', town: 'willowbrook', role: 'Fencing master', look: { skin: 'tan', hair: ['#4a4a52', 'short'], beard: ['#4a4a52', 'moustache'], hat: ['beret', '#2e4a6a'], clothes: '#d8d0c0', scar: 1 },
      notes: [['meet', 'Runs the duelling circuit from a chalk ring behind the granary. He draws it fresh every morning and it comes out slightly egg-shaped.'], ['ladder_melee', 'Lost the old master’s place by one touch, a long time ago. He’ll show you where it landed.']] },
    { n: 'Fletcher Sibbie', id: 'sibbie', town: 'mossbarrow', role: 'Fletcher', look: { skin: 'brown', hair: ['#2a1e18', 'braids'], hat: ['kerchief', '#7a8a3a'], clothes: '#5a6a3a', freckles: 1, grin: 1 },
      notes: [['meet', 'Makes the arrows for the shooting match and paints the gold herself. There is always a feather behind one ear and she can never find it.'], ['ladder_ranged', 'Keeps the scores and has never entered. Wynn says she’d win.']] },
    { n: 'Examiner Pell', id: 'pell', town: 'saltmere', role: 'Examiner', look: { skin: 'pale', hair: ['#b8b0a4', 'bun'], clothes: '#3a3a5a', glasses: '#c8c8d0', ink: 1, old: 1 },
      notes: [['meet', 'Sets the papers for the Examination. She has failed three archmages, one of them twice.'], ['ladder_magic', 'Keeps everybody’s first paper in a drawer. There’s a scorch mark on yours.']] },
    { n: 'Coach Marro', id: 'marro', town: 'ironpeak', role: 'Coach', look: { skin: 'brown', hair: ['#3a2a1e', 'short'], beard: ['#3a2a1e', 'stubble'], hat: ['wool', '#c8503a'], clothes: '#3e5a6a', grin: 1 },
      notes: [['meet', 'Runs the gauntlet’s top stations and times every lap with a sand-glass. The sand-glass is a bit slow.'], ['guild_athletics_welcome', 'Has run the pass road every morning for forty years, up and back, before breakfast.'], ['guild_athletics_specialist', 'Wrote your best times on the wall of the hut, just under her own.']] },
  ];
  /* Rook (owner, 7 Dec 2026): the one man behind every Wanted warrant, met on the board, never in a town. He tells his
     story a piece at a time, one piece for each region whose warrants you start serving (DQ.rookBeat, js/wanted.js). */
  F.push({ n: 'Rook', id: 'rook', town: 'willowbrook', drifter: 1, role: 'Writes the warrants', look: { skin: 'light', hair: ['#2a2018', 'short'], beard: ['#2a2018', 'short'], hat: ['brim', '#2a2a30'], clothes: '#3e3630', scar: 1 },
    notes: [['meet', 'Pins his warrants up before it’s light and leaves. Pays the exact amount, in old Withy Green coins.'],
      ['rook:1', 'Knew which belfry step creaks before you’d told him.'],
      ['rook:2', 'Asked if Peg still has the noon bell’s rope on her desk. He’d gone before you answered.'],
      ['rook:3', 'His name is Rook Harrow. The Harrows rang Withy Green’s bell for three generations.'],
      ['rook:4', 'The bells were taken by the King’s hired crews, with carts and swords, one town after another. The towns fought them. People call it the Bell Raids now.'],
      ['rook:5', 'His mother and father were the bell-ringers. They held the belfry door and they were killed there.'],
      ['rook:6', 'He was nine, and they had put him in the bell pit under the floor. He heard the crew’s captain laughing. He has listened for that laugh in every town since.'],
      ['rook:7', 'Every warrant he pinned cleared a road the crews used. He has been following them, and you’ve been going ahead of him.'],
      ['rook:8', 'The crews worked for the Hollow King. Rook means to be there when you find him. He says you don’t have to wait for him.']] });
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
  /* a face of their own (js/pixel_faces.js), as it was placed: no finishing pass. K 2, 4 and 6 are the 64 grid at 1, 2 and
     3 times; 1.5 and 3 (a 48 or a 96 box) are its head and shoulders at 1 and 2 times; 1 is the 32 x 32 drawing, or the
     whole 64 on a screen with the dots for it */
  const face = (f, fr, K) => { const FX = DQ.faces, PA = DQ.pixelArt; if (!FX || !FX.has(f.id)) return null;
    const crop = K === 1.5 || K === 3, small = K === 1 && !dense(), src = small ? FX.small(f.id, fr) : FX.grid(f.id, fr), w = small ? 32 : 64, n = small ? 32 : crop ? 48 : 64, x0 = crop ? 8 : 0, s = crop ? K / 1.5 : Math.max(1, Math.floor(K / 2));
    const c = document.createElement('canvas'); c.width = c.height = n * s; const g = c.getContext('2d');
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const col = src[y * w + x + x0]; if (col) { g.fillStyle = col; g.fillRect(x * s, y * s, s, s); } }
    const u = c.toDataURL(); if (PA && PA.setLogical) PA.setLogical(u, crop ? 48 : 32, crop ? 48 : 32); return u; };
  const dense = () => (window.devicePixelRatio || 1) * (DQ.zoom || 1) >= 1.75;
  const paint = (f, fr = {}, K = 1) => { const own = face(f, fr, K); if (own) return own; if (K === 1.5) K = 1; const PA = DQ.pixelArt, PE = PA && PA.PEOPLE;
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
  const kOf = k => { const A = DQ.pixelArt, K = A && A.fineK ? A.fineK(k) : 1; return K > 1 && k === 1.5 ? k : K; }, tag = K => (K > 1 ? '@' + K : dense() ? '+' : '');
  DQ.folkUrl = (f, k = 1) => { const K = kOf(k), id = f.id + tag(K); return cache[id] || (cache[id] = paint(f, {}, K)); };
  /* the same portrait in an idle-life frame; key: 'e' eager, 'b' blink, 'r' breathe, in that order (js/life_rules.js
     portraitKey); '' is the plain portrait */
  DQ.folkFrameUrl = (f, key = '', k = 1) => { if (!key) return DQ.folkUrl(f, k); const K = kOf(k), id = f.id + ':' + key + tag(K); return cache[id] || (cache[id] = paint(f, { eager: key.includes('e'), blink: key.includes('b'), breathe: key.includes('r') }, K)); };
  /* the whole scale a box shows the 32 x 32 portrait at (64 is 2, 192 is 6); a size that is not a whole multiple keeps the plain drawing */
  DQ.folkK = size => (size === 48 && DQ.faces ? 1.5 : size % 32 === 0 && size >= 64 ? size / 32 : 1);
  DQ.folkPortrait = (giver, size = 64, cls = '') => { const f = DQ.folkOf(giver), k = DQ.folkK(size); return f ? `<img class="px folk-face ${cls}" data-folk="${f.id}"${k > 1 ? ` data-fk="${k}"` : ''} src="${DQ.folkUrl(f, k)}" width="${size}" height="${size}" alt="${esc(f.n)}">` : ''; };

  /* what you know: a note shows once its quest is finished; "meet" once any of their quests is under way */
  const qs = f => D.QUESTS.filter(q => q.giver === f.n);
  const met = f => f.drifter ? !!(DQ.rookMet && DQ.rookMet()) : qs(f).some(q => ['active', 'ready', 'done'].includes(DQ.questState(q))) || DQ.talkedTo(f.n);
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
    const ppl = DQ.folkMet(); if (!ppl.length) return `<section class="panel"><h2>People</h2>${UI.emptyState('bench', 'You haven’t helped anybody yet.', 'Accept a quest and the person who gave it will appear here.')}</section>`;
    const sel = ppl.find(f => f.id === UI.tab.folk) || ppl[0]; UI.tab.folk = sel.id;
    const list = ppl.map(f => `<button class="folk-card ${f === sel ? 'on' : ''}" data-do="folk" data-a="${f.id}" aria-pressed="${f === sel}"><img class="px folk-face" data-folk="${f.id}" data-fk="2" src="${DQ.folkUrl(f, 2)}" width="64" height="64" alt=""><b>${esc(f.n)}</b><small>${esc(f.drifter ? 'On the road' : D.TOWN[f.town].name)}</small></button>`).join('');
    const done = qs(sel).filter(q => DQ.questState(q) === 'done');
    const notes = known(sel).map(([, t]) => `<li>${esc(t)}</li>`).join('');
    return `<div class="folk-layout"><nav class="panel folk-list" aria-label="People you have met"><div class="phead"><h2>People</h2><small>${ppl.length} met</small></div><div class="folk-grid">${list}</div></nav>
      <section class="panel folk-detail"><div class="folk-head"><img class="px folk-face big" data-folk="${sel.id}" data-fk="4" src="${DQ.folkUrl(sel, 4)}" width="128" height="128" alt="${esc(sel.n)}"><div><h2>${esc(sel.n)}</h2><small>${esc(sel.role)}, ${esc(sel.drifter ? 'On the road' : D.TOWN[sel.town].name)}</small></div></div>
      ${DQ.folkStays && DQ.folkStays(sel.id) ? `<p class="folk-stay">Staying at your ${esc(D.TOWN[DQ.folkStays(sel.id)].name.replace(/^The /, ''))} house.</p>` : ''}<ul class="folk-notes">${notes}</ul>
      ${done.length ? `<div class="k">You helped with</div><div class="folk-quests">${done.map(q => `<span class="chip">${ico(q.main ? 'star' : 'quest')}${esc(q.name)}</span>`).join('')}</div>` : ''}</section></div>`;
  };
  UI.DO.folk = id => { UI.tab.folk = id; UI.render(false); };
  UI.DO.folkfrom = giver => { const f = DQ.folkOf(giver); if (!f) return; if (met(f)) { UI.tab.folk = f.id; DQ.go('people'); } else DQ.toast && DQ.toast(`You will get to know ${f.n} as you help them.`); };
})();
