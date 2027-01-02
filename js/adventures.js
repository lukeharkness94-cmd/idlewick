/* Idlewick: adventures and rare discoveries.
   Discoveries are rare, once-per-save moments in ordinary play (a map in the bark, a lantern in the ore). Three of them
   open a handcrafted adventure: a short chain of ordinary quests that crosses skills and regions and ends with an
   artefact. Each artefact can be displayed in Withy Green as a village project with a visible change and a small
   lasting benefit. Everything reuses the existing quest, journey, project, notification and save systems. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, { esc, fmt } = DQ;
const S = () => DQ.S;
const disc = () => (S().disc = S().disc || {});
DQ.discovered = id => !!disc()[id];

/* ---------- Artefacts and finds: keepsakes, not trade goods ---------- */
const relic = (id, name, col, ic, desc) => { D.ITEMS[id] = { id, name, col, ic, val: 0, type: 'relic', desc }; };
relic('weathered_map', 'Weathered map', '#c8a870', 'scroll', 'A map of the old Bramble Mill, stained brown from the bark it was in.');
relic('rusted_lantern', 'Rusted lantern', '#b0784a', 'fire', 'A miner’s lantern with a lamplighter’s stamp on the base.');
relic('star_shard', 'Star shard', '#bfe8ff', 'gem', 'A splinter off a fallen star. It stays cold, even in your pocket.');
relic('millers_bell', 'The Miller’s Bell', '#d8b050', 'bell', 'The bell from Bramble Mill. They rang it when the harvest was in.');
relic('lamplighter_lens', 'Lamplighter’s Lens', '#ffe08a', 'gem', 'A crystal lens. Hold it up in a dark room and it finds some light from somewhere.');
relic('star_heart', 'Star-heart', '#e2d4ff', 'star', 'The middle of a fallen star, about as warm as a loaf.');

/* ---------- Discoveries ----------
   when(ev, key) decides eligibility; rate is the per-action chance; pity guarantees it after that many eligible actions. */
const T = () => S().town;
D.DISCOVERIES = {
  weathered_map: { name: 'A map in the bark', place: 'willowbrook', text: 'There’s a folded map inside an old oak you’ve just split. It shows a mill past Mossbarrow, with two circles drawn round it.', when: (ev) => ev === 'chop' && ['willowbrook', 'mossbarrow'].includes(T()) && DQ.lvl('woodcutting') >= 10, rate: 1 / 600, pity: 1500, item: 'weathered_map', quest: 'am_map' },
  rusted_lantern: { name: 'A lantern in the ore', place: 'ironpeak', text: 'Your pick hits brass. There’s a miner’s lantern in the seam, with the glass unbroken and a lamplighter’s stamp on the base.', when: (ev) => ev === 'mine' && T() === 'ironpeak', rate: 1 / 600, pity: 1500, item: 'rusted_lantern', quest: 'al_lantern' },
  star_shard: { name: 'A shard of starlight', place: 'skyreach', text: 'Something drops past your ear and lands in the grass. It’s a splinter of star, too cold to hold for long.', when: (ev) => ['kill', 'catch'].includes(ev) && T() === 'skyreach', rate: 1 / 400, pity: 900, item: 'star_shard', quest: 'af_star' },
  forgotten_shrine: { name: 'The forgotten shrine', place: 'gloomfen', text: 'There’s a small stone shrine behind the reeds, green all over. You scrape the moss off and find a saucer, and somebody’s initials.', when: (ev) => ev === 'kill' && T() === 'gloomfen', rate: 1 / 300, pity: 400, reward: { coins: 800, xp: { hitpoints: 1500 } } },
  ashen_anvil: { name: 'The ashen anvil', place: 'emberfall', text: 'Your pick hits iron under a drift of warm ash. It’s a dwarven anvil, older than the town, and the face is still glowing. The runes along the side say to feed it fire.', when: (ev) => ev === 'mine' && T() === 'emberfall', rate: 1 / 400, pity: 800,
    choices: [
      { id: 'quench', label: 'Feed an ember core to the anvil', needItem: 'ember_core', text: 'The core sinks into the iron. The anvil rings once on its own, and the hammer sits better in your hand after that.', reward: { xp: { smithing: 6000, mining: 2000 } } },
      { id: 'citadel', label: 'Leave it to the Smeltham smiths', text: 'Four of Dob’s apprentices take it away on rollers. They pay you well for it.', reward: { coins: 1500 } }
    ] },
  lost_traveller: { name: 'A lost traveller', place: 'saltmere', text: 'A traveller is sitting on the jetty, wet through. They have been walking the wrong way since breakfast.', when: (ev) => ev === 'catch' && T() === 'saltmere', rate: 1 / 700, pity: 1500,
    choices: [
      { id: 'share', label: 'Share five cooked meals', need: 5, text: 'They eat all five. Then they show you how to spot the sandbanks where the fish gather, and set off again in the right direction.', reward: { xp: { fishing: 1500, cooking: 600 }, coins: 300 } },
      { id: 'directions', label: 'Point the way', text: 'They thank you and hurry off along the coast road.', reward: { coins: 60 } }
    ] }
};
/* An early, reliable discovery on the goblin hunt: a small choice between two kinds of help for the Grubnash fight. */
D.DISCOVERIES.goblin_satchel = { name: 'A goblin’s satchel', place: 'willowbrook', text: 'One of the goblins drops a satchel. Inside are a brass buckle, half a turnip and a note in capital letters: “ALL GOBLINS TO THE HILL FORT. PRACTISE WAR CRY. GRUBNASH.”',
  when: (ev, key) => ev === 'kill' && key === 'goblin' && T() === 'willowbrook', rate: 1 / 3, pity: 4,
  choices: [
    { id: 'orrin', label: 'Take the note to Sergeant Orrin (+60 Melee and Defence XP)', text: 'Orrin reads it twice. Then he shows you what a goblin does before a war cry: a deep breath, a stamp, then the shout.', reward: { xp: { melee: 60, defence: 60 } } },
    { id: 'buckle', label: 'Sell the brass buckle (+40 coins)', text: 'The smith gives you a fair price for the buckle. It would go some way towards a piece of armour.', reward: { coins: 40 } }
  ] };
const total = () => Object.keys(D.DISCOVERIES).length;

/* ---------- Three adventures, built from ordinary quests ---------- */
const Q = (id, town, name, giver, req, secret, blurb, obj, reward, chain, stage) => ({ id, town, name, giver, adv: 1, req, secret, blurb, obj, reward, adventure: chain, stage });
const ADVENTURES = {
  mill: { name: 'The Miller’s Map', stages: 3 },
  lantern: { name: 'The Lantern Under Cold Edge', stages: 3 },
  star: { name: 'The Fallen Star', stages: 3 }
};
D.ADVENTURES = ADVENTURES;
[
  Q('am_map', 'willowbrook', 'A Map in the Bark', 'Elder Peg', null, 'weathered_map', 'That’s the old Bramble Mill on your map, pet. We used to go dancing there when I was young, and it’s been shut since the miller went. I’d love to see it open again. Could you cut fifteen hazel logs for a new door, and cook yourself eight shrimp for the walk? Then go and see Granny Bramble. She knew him better than I did.',
    [{ ev: 'chop', key: 'hazel', n: 15, label: 'Chop 15 hazel logs for the mill door' }, { ev: 'deliver', key: 'shrimp', n: 8, label: 'Pack 8 cooked shrimp for the road' }], { xp: { woodcutting: 400, cooking: 200 }, coins: 120 }, 'mill', 1),
  Q('am_mill', 'mossbarrow', 'The Bramble Mill', 'Granny Bramble', 'am_map', 'weathered_map', 'You can see the old mill from here, dear, but the scarecrows have started walking about at night and they won’t let anybody near it. I’d love to go up and have a look round. Could you read about them in your field guide, and then move eight of them on for me?',
    [{ ev: 'guide', key: 'scarecrow', n: 1, label: 'Study the scarecrow in your field guide' }, { ev: 'kill', key: 'scarecrow', n: 8, label: 'Drive off 8 scarecrows at the mill' }], { xp: { melee: 1000 }, coins: 250 }, 'mill', 2),
  Q('am_box', 'mossbarrow', 'The Miller’s Strongbox', 'Granny Bramble', 'am_mill', 'weathered_map', 'That’s the miller’s strongbox you’ve found, dear, and it’s rusted shut. It says on the lid that it’s for whoever keeps the village fed, so I think it ought to be you. Smelt five bronze bars and we’ll have a key made. And bring in five harvests as well, because he’d have wanted you to earn it.',
    [{ ev: 'smelt', key: 'bar_bronze', n: 5, label: 'Smelt 5 bronze bars for a new key' }, { ev: 'harvest', key: '*', n: 5, label: 'Bring in 5 harvests, as the miller would have' }], { xp: { smithing: 600, farming: 400 }, coins: 400, items: { millers_bell: 1 } }, 'mill', 3),

  Q('al_lantern', 'ironpeak', 'A Lantern in the Ore', 'Foreman Dunmore', null, 'rusted_lantern', 'That lantern you found was my dad’s. That’s his stamp on it. He went down to the drowned gallery forty years ago and he never came back up. Forty-one years. I’d like to find out what happened. Could you clear the old shaft for me? It’s forty loads of ore, and I’ll need ten iron bars for the supports.',
    [{ ev: 'mine', key: '*', n: 40, label: 'Mine 40 ore to clear the old shaft' }, { ev: 'smelt', key: 'bar_iron', n: 10, label: 'Smelt 10 iron bars for supports' }], { xp: { mining: 2000, smithing: 1200 }, coins: 600 }, 'lantern', 1),
  Q('al_gallery', 'ironpeak', 'The Drowned Gallery', 'Foreman Dunmore', 'al_lantern', 'rusted_lantern', 'We can get into the gallery now, but there are a dozen raiders camping at this end, and there are four trolls asleep further in. I counted twice. Could you clear them out, so I can see how far he got? Read up on the trolls first. And if it’s too dangerous, come back, and we’ll leave it. I mean that.',
    [{ ev: 'guide', key: 'troll', n: 1, label: 'Study the mountain troll in your field guide' }, { ev: 'kill', key: 'raider', n: 12, label: 'Clear 12 raiders from the gallery' }, { ev: 'kill', key: 'troll', n: 4, label: 'Wake and defeat 4 trolls' }], { xp: { melee: 2500, defence: 2500 }, coins: 1200 }, 'lantern', 2),
  Q('al_rest', 'ironpeak', 'The Lamplighter’s Rest', 'Foreman Dunmore', 'al_gallery', 'rusted_lantern', 'We found Dad’s workbench, and there’s a lens on it that he’d only half finished. I’d like to finish it for him and put his lantern back up. Could you make me five fittings for it? And could you cook fifteen meals for the miners? They gave up their day off to help me look.',
    [{ ev: 'craft', key: '*', n: 5, label: 'Craft 5 items at the lamplighter’s bench' }, { ev: 'cook', key: '*', n: 15, label: 'Cook 15 meals for the miners' }], { xp: { crafting: 1500, cooking: 1200 }, coins: 1500, items: { lamplighter_lens: 1 } }, 'lantern', 3),

  Q('af_star', 'skyreach', 'A Shard of Starlight', 'Brother Aldous', null, 'star_shard', 'I saw a star come down last winter, out past the Hollow Crown! Everybody else was at supper. The bustards have been screaming ever since, and the sky golems won’t let me go and look. Could you calm them all down for me? It’s fifteen bustards and eight golems. And then could I see that piece you’ve got? I’ve been dying to ask.',
    [{ ev: 'kill', key: 'great_bustard', n: 15, label: 'Hunt 15 great bustards' }, { ev: 'kill', key: 'golem', n: 8, label: 'Quiet 8 sky golems' }], { xp: { ranged: 6000, magic: 4000 }, coins: 3000 }, 'star', 1),
  Q('af_fall', 'hollow', 'Where the Star Fell', 'The Last Warden', 'af_star', 'star_shard', 'A star fell into this crater last winter. It is very bright, and the shades come to look at it, and then the horrors come after the shades. I have been keeping them away by myself, and I am getting tired. Could you help me? There are about fifteen shades and six horrors. Read about the shades first. I have made you a cup of tea.',
    [{ ev: 'guide', key: 'shade', n: 1, label: 'Study the shade in your field guide' }, { ev: 'kill', key: 'shade', n: 15, label: 'Drive 15 shades from the crater' }, { ev: 'kill', key: 'horror', n: 6, label: 'Defeat 6 horrors at the rim' }], { xp: { melee: 16000 }, coins: 6000 }, 'star', 2),
  Q('af_home', 'hollow', 'Starlight Returned', 'The Last Warden', 'af_fall', 'star_shard', 'The star is still glowing, down at the bottom, and I think it would like its missing piece back. You have it with you, I think. Could you smith ten pieces to make a setting that will hold it? Then put the shard back where it belongs, and everybody will be able to see it. I have had it to myself for long enough.',
    [{ ev: 'smith', key: '*', n: 10, label: 'Smith 10 pieces for a worthy setting' }, { ev: 'deliver', key: 'star_shard', n: 1, label: 'Return the star shard to its heart' }], { xp: { smithing: 6000, crafting: 4000 }, coins: 8000, items: { star_heart: 1 } }, 'star', 3)
].forEach(q => { D.QUESTS.push(q); D.QM[q.id] = q; });
/* what each chapter quest's giver says at the end */
for (const [id, thanks] of Object.entries({
  am_map: 'That’s a good door, thank you, pet. Take your shrimp and go up and see Granny Bramble. Ask her about the dance. She’ll say she doesn’t remember, but she does.',
  am_mill: 'The scarecrows have gone and stood in the top field, which is where they’re supposed to be. Thank you, dear. Barbara went up to have a look round the mill, and she’s eaten the notice off the door.',
  am_box: 'The box had the deeds to the mill in it, dear, and a bag of barley sugar, and it’s made out to whoever opens it. That’s you. I’ll just have one of the barley sugars.',
  al_lantern: 'That’s all the ore and all the bars. Thank you. I’ve checked the props, and I’ve been back and checked them again. You can walk in there standing up now. I haven’t been in yet. I’ll go tomorrow.',
  al_gallery: 'So Dad got the others out. There are nine names scratched by the ladder, and his is the last one. He’d have sent all the others up first. He always counted them. Thank you for finding that.',
  al_rest: 'I finished Dad’s lens. It took me all night. The lens is in the lantern now, by the lift, and it’s staying lit. Thank you. I couldn’t have done any of this on my own. And the lads ate every bit of that supper.',
  af_star: 'Peace and quiet! I’d forgotten what it sounds like. Thank you! So that’s a star. It’s smaller than I thought. The rest of it came down in the Hollow, if you’re going that way. I’ve looked at the map, and it’s mostly downhill.',
  af_fall: 'The crater is quiet now. I walked all the way round the rim and I did not have to run. Thank you. Your tea went cold, so I have made you another.',
  af_home: 'The shard fits. You can see the star from the causeway, and from the gate. Thank you. I expect people will come to look at it now, so I have bought some more cups.'
})) if (D.QM[id]) D.QM[id].thanks = thanks;

/* ---------- The Silent Bells (Hero 18–28): the midgame story ----------
   Not a secret: it begins in Mossbarrow at Hero 18 and crosses to Saltmere. Recurring faces (Granny Bramble from the
   Miller's Map, Harbourmaster Ilsa, Sergeant Orrin from Withy Green), one mystery (who is buying up the realm's bells?)
   and one lasting decision (the smugglers' ledger) that changes later dialogue, a quest-giver and the reward. It also
   remembers earlier choices: the goblin satchel, the lost traveller, and whether you finished the Miller's Map. */
ADVENTURES.bells = { name: 'The Silent Bells', stages: 6 };
const B = (id, town, name, giver, adv, req, blurb, obj, reward, stage, extra) => Object.assign({ id, town, name, giver, adv, req, blurb, obj, reward, adventure: 'bells', stage }, extra || {});
[
  B('bl_silence', 'mossbarrow', 'The Silent Bells', 'Granny Bramble', 18, null, '',
    [{ ev: 'kill', key: 'wolf', n: 10, label: 'Drive off 10 wolves stirred up on the night of the theft' }, { ev: 'chop', key: 'oak', n: 20, label: 'Chop 20 oak logs for a temporary bell frame' }],
    { xp: { melee: 1500, woodcutting: 800 }, coins: 600 }, 1),
  B('bl_road', 'saltmere', 'Salt on the Boots', 'Harbourmaster Ilsa', 20, 'bl_silence', '',
    [{ ev: 'guide', key: 'bandit', n: 1, label: 'Study the coast-road bandits in your field guide' }, { ev: 'kill', key: 'bandit', n: 12, label: 'Clear 12 bandits from the coast road' }],
    { xp: { melee: 2000, defence: 1000 }, coins: 900 }, 2),
  B('bl_ledger', 'saltmere', "Mother Silt’s Ledger", 'Harbourmaster Ilsa', 22, 'bl_road', 'There’s a woman called Mother Silt who runs the smugglers’ coves, and she writes everything down in a ledger. If your bell went through there, it’ll be in that book. Would you go and fish there for a while, twenty-five catches or so, and watch who comes and goes? Then take the ledger off them. There are about ten of them. I’ve wanted to read that book since I got this job.',
    [{ ev: 'catch', key: '*', n: 25, label: 'Fish 25 catches at the coves while you watch' }, { ev: 'kill', key: 'smuggler', n: 10, label: 'Take the ledger from the smugglers (10 defeated)' }],
    { xp: { melee: 2000, fishing: 1200 }, coins: 1200 }, 3, {
      choices: [
        { id: 'ilsa', label: 'Hand the ledger to Harbourmaster Ilsa', gives: 'wardens_greathelm', text: 'Ilsa reads it standing up, by the lamp. “Names, dates, ships. That’s my own warehouse, look.” The harbour wardens will go out at dawn.' },
        { id: 'silt', label: 'Return it to Mother Silt, for a favour', gives: 'smugglers_knot', text: 'Mother Silt weighs the ledger in her hand. “You read it on the way here, duck, I would have. Well, I owe you, and I don’t like owing.” She ties a knot of tarred rope round your finger.' }
      ] }),
  B('bl_orrin', 'saltmere', 'An Old Friend in Port', 'Sergeant Orrin', 24, 'bl_ledger', '',
    [{ ev: 'kill', key: 'pirate', n: 8, label: 'Defeat 8 pirates crewing the bell ship' }, { ev: 'cook', key: '*', n: 20, label: 'Cook 20 meals for the night watch' }, { ev: 'smith', key: '*', n: 10, label: 'Mend the harbour chain (smith 10 pieces)' }],
    { xp: { melee: 6000 }, coins: 1500 }, 4),
  B('bl_tide', 'saltmere', 'The Bells Below the Tide', 'Harbourmaster Ilsa', 26, 'bl_orrin', '',
    [{ ev: 'boss', key: 'barnacle', n: 1, label: 'Defeat Captain Barnacle and open his hold', before: true }],
    { xp: { melee: 8000, defence: 4000 }, coins: 2500 }, 5),
  B('bl_ring', 'mossbarrow', 'Ring It Home', 'Granny Bramble', 28, 'bl_tide', 'The bell’s home, dear! It took nine people to lift it off the cart. I’d like us to do it properly, with garlands, so would you bring in ten harvests for me? And we’ll need five new pieces for it, for the rope and the fittings. Then we can ring it.',
    [{ ev: 'harvest', key: '*', n: 10, label: 'Bring in 10 harvests for the garlands' }, { ev: 'craft', key: '*', n: 5, label: 'Craft 5 items for a new bell rope and fittings' }],
    { xp: { crafting: 2500, farming: 2000 }, coins: 2500 }, 6)
].forEach(q => { D.QUESTS.push(q); D.QM[q.id] = q; });

/* ---------- Lasting choices ----------
   A quest with `choices` asks for a decision when it is claimed; discoveries keep theirs. DQ.choiceOf reads either, so
   later text, quest-givers and rewards can depend on what you chose. Saved in S().choices (older saves simply have none). */
DQ.choiceOf = key => (S().choices && S().choices[key]) || (disc()[key] && disc()[key].choice) || null;
const said = (key, map, fallback) => map[DQ.choiceOf(key)] ?? fallback;
const qdone = id => DQ.questState && D.QM[id] && DQ.questState(D.QM[id]) === 'done';
const vary = (id, props) => { const q = D.QM[id]; if (!q) return; for (const [k, get] of Object.entries(props)) Object.defineProperty(q, k, { get, configurable: true, enumerable: true }); };
vary('bl_silence', {
  blurb: () => `${qdone('am_box') ? 'We’d only just got the miller’s bell back, dear, and now somebody’s stolen the chapel one. ' : 'Somebody’s stolen the chapel bell, dear. '}They did it in the night, and they stirred the wolves up so nobody would come out and look. There are salty boot prints all round the tower. Could you drive off ten of those wolves, so people can get about again? And I’ll need twenty oak logs for a frame, so we can hang something up in the meantime.`,
  thanks: () => 'Thank you, dear. Those boot prints go west, towards the sea. You should go and see Harbourmaster Ilsa in Saltmere. She writes down everything that goes past her window, so she’ll know if a cart went by with a bell on it.'
});
vary('bl_road', {
  blurb: () => `${DQ.choiceOf('lost_traveller') === 'share' ? 'You gave my niece something to eat on the jetty. Thank you, she talks about it all the time. ' : DQ.choiceOf('lost_traveller') === 'directions' ? 'You showed my niece the way back to the coast road. Thank you, she’d have walked into the sea. ' : ''}One of my people saw a cart on the coast road at twenty to twelve last night, with something the shape of a bell under a sheet. It was going towards the smugglers’ coves. I’d send somebody after it, but there are bandits being paid to watch that road. Could you clear twelve of them off it for me? Look them up in your field guide before you go.`,
  thanks: () => 'The cart got as far as the coves. Somebody’s paying good money for old bells, and I know who’ll have written it down. Her name’s Mother Silt. I want to see her ledger.',
  reward: () => DQ.choiceOf('lost_traveller') === 'share' ? { xp: { melee: 2000, defence: 1000 }, coins: 1200 } : { xp: { melee: 2000, defence: 1000 }, coins: 900 }
});
vary('bl_ledger', { thanks: () => '' });
vary('bl_orrin', {
  blurb: () => `I have found out who has our bell, and I walked for three days to come and tell you. Some of Grubnash’s goblins have joined a pirate crew here, and it is on the pirates’ ship. ${said('goblin_satchel', { orrin: 'You found their orders last time, so see if they have written any more down.', buckle: 'I hope that buckle bought you some decent armour, because we are going aboard.' }, '')} ${said('bl_ledger', { ilsa: 'Ilsa has lent us a boat.', silt: 'Mother Silt’s people have told me where they anchor.' }, 'I know where the ship is.')} Will you help me? I need eight of those pirates dealt with and twenty meals cooked for the night watch. Then I need ten pieces smithed to mend the harbour chain, so that the ship cannot leave.`.replace(/\s+/g, ' ').trim(),
  thanks: () => `${said('goblin_satchel', { orrin: 'It is a long way from that satchel on the east farms. ', buckle: 'I see the armour held up. ' }, '')}The pirates have talked. Captain Barnacle has the bells in his hold, all of them, and ours is there too. I did ask him politely to give them back. Thank you for your help.`
});
vary('bl_tide', {
  giver: () => DQ.choiceOf('bl_ledger') === 'silt' ? 'Mother Silt' : 'Harbourmaster Ilsa',
  blurb: () => DQ.choiceOf('bl_ledger') === 'silt'
    ? 'Barnacle’s robbed me as well, duck. He’s had two of my boats, and your bell’s in his hold with all the others. If you haven’t beaten him yet, now’s the time, and then you can take it home. Keep my knot on. It tells people you’re owed a favour.'
    : 'The ledger says Captain Barnacle has all the stolen bells in his hold, and it says which town each one came from. If you haven’t beaten him yet, now’s the time. Then we can open it up, and my wardens will take them all home by cart. I’ve already ordered the straw to pack them in.',
  reward: () => ({ xp: { melee: 8000, defence: 4000 }, coins: 2500, items: { [DQ.choiceOf('bl_ledger') === 'silt' ? 'smugglers_knot' : 'wardens_greathelm']: 1 } }),
  thanks: () => DQ.choiceOf('bl_ledger') === 'silt' ? 'Here’s Mossbarrow’s bell, duck, all wrapped up for you. I’ll see that the others get home as well. There’ll be a small charge for that, because I’ve still got a business to run.' : 'That’s all of the bells, and the first cart left for home at six this morning. Thank you. This greathelm belonged to one of my wardens, and the whole crew voted that you should have it.'
});
vary('bl_ring', {
  thanks: () => `Listen to that, dear! Every dog in the valley’s joined in, and so has Peter. Thank you. Now, there’s one more thing. The ledger says who was buying the bells. He’s a pale man up at Cold Edge, and he paid in voidstone, and he signed with a drawing of a faceless crown, whatever that is.${DQ.choiceOf('bl_ledger') === 'silt' ? ' Mother Silt says he paid her in voidstone as well, and she’s only seen that from up the mountain.' : ' Ilsa’s sent the page to Captain Hrod, so he’ll be expecting you.'}`
});
/* earlier choices echo later */
vary('chiefs_end', {
  blurb: () => `The raids are all coming from the old hill fort, and a goblin called Grubnash is in charge of them. If we stop him, we stop the raids. Will you go up there? You need combat level 8 to face him.${DQ.choiceOf('goblin_satchel') === 'orrin' ? ' You brought me his note, so you know what he does. He takes a deep breath, he stamps, and then he shouts. Put your guard up when he breathes in.' : ' Every few swings he shouts, and the blow after that is a hard one, so put your guard up when he breathes in. Please take more food than you think you need.'}`
});
/* The bells' thread through the main quests (owner, 13 Dec 2026: the main line follows one story). Each boss quest's
   closing words end with its bell clue (D.QUEST_CLUES), and the Journal keeps the whole clue (js/journal.js). */
const begun = id => DQ.questState && D.QM[id] && S() && S().q && ['active', 'ready', 'done'].includes(DQ.questState(D.QM[id]));
const rung = () => !!S() && !!S().q && qdone('bl_ring');
D.QUEST_CLUES = {
  chiefs_end: () => 'I found the bucket from the well, but I did not find our bell. It weighs as much as a cow. Goblins could not have moved it very far on their own, so somebody must have it.',
  king_of_the_wood: () => begun('bl_silence') ? '' : 'Oh, and Granny Bramble’s looking for you. I think it’s about the chapel bell. She’s been round here twice, and she brought the goats.',
  frostmaw_hunt: () => rung() ? 'We found bells in his den, packed in straw for the pale man in the ledger. He had been paid in voidstone.' : 'We found bells in his den, packed in straw, ready to go to somebody further up the road. He had been paid in voidstone. I have never known a troll to have money before.',
  witchs_bane: () => rung() ? 'I found a letter in her hut, in the same handwriting as the ledger. It told her to collect bells and lights, because the Crown wants quiet.' : 'I found a letter in her hut, sealed with a faceless crown. Somebody was telling her to do it.',
  wyrm_slayer: () => 'Can you hear the bells? Those are ours, the ones we wouldn’t sell.',
  storm_breaker: () => 'Can I tell you what I think? I think the storms were running away from something, and it’s coming from the Hollow Crown. Will you rest before you go and look?',
  crownfall: () => `The bells can go home now, and so can you.${rung() ? ' They’ll be ringing in Mossbarrow when you get there. I’ve already heard them.' : ''}`
};
DQ.questClue = q => { const f = q && D.QUEST_CLUES[q.id]; try { return f ? f() : ''; } catch (e) { return ''; } };
const lateThanks = {
  chiefs_end: (d => () => d.get ? d.get() : d.value)(Object.getOwnPropertyDescriptor(D.QM.chiefs_end, 'thanks') || { value: '' }),
  king_of_the_wood: () => 'You did it. I went up and sat with him for a bit, afterwards. I’ve, um, I’ve put the tusks up over my door. Thank you. I don’t think I could have done it.',
  frostmaw_hunt: () => 'The pass is open, and the first carts went through this morning. Thank you. The men drew lots for the pelt and I won it, so I have given it to the hearth hall for everybody.',
  witchs_bane: () => 'Thank you, love. I went and sat in her kitchen for a while afterwards. The cake was still there, and she’d had a slice of it. I’ve brought her lantern home with me.',
  wyrm_slayer: () => `He’s dead. I went up and looked, and then I sent somebody else up to make sure. Thank you. I’ve nailed one of his scales over the watch post door. It’s still warm, so the night watch have been drying their socks on it.${DQ.choiceOf('ashen_anvil') === 'quench' ? ' That old anvil rang when he fell. Dob was having his lunch at the time, he’s got witnesses.' : DQ.choiceOf('ashen_anvil') === 'citadel' ? ' Dob’s apprentices are sewing his scales on to a banner. Your name’s on it, spelt right, I checked.' : ''}`,
  storm_breaker: () => 'Zephyrion’s gone, isn’t he? I heard the wind stop. Thank you. We’ve hung his last feather under the bell, and the bridges are all holding. Three of the brothers walked across this morning, just so they could walk back again.',
  crownfall: () => 'It’s over. I’ve buried the King’s crown in the garden, and I said a few words. Thank you. I’ve been waiting here for a very long time.'
};
for (const [id, f] of Object.entries(lateThanks)) vary(id, { thanks: () => [f(), DQ.questClue(D.QM[id])].filter(Boolean).join(' ') });
/* Hrod got Ilsa's page (bl_ring) */
{ const t0 = D.QM.trollbane && D.QM.trollbane.blurb; DQ.hrodPage = () => rung() && DQ.choiceOf('bl_ledger') !== 'silt' ? 'Ilsa has sent me the page from the ledger, so I know about the man who buys the bells. We will talk about that once the road is open. ' : ''; if (t0) vary('trollbane', { blurb: () => DQ.hrodPage() + t0 }); }
/* the anvil remembers: Dob pays the citadel path, the quenched anvil forges cores */
vary('wyrm_slayer', { reward: (() => { const base = D.QM.wyrm_slayer && JSON.parse(JSON.stringify(D.QM.wyrm_slayer.reward || {})); return () => { const r = JSON.parse(JSON.stringify(base || {})); if (DQ.choiceOf('ashen_anvil') === 'quench') r.items = Object.assign({}, r.items, { ember_core: 3 }); else if (DQ.choiceOf('ashen_anvil') === 'citadel') r.coins = (r.coins || 0) + 15000; return r; }; })() });
/* claiming a quest that asks for a decision */
const claimDecide0 = DQ.claimQuest;
DQ.claimQuest = (id, choice) => {
  const q = D.QM[id];
  if (q && q.choices && !DQ.choiceOf(id) && DQ.questState(q) === 'ready') {
    let pick = q.choices.find(c => c.id === choice);
    if (!pick && DQ.started && !(DQ.sim && DQ.sim.on) && UI.openQuestChoice) { UI.openQuestChoice(id); return; }
    pick = pick || q.choices[0];
    S().choices = S().choices || {}; S().choices[id] = pick.id;
    if (DQ.journal) DQ.journal('choice', `${q.name}: you chose to ${pick.label.replace(/^./, m => m.toLowerCase())}.`, 'flag');
    q._lastChoiceText = pick.text;
  }
  return claimDecide0(id);
};
UI.openQuestChoice = id => {
  const q = D.QM[id];
  /* pick, then confirm (owner, 11 Dec 2026; js/pick_confirm.js) */
  const pick = UI.pickConfirm ? UI.pickConfirm({ key: 'qend:' + id, act: 'qchoiceend', a: id, confirm: 'Hand in', label: 'Choose how this chapter ends', note: DQ.questChoiceNote(q), opts: DQ.questChoiceOpts(q) }) : '';
  DQ.modal({ title: q.name, wide: true, body: `<div class="quest-choice"><p>${esc(q.blurb)}</p><p class="k">Later quests remember this</p>${pick}</div>`,
    actions: UI.pickConfirm ? [{ label: 'Not yet' }] : [...q.choices.map((c, i) => ({ label: c.label, primary: i === 0, fn: () => { UI.DO.qchoiceend(id, c.id); return false; } })), { label: 'Not yet' }] });
};
UI.DO = UI.DO || {};
UI.DO.qchoiceend = (id, cid) => { const q = D.QM[id], c = q && q.choices.find(x => x.id === cid); if (!c) return; DQ.closeModal(); DQ.claimQuest(id, c.id); DQ.modal({ title: q.name, body: `<p>${esc(c.text)}</p>`, actions: [{ label: 'Continue', primary: true }] }); };
/* what a chapter's ending changes, said before it is confirmed (owner, 22 Dec 2026: the ledger used to say its reward was
   the same either way, and it was not). A choice that `gives` something shows the item, what it does and when it comes;
   nothing is locked away, so the note says where the other one is (js/ledger_rewards.js). */
DQ.questChoiceSub = (q, c) => { const it = c.gives && D.ITEMS[c.gives]; if (!it) return c.text;
  const say = DQ.ledgerSay && DQ.ledgerSay(c.gives); return `${it.name}, once the bells are home. ${say ? say.text + '.' : it.unique ? it.unique.text : ''}`.trim(); };
DQ.questChoiceOpts = q => q.choices.map(c => ({ id: c.id, label: c.label, sub: DQ.questChoiceSub(q, c), art: c.gives && D.ITEMS[c.gives] && DQ.itemIco ? DQ.itemIco(D.ITEMS[c.gives]) : '' }));
DQ.questChoiceNote = q => q.choices.some(c => c.gives) ? (D.LEDGER_PRICE ? `You can buy the other one for ${Number(D.LEDGER_PRICE).toLocaleString('en-GB')} coins once the bells are home.` : '') : 'Later quests remember what you chose.';

/* secret quests stay hidden until their discovery is made */
const unlocked0 = DQ.questUnlocked;
DQ.questUnlocked = q => (!q.secret || DQ.discovered(q.secret)) && unlocked0(q);
DQ.questHidden = q => !!q.secret && !DQ.discovered(q.secret);

/* ---------- Artefacts become village projects ---------- */
Object.assign(D.PROJECTS, {
  bell: { town: 'willowbrook', relic: 'millers_bell', name: 'Hang the Miller’s Bell', cost: { millers_bell: 1, coins: 100 }, reward: 'Coins you win or find +3%.', story: 'The Miller’s Bell hangs where the noon bell was, until ours comes home.', fx: { coin: .03 } },
  lamps: { town: 'willowbrook', relic: 'lamplighter_lens', name: 'Light the village square', cost: { lamplighter_lens: 1, coins: 500 }, reward: 'Gathering is 2% faster.', story: 'The square stays bright until past ten, with the lamplighter’s lens in the big lamp.', fx: { gather: .02 } },
  star: { town: 'willowbrook', relic: 'star_heart', name: 'Raise the Star-heart above the well', cost: { star_heart: 1, coins: 2000 }, reward: 'XP +3% in every skill.', story: 'The Star-heart is over the well. People have started sitting out there in the evenings.', fx: { xpAll: .03 } }
});
Object.assign(D.PROJECT_VOICES, {
  bell: ['Elder Peg', 'That’s the noon bell, near enough, pet. That’s what dinner time sounded like.'],
  lamps: ['Foreman Dunmore', 'I checked the lamp four times. It’s straight. Dad would have had it an inch to the left.'],
  star: ['Brother Aldous', 'I came all the way down from Highstairs to see it! Two days, and I’d packed one lunch.']
});
/* a relic project only appears once you hold its artefact (or have already displayed it) */
const forTown0 = DQ.projectsForTown;
DQ.projectsForTown = town => forTown0(town).filter(([id, p]) => !p.relic || S().projects[id] || DQ.have(p.relic) > 0);

/* ---------- Making a discovery ---------- */
const give = r => { if (!r) return; Object.entries(r.xp || {}).forEach(([k, v]) => DQ.addXp(k, v, { raw: true })); if (r.coins) DQ.addCoins(r.coins); Object.entries(r.items || {}).forEach(([k, v]) => DQ.grant(k, v)); };
DQ.makeDiscovery = (id, o = {}) => {
  const d = D.DISCOVERIES[id]; if (!d || DQ.discovered(id)) return false;
  const away = !!(DQ.sim && DQ.sim.on);
  disc()[id] = { at: Date.now(), town: S().town, away };
  if (d.item) DQ.grant(d.item, 1);
  give(d.reward);
  if (DQ.skillUnlocked && DQ.skillUnlocked('exploration')) DQ.addXp('exploration', 120);
  DQ.log(`Discovery: ${d.name}.`, 'quest');
  if (away) (DQ.awayFinds = DQ.awayFinds || []).push(id);
  else if (!DQ.forecasting) {
    DQ.sfx('discover');
    DQ.notify({ kind: 'unlock', key: 'feature:discovery-' + id, icon: 'star', col: '#bfe8ff', title: `Discovery: ${d.name}`, text: d.quest ? 'It could lead somewhere.' : d.choices ? 'You have a choice to make.' : 'A bit of local history.', action: { label: 'Read it', fn: () => UI.openDiscovery(id) }, sound: false, burst: true, ttl: 14000 });
  }
  DQ.emit('discovery', id); DQ.emit('quests');
  return true;
};
/* one cheap check per gathering/combat event, skipped entirely in forecasts */
const qev0 = DQ.qev;
DQ.qev = (ev, key, n = 1) => {
  qev0(ev, key, n);
  if (DQ.forecasting || !S()) return;
  const counts = (disc()._n = disc()._n || {});
  for (const [id, d] of Object.entries(D.DISCOVERIES)) {
    if (DQ.discovered(id)) continue;
    let ok = false; try { ok = d.when(ev, key); } catch (e) { ok = false; }
    if (!ok) continue;
    counts[id] = (counts[id] || 0) + n;
    if (counts[id] >= d.pity || Math.random() < 1 - Math.pow(1 - d.rate, n)) { DQ.makeDiscovery(id); break; }
  }
};
DQ.chooseDiscovery = (id, choice) => {
  const d = D.DISCOVERIES[id], rec = disc()[id]; if (!d || !rec || rec.choice || !d.choices) return false;
  const c = d.choices.find(x => x.id === choice); if (!c) return false;
  if (c.needItem) { if (DQ.have(c.needItem) < 1) { DQ.toast(`You need ${D.ITEMS[c.needItem].name.toLowerCase()} for that`, true); return false; } DQ.take(c.needItem, 1); }
  if (c.need) {
    const foods = DQ.foods().filter(f => DQ.have(f) > 0).sort((a, b) => DQ.have(b) - DQ.have(a));
    if (foods.reduce((n, f) => n + DQ.have(f), 0) < c.need) { DQ.toast(`You need ${DQ.nOf(c.need, 'cooked meal')} to share`, true); return false; }
    let left = c.need; for (const f of foods) { const t = Math.min(left, DQ.have(f)); DQ.take(f, t); left -= t; if (!left) break; }
  }
  rec.choice = choice; give(c.reward); DQ.emit('discovery', id); DQ.save(); return true;
};

/* ---------- Reading and revisiting discoveries ---------- */
UI.openDiscovery = id => {
  const d = D.DISCOVERIES[id], rec = disc()[id]; if (!d || !rec) return;
  const q = d.quest && D.QM[d.quest], st = q ? DQ.questState(q) : null;
  const choice = d.choices && (rec.choice ? d.choices.find(c => c.id === rec.choice) : null);
  const body = `<div class="discovery-read"><p class="disc-place">${esc(D.TOWN[d.place].name)}</p><p>${esc(d.text)}</p>
    ${choice ? `<p class="ok">${esc(choice.text)}</p>` : ''}
    ${d.reward ? `<p class="dim">Found: ${esc(DQ.rewardText(d.reward).join(', '))}</p>` : ''}
    ${q ? `<p class="dim">Adventure: <b>${esc(ADVENTURES[q.adventure].name)}</b>. ${st === 'new' ? `Speak to ${esc(q.giver)} in ${esc(D.TOWN[q.town].name)} to begin.` : st === 'locked' ? esc(DQ.questBlockers(q).join(', ')) : 'Underway in your quest log.'}</p>` : ''}</div>`;
  const actions = [];
  if (d.choices && !rec.choice) d.choices.forEach((c, i) => actions.push({ label: c.needItem ? `${c.label} (${DQ.have(c.needItem)} held)` : c.label, primary: i === 0, fn: () => { if (!DQ.chooseDiscovery(id, c.id)) return false; UI.openDiscovery(id); return false; } }));
  if (q && st === 'new') actions.push({ label: 'Begin the adventure', primary: true, fn: () => { DQ.startQuest(q.id); UI.questTab = 'active'; DQ.go('quests'); } });
  else if (q) actions.push({ label: 'Open quest log', fn: () => { UI.questTab = st === 'done' ? 'done' : 'active'; DQ.go('quests'); } });
  actions.push({ label: 'Close' });
  DQ.modal({ title: d.name, wide: true, body, actions });
};
Object.assign(UI.DO, { discovery: id => UI.openDiscovery(id) });
UI.discoveriesPanel = () => {
  const found = Object.keys(D.DISCOVERIES).filter(DQ.discovered), left = total() - found.length;
  const advs = Object.entries(ADVENTURES).map(([k, a]) => { const qs = D.QUESTS.filter(q => q.adventure === k), done = qs.filter(q => DQ.questState(q) === 'done').length; return { k, a, qs, done, started: qs.some(q => S().q[q.id]) || DQ.discovered(qs[0].secret) }; }).filter(x => x.started);
  return `<section class="panel discoveries"><div class="phead"><div><h2>Discoveries</h2></div><small>${found.length} of ${total()} found</small></div>
    ${found.length ? `<div class="disc-list">${found.map(id => { const d = D.DISCOVERIES[id]; return `<button class="disc-card" data-do="discovery" data-a="${id}"><span class="disc-ic">${DQ.ico('star')}</span><span><b>${esc(d.name)}</b><small>${esc(D.TOWN[d.place].name)}${disc()[id].away ? ', found while you were away' : ''}</small></span></button>`; }).join('')}</div>` : UI.emptyState('map', 'Most of the map is still blank.', 'Rare finds turn up while you gather and fight around the valley.')}
    ${left ? `<p class="hint">${left} more ${left === 1 ? 'secret' : 'secrets'} to find.</p>` : '<p class="ok">Every secret found.</p>'}
    ${advs.length ? `<h3>Adventures</h3><div class="adv-list">${advs.map(x => `<div class="adv-row"><b>${esc(x.a.name)}</b><span class="bar"><i style="width:${Math.round(x.done / x.a.stages * 100)}%"></i></span><small>${x.done} / ${x.a.stages} chapters</small></div>`).join('')}</div>` : ''}</section>`;
};
/* discoveries can happen before Exploration unlocks, so its locked page lists them too */
const locked0 = UI.lockedPage;
if (locked0) UI.lockedPage = id => locked0(id) + (id === 'exploration' && Object.keys(D.DISCOVERIES).some(DQ.discovered) ? UI.discoveriesPanel() : '');

/* the field guide counts as studying a creature */
const guide0 = UI.openGuide;
/* Studying for an adventure means something: the quest-giver's notes reveal the creature's weak points (display only, derived
   from the quest's own progress, so nothing new is saved), and the guide says which weapon to bring. */
const studyQuest = id => D.QUESTS.find(q => q.obj.some(o => o.ev === 'guide' && o.key === id) && S().q[q.id]);
const studied = id => { const q = studyQuest(id); if (!q) return false; const st = S().q[q.id], i = q.obj.findIndex(o => o.ev === 'guide' && o.key === id); return st.s === 'done' || st.s === 'ready' || (st.p && st.p[i] >= 1); };
const weak0 = DQ.weakKnown;
if (weak0) DQ.weakKnown = m => weak0(m) || (!!m && studied(m.id));
const WEAPON = { stab: 'a dagger or knives', slash: 'a sword', crush: 'a warhammer', pierce: 'a bow or crossbow', fire: 'a fire spell', frost: 'a frost spell', storm: 'a storm spell', aether: 'an aether spell' };
const studyNote = id => {
  const q = studyQuest(id), m = D.MON[id]; if (!q || !m || !studied(id) || !DQ.weakOf || !UI.weakChips) return '';
  const w = DQ.weakOf(m), bring = w.weak.map(t => WEAPON[t]).filter(Boolean);
  return `<div class="gsec study-note" style="--c:${m.col}"><div class="gh"><b>${esc(q.giver)}’s notes</b><small>${esc(q.name)}</small></div><div class="chips">${UI.weakChips(m)}</div><p>${bring.length ? `Bring ${esc(bring.join(' or '))}: weak spots take +${Math.round((DQ.typeMult(m, 'weak') - 1) * 100)}% damage.` : 'It has no obvious weakness, so bring your best gear and plenty of food.'}</p></div>`;
};
if (guide0) UI.openGuide = id => {
  const r = guide0(id); if (DQ.forecasting) return r;
  DQ.qev('guide', id);
  /* a creature someone told you about is named and pictured in the guide before you meet it, with their notes */
  const m = D.MON[id], q = studyQuest(id);
  if (m && q && studied(id) && DQ.research(m).rank < 1) { const h = document.querySelector('.modal .ghead'); if (h) { const t = h.querySelector('.gtitle h3'), sm = h.querySelector('.gtitle > small'), sp = h.querySelector('.gsprite');
    if (t) t.textContent = m.name; if (sm) sm.textContent = `Not met yet. ${q.giver} told you about it. ${D.TOWN[m.town].name}, level ${m.cl}`; if (sp) sp.innerHTML = DQ.monSprite(m, 96, 'bob'); } }
  const note = studyNote(id), col = note && document.querySelector('.modal .gcol-know .gcol-h'), head = note && document.querySelector('.modal .ghead');
  if (!document.querySelector('.modal .study-note')) { if (col) col.insertAdjacentHTML('afterend', note); else if (head) head.insertAdjacentHTML('afterend', note); }
  return r;
};
/* "Continue quest" on a study objective opens the guide itself; a relic hand-in goes to the quest to claim it */
const objPage0 = DQ.objPage;
if (objPage0) DQ.objPage = (q, o) => o.ev === 'guide' ? 'bestiary' : o.ev === 'deliver' && D.ITEMS[o.key] && D.ITEMS[o.key].type === 'relic' ? 'quests' : objPage0(q, o);
const cont0 = UI.DO.questcontinue;
if (cont0) UI.DO.questcontinue = id => {
  const q = D.QM[id], st = S().q[id], o = q && q.obj.find((o, j) => DQ.objProg(q, st, j) < o.n);
  if (o && o.ev === 'guide' && UI.openGuide) return UI.openGuide(o.key);
  return cont0(id);
};

/* milestone flourishes: an adventure's last chapter, and the first arrival in a region (the opening phrase of the
   region's own theme; owner, 7 Dec 2026: no title card) */
const claim0 = DQ.claimQuest;
DQ.claimQuest = (id, ...rest) => { const q = D.QM[id], before = q && DQ.questState(q); const r = claim0(id, ...rest); if (q && q.adventure && q.stage === ADVENTURES[q.adventure].stages && before === 'ready' && DQ.questState(q) === 'done') setTimeout(() => DQ.sfx('adventure'), 400); return r; };
const travel0 = DQ.travel;
if (travel0) DQ.travel = id => { const first = !(S().towns[id] && S().towns[id].visited); const r = travel0(id); if (first && S().town === id) { DQ.sfx('time_region_' + id); } return r; };

/* ---------- Keepsake recovery ----------
   Relics can no longer be sold, but saves from before that rule may have lost one. Each relic is restored (one copy) only when
   it was legitimately earned and has not yet been used by its quest or project; nothing is duplicated and no reward repeats. */
const done = id => S().q[id] && S().q[id].s === 'done';
DQ.RELIC_LIFECYCLE = {
  weathered_map: () => DQ.discovered('weathered_map'),
  rusted_lantern: () => DQ.discovered('rusted_lantern'),
  star_shard: () => DQ.discovered('star_shard') && !done('af_home'),
  millers_bell: () => done('am_box') && !S().projects.bell,
  lamplighter_lens: () => done('al_rest') && !S().projects.lamps,
  star_heart: () => done('af_home') && !S().projects.star
};
DQ.recoverRelics = () => {
  const back = [];
  for (const [id, owed] of Object.entries(DQ.RELIC_LIFECYCLE)) if (D.ITEMS[id] && owed() && DQ.have(id) < 1) { DQ.give(id, 1); back.push(id); }
  if (back.length) {
    const names = back.map(id => D.ITEMS[id].name).join(', ');
    DQ.log(`Recovered keepsake${back.length > 1 ? 's' : ''}: ${names}.`, 'quest');
    DQ.recoveredRelics = back;
  }
  return back;
};
/* run after every successful load or import, then tell the player once the game is on screen */
const tellRecovered = () => { const back = DQ.recoveredRelics; if (!back || !back.length) return; DQ.recoveredRelics = null;
  const go = () => DQ.notify({ kind: 'info', key: 'relics:recovered', icon: 'bag', col: '#d8b050', title: 'Keepsakes recovered', text: `${back.map(id => D.ITEMS[id].name).join(', ')} ${back.length > 1 ? 'are' : 'is'} back in your pack.` });
  if (DQ.started) go(); else setTimeout(() => DQ.started && go(), 2500); };
for (const name of ['load', 'importSave']) { const f0 = DQ[name]; if (f0) DQ[name] = (...a) => { const ok = f0(...a); if (ok && DQ.S) { DQ.recoverRelics(); tellRecovered(); } return ok; }; }
})();
