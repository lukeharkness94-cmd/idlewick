/* Idlewick: the Story quests (owner, 4 Dec 2026, the quest rewrite, stage 3 of 3; tiers in js/quest_tiers.js, twists
   and reward choices in js/quest_choices.js; tests/quest-story.cjs).

   The eight town-closing quests are cosy-verb quests now, built from what the game already has: finish a restoration
   (a 'restored' objective reads the town's finished buildings), cook and bring a meal (deliver), and have someone
   round to your hearth (a 'host' objective: one button on the quest's card, a meal from your pack and a short scene).
   Each leaves something you still own a week later (D.QUEST_LASTING): two titles, two recipes, a restoration done for
   you, a thing to wear, a trick for your companion and a fitting for the house. All of them are read from the quest
   being done, so nothing new is saved and a hero who finished one before keeps what it now gives.

   The five main quests, Crownfall and the eight closers each ask who the work was for once it is done (a 'who' twist):
   the closing words change and the journal remembers, nothing is locked.

   Questmaster: every tiered quest done (the 64 and the nine relic chapters) pays the old 25,000 coins through its
   achievement, earns the title "Questmaster of Idlewick", puts a cup on the hearth's shelf and opens a last chain of
   three, The Wick at Rest. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui || (DQ.ui = {}), S = () => DQ.S;
const esc = DQ.esc || (s => String(s)), fmt = n => Number(n).toLocaleString('en-GB');
const rec = id => (S() && S().q && S().q[id]) || null;
const done = id => !!(rec(id) && rec(id).s === 'done');
const iname = k => (D.ITEMS[k] || { name: k }).name;

/* ---------- two new kinds of objective ---------- */
const restoredIn = town => Object.entries(D.PROJECTS || {}).filter(([id, p]) => p.town === town && !p.relic && S().projects && S().projects[id]).length;
{ const p0 = DQ.objProg; DQ.objProg = (q, st, i) => { const o = q.obj[i]; if (o && o.ev === 'restored') return Math.min(restoredIn(o.key), o.n); if (o && o.ev === 'host') return st && st.p && st.p[i] ? 1 : 0; return p0(q, st, i); }; }

/* ---------- the eight closers ---------- */
const R = (town, n) => ({ ev: 'restored', key: town, n, label: n > 1 ? `Finish ${n} restorations in ${D.TOWN[town].name}` : `Finish a restoration in ${D.TOWN[town].name}` });
const H = who => ({ ev: 'host', key: who, n: 1, label: `Have ${who} round to your hearth` });
const O = (ev, key, n, label) => ({ ev, key, n, label });
const CLOSERS = {
  /* Withy Green's closer keeps its two approaches (js/muse_side_stories.js holds its objectives and its recipe) */
  wb_granary: { routed: true, thanks: 'There were nineteen for supper in the end, and they ate the lot, and then they did the washing-up, love, I didn’t even ask. You’d better look after the granary from now on, it’s mainly sweeping.' },
  mb_bellhares: { obj: [O('harvest', 'strawberry', 10, 'Bring in 10 strawberries before the moon'), H('Granny Bramble')], host: { item: 'baked_potato', n: 2, lines: ['Granny Bramble takes the chair nearest the fire, then moves it nearer. She eats both potatoes.', '“There, that’s her coming up now, over your chimney. Mother always told me the recipe while the moon rose, so you’d best listen. Four strawberries, chopped small. Don’t rush the eggs. Is that a goat outside? That’ll be Barbara.”', 'She goes through it once, slowly, and then asks you to say it back.'] },
    blurb: 'There’s a hare moon this week, dear, and I like to do something nice for it. Could you get ten strawberries in before then, and have me round for supper? Two baked potatoes would do me. My mother used to make a special cake for the hare moon, and I’d like to teach you, because she never wrote it down and I’m eighty-one.',
    thanks: 'I haven’t sat down for a hare moon in years, I’m usually chasing somebody round a field. Thank you, dear. The recipe’s yours now. Mother would say don’t write it down, but I would.' },
  sm_fleet: { obj: [O('deliver', 'bar_iron', 10, 'Bring 10 iron bars for the fittings'), R('saltmere', 1)],
    blurb: 'I need ten iron bars for the fishing fleet, and I need one of the harbour buildings put right, any one you like. I can’t afford to pay you what that’s worth. But my crew are good carpenters, so if you do this for me, they’ll finish the next building on the harbour for nothing.',
    thanks: 'The fittings are on, and the boats are watertight. And I said we’d owe you one, so my crew’s finished the next building on the harbour list. There’s nothing to pay. I’ve named the first boat Enough Iron.' },
  ip_longnight: { obj: [O('deliver', 'swordfish', 10, 'Stock the watch with 10 cooked swordfish'), H('Captain Hrod')], host: { item: 'lobster', n: 2, lines: ['Captain Hrod checks the door and both windows, then sits down. He eats two lobsters and folds his napkin.', '“I have stood outside on this night for thirty winters. They tell me it is snowing again. I would not know, because I have my back to it, and this is a very good chair. Thank you.”', 'When he has gone there is a watch-lamp on your mantel. It has been polished.'] },
    blurb: 'The long night starts on Thursday and nobody will be going anywhere, so I need ten cooked swordfish in the store. There is something else. My cook has told me to take one evening off, and I do not know where to go. Might I come to you? I am fond of lobster. Two would be plenty.',
    thanks: 'We had a quiet night. The men ate well, and I even slept, which I had not planned. Thank you for having me. Please keep the lamp. It was my grandfather’s, and I would like it to be in somebody’s house.' },
  gf_wraithlight: { obj: [O('cook', 'monkfish', 15, 'Cook 15 monkfish for the road'), O('deliver', 'monkfish', 10, 'Carry 10 cooked monkfish to Mother Alder'), R('gloomfen', 1)],
    blurb: 'There are lights out on the fen at night, and people follow them and get lost. It’s always the cold and hungry ones. So I want to get everybody fed. Could you cook fifteen monkfish, and bring ten to me? And finish mending one of our buildings, so they’ve got somewhere warm to sit. Put a scarf on if you’re going out.',
    thanks: 'Nobody followed the lights last night. One of the lights did it the other way round, though. It followed your animal home, and it’s sitting up in the rafters. It won’t hurt you, but keep it out of draughts.' },
  ef_furnace: { obj: [O('smith', '*', 10, 'Smith 10 pieces at the cooling anvils'), R('emberfall', 2)],
    blurb: 'The big furnace went out on Monday, and the whole town relies on it for heat. I’ve got people sleeping in the armoury. Could you smith ten pieces before the anvils go cold? Anything will do. And finish mending two of our buildings, so I’ve got somewhere to put everybody.',
    thanks: 'She’s lit again, thank you. We cast a bell with the first pour. It’s out of tune, and nobody minds. Come and watch how I bank the coal. An old smith taught me, and you may as well know it too.' },
  sr_hermit: { obj: [O('harvest', 'starfruit', 10, 'Bring in 10 starfruit as a gift'), H('Abbot Tull')], host: { item: 'honey_roast', n: 1, lines: ['Abbot Tull gets the hermit’s riddle out of her sleeve and reads it aloud between mouthfuls of roast.', '“‘What is given whole, shared out, and bigger afterwards?’ We’ve tried love, bread, debt and Tuesday. Do you have any thoughts? This is very good, by the way.”', 'She looks at her plate, then at yours, then at the dish in the middle, and starts to laugh.'] },
    blurb: 'Do you like riddles? A hermit left us one four hundred years ago, and nobody here has ever solved it. I think I’d do better with a good meal in front of me. Could you bring in ten starfruit, as a present for him, and have me round to yours one evening? A honey roast would be lovely.',
    thanks: 'The answer was supper! Four hundred years, and it was supper. How am I going to tell the others? I think I’ll just put it on the table and wait.' },
  hc_bloom: { obj: [R('hollow', 2), H('The Last Herald')], host: { item: 'pumpkin_pie', n: 1, lines: ['The Last Herald stands on your doorstep with a pot in both arms. They announce themselves, then look round for whoever they were announcing it to.', '“This is the last flower in the palace. It opened, I think. No, it hasn’t yet. I was hoping it might like a window. I’m sorry, is this your chair?”', 'You put the pot on the shelf by the fire. By the time the pie is finished the bud has turned to face it.'] },
    blurb: 'Could you finish mending two of the buildings here? I remember them finished, you see, and then I walk past and they aren’t, and it upsets me. And I wondered if I could come to your house for supper afterwards. It’s a very long time since anybody asked me.',
    thanks: 'It opened this morning. You’ll have seen it, it’s in your window. I had a lovely evening. Thank you for asking me.' }
};
for (const [id, c] of Object.entries(CLOSERS)) { const q = D.QM[id]; if (!q) { delete CLOSERS[id]; continue; }
  if (c.host && !D.ITEMS[c.host.item]) { c.obj = c.obj.filter(o => o.ev !== 'host'); delete c.host; }
  q.thanks = c.thanks; q.cosy = true; if (c.routed) continue;
  q.obj = c.obj; q.blurb = c.blurb; if (c.host) q.host = c.host; }

/* Hester's story (owner, 21 Dec 2026, polish sweep decision 28): not a closer, but cosy all the same */
if (D.QM.hc_lamps && D.ITEMS.cinder_roast) Object.assign(D.QM.hc_lamps, { cosy: true, host: { item: 'cinder_roast', n: 1, lines: ['Hester comes with her lamp in one hand and a cloth in the other. She gives your table a wipe before she sits down.', '“I’ve been trying to work out what’s wrong, and it’s that nobody’s ringing for anything. Is there more of that? I’ll get it. No. You’ll get it. Goodness.”', 'She eats the roast slowly. When she goes home the lamp is in your window, turned low.'] } });

/* ---------- what each leaves behind ---------- */
D.QUEST_LASTING = {
  wb_granary: { kind: 'title', name: 'Keeper of the Granary', text: 'A title to wear' },
  sr_hermit: { kind: 'title', name: 'Answerer of Riddles', text: 'A title to wear' },
  mb_bellhares: { kind: 'recipe', recipe: 'hare_moon_cake', name: 'Hare Moon cake', text: 'A recipe, in Cooking' },
  ef_furnace: { kind: 'recipe', recipe: 'furnace_heart', name: 'Furnace-heart ember', text: 'A recipe, in Smithing' },
  sm_fleet: { kind: 'project', name: 'The yard’s favour', text: 'Tolla’s crew restores the next Saltmere building for you' },
  ip_longnight: { kind: 'item', item: 'watch_lamp', name: 'Long Night watch-lamp', text: 'A lamp to wear at your collar' },
  gf_wraithlight: { kind: 'trick', name: 'Wraithlight', text: 'Your companion carries a light. All XP +1% while it’s with you' },
  hc_bloom: { kind: 'fitting', fit: 'bloom', name: 'The last bloom', text: 'It grows on your shelf by the fire' }
};
const LAST = D.QUEST_LASTING;
/* the one new thing to own, the watch-lamp, is an amulet defined with the other gear in js/data.js */
DQ.questKept = id => !!LAST[id] && done(id);
/* titles: worn like the collection's and the bestiary's, by id 'quest:<quest>' */
D.QUEST_TITLES = { wb_granary: 'Keeper of the Granary', sr_hermit: 'Answerer of Riddles', questmaster: 'Questmaster of Idlewick', wick_rest: 'Keeper of the Wick' };
DQ.questTitleEarned = id => id === 'questmaster' ? DQ.questmaster() : !!D.QUEST_TITLES[id] && done(id);
{ const set0 = DQ.setTitle, hero0 = DQ.heroTitle;
  DQ.setTitle = t => { if (typeof t === 'string' && t.startsWith('quest:')) { S().title = DQ.questTitleEarned(t.slice(6)) ? t : null; DQ.emit && DQ.emit('title'); return; } return set0(t); };
  DQ.heroTitle = () => { const t = S().title; if (typeof t === 'string' && t.startsWith('quest:')) return DQ.questTitleEarned(t.slice(6)) ? D.QUEST_TITLES[t.slice(6)] : ''; return hero0(); }; }
/* the companion's trick: a hundredth more XP in everything while a companion is with you */
{ const xp0 = DQ.extraXp; DQ.extraXp = sk => (xp0 ? xp0(sk) : 1) + (DQ.questKept('gf_wraithlight') && S().pets && S().pets.active ? .01 : 0); }
/* the house: what quests leave on the hearth's shelf (js/hearth.js asks) */
DQ.questFittings = () => { const out = []; if (!S()) return out; if (DQ.questKept('hc_bloom')) out.push({ id: 'bloom', name: 'The last bloom', text: 'the Hollow’s last flower, open on your shelf' });
  if (DQ.questmaster()) out.push({ id: 'questmaster', name: 'The Questmaster’s cup', text: 'for every quest in Idlewick, done' }); return out; };
{ const go0 = UI.DO && UI.DO.hearthgo; if (go0) UI.DO.hearthgo = a => String(a || '').startsWith('quests') ? DQ.go('quests') : go0(a); }
/* given once, when the quest is handed in (a recipe and the lamp are also made good on load for an older hero) */
const grant = (id, quiet) => { const L = LAST[id]; if (!L || DQ.forecasting) return;
  if (L.kind === 'recipe' && DQ.learnRecipe) DQ.learnRecipe(L.recipe, quiet);
  if (L.kind === 'item' && D.ITEMS[L.item]) { const z = rec(id); if (z && !z.kept) { z.kept = true; DQ.grant ? DQ.grant(L.item, 1) : DQ.give(L.item, 1); } }
  if (L.kind === 'project' && !quiet) { const z = rec(id); if (z && !z.kept) { z.kept = true; const next = Object.entries(D.PROJECTS).find(([pid, p]) => p.town === 'saltmere' && !p.relic && !S().projects[pid]);
    if (next) { S().projects[next[0]] = true; if (S().projectGiven) delete S().projectGiven[next[0]]; DQ.fxDirty && DQ.fxDirty(); DQ.log && DQ.log(`Tolla’s crew: ${next[1].story}`, 'good'); DQ.emit && DQ.emit('project', next[0]); z.built = next[0]; }
    else { DQ.addCoins(2000); DQ.log && DQ.log('Every building in Saltmere is restored already, so Tolla’s crew has sent you 2,000 coins.', 'good'); } } } };
(DQ.saveChecks = DQ.saveChecks || []).push(st => { if (!st || !st.q) return; const keep = DQ.S; DQ.S = st;
  try { for (const id of Object.keys(LAST)) { const z = st.q[id]; if (!z || z.s !== 'done') continue; const L = LAST[id];
      if (L.kind === 'recipe') { st.recipes = st.recipes || { known: {}, heard: {} }; st.recipes.known = st.recipes.known || {}; st.recipes.heard = st.recipes.heard || {}; if (!st.recipes.known[L.recipe]) st.recipes.known[L.recipe] = st.recipes.heard[L.recipe] = Date.now(); }
      if (L.kind === 'item' && !z.kept && D.ITEMS[L.item]) { z.kept = true; st.inv = st.inv || {}; st.inv[L.item] = (st.inv[L.item] || 0) + 1; } }
    /* a closer in progress under its old objectives starts its new ones from nothing */
    for (const id of Object.keys(CLOSERS)) { const z = st.q[id]; if (!z || z.s === 'done' || z.cosy || CLOSERS[id].routed) continue; z.p = D.QM[id].obj.map(() => 0); z.s = 'active'; z.cosy = 1; }
    for (const id of WICK_IDS) { const z = st.q[id]; if (z && z.s !== 'done' && (!Array.isArray(z.p) || z.p.length !== D.QM[id].obj.length)) z.p = D.QM[id].obj.map(() => 0); }
    if (typeof st.title === 'string' && st.title.startsWith('quest:') && !D.QUEST_TITLES[st.title.slice(6)]) st.title = null; } finally { DQ.S = keep; } });

/* ---------- Questmaster and The Wick at Rest ---------- */
const WICK_IDS = ['wick_supper', 'wick_table', 'wick_rest'];
const tiered = () => D.QUESTS.filter(q => q.tier && !q.wick);
DQ.questmasterCount = () => tiered().filter(q => done(q.id)).length;
DQ.questmasterGoal = () => tiered().length;
DQ.questmaster = () => !!S() && DQ.questmasterCount() >= DQ.questmasterGoal();
{ const a = (D.ACH || []).find(x => x.name === 'Questmaster'); if (a) { a.coins = 25000; /* the last reward for every quest pays in full, outside the economy pass's 35% (owner, 21 Dec 2026) */ a.goal = DQ.questmasterGoal(); a.val = () => DQ.questmasterCount(); a.desc = `Complete all ${a.goal} story, working and errand quests.`; } }
const W = (id, giver, town, name, req, blurb, obj, reward, thanks, host) => { if (D.QM[id]) return; const q = { id, town, name, giver, adv: 1, req, blurb, obj, reward, thanks, spoken: true, tier: 'story', wick: true, cosy: true }; if (host) q.host = host; D.QUESTS.push(q); D.QM[id] = q; };
W('wick_supper', 'Elder Peg', 'willowbrook', 'The Wick at Rest: Supper for Peg', null,
  'Well, that’s everybody’s jobs done, pet, and the noon bell’s back home. I wondered if I could come and sit by your fire one evening? I’ve got something I’d like to read to you. If you do some bread, I’ll bring myself, and don’t tidy up on my account.',
  [H('Elder Peg')], { xp: { cooking: 20000 }, coins: 5000 }, 'That was nice, pet. I’d only meant to stay an hour. Mabel wants to see you, she’s had an idea about a table. I’d wear something you don’t mind getting gravy on.',
  { item: 'bread', n: 3, lines: ['Elder Peg has brought the first draft of the letter that came under your door. She reads it out, crossings-out and all.', '“I’d put ‘the village needs a hero’, but Mabel said nobody’d come. So then I put ‘the village needs somebody’. And then I thought, well, it’s you I want, so I put your name.”', 'She has two slices of bread, folds the letter up and leaves it on your mantelpiece.'] });
W('wick_table', 'Mabel the Cook', 'willowbrook', 'The Wick at Rest: The Long Table', 'wick_supper',
  'I’m putting one long table down the middle of the lane, love, and I’ve asked every town to come. I’ve borrowed chairs from everybody I know. I can do the potatoes, but I can’t do all of it. Could you bring me three honey roasts, three pumpkin pies and three berry cakes? I taught you, so I know they’ll be good.',
  [O('deliver', 'honey_roast', 3, 'Bring 3 honey roasts'), O('deliver', 'pumpkin_pie', 3, 'Bring 3 pumpkin pies'), O('deliver', 'berry_cake', 3, 'Bring 3 berry cakes')], { xp: { cooking: 60000 }, coins: 8000 },
  'There were two hundred and twelve of us, love, and Hrod sat next to Bramble and they talked about goats until midnight, and nobody went home hungry. Somebody went home with my good ladle, though. I had a little cry in the pantry afterwards, but it was the onions.');
W('wick_rest', 'Elder Peg', 'willowbrook', 'The Wick at Rest: Lights Out', 'wick_table',
  'I’ve one last thing to ask you, pet. Would you finish mending Withy Green, all six buildings? And when they’re done, have me round again, and we’ll go down the lane and see to the lamps together. I can’t reach the high ones any more.',
  [R('willowbrook', 6), H('Elder Peg')], { xp: { cooking: 40000 }, coins: 15000 }, 'That’s all of them, pet, and we were done by nine. I left yours lit. I can see it from my bed, you know, so I always have a look. Thank you, for all of it.',
  { item: 'market_stew', n: 1, lines: ['You and Elder Peg walk down the lane at dusk and put the lamps out one by one. She does the low ones.', '“The night I wrote to you there was one light on in this lane, and it was mine. I’d gone round knocking on doors first, you know. Your old room was the only one I had left to offer.”', 'Yours is the last lamp. She looks at it for a while, then says goodnight and leaves it burning.'] });
for (const id of WICK_IDS) { const q = D.QM[id]; if (q && q.host && !D.ITEMS[q.host.item]) q.host.item = 'bread'; }
LAST.wick_rest = { kind: 'title', name: 'Keeper of the Wick', text: 'A title to wear' };
{ const u0 = DQ.questUnlocked; DQ.questUnlocked = q => (q && q.wick ? DQ.questmaster() : true) && u0(q); }
{ const b0 = DQ.questBlockers; if (b0) DQ.questBlockers = q => { const out = b0(q); if (q && q.wick && !DQ.questmaster()) out.unshift(`Finish every other quest (${DQ.questmasterCount()} of ${DQ.questmasterGoal()})`); return out; }; }

/* ---------- declared reward types ---------- */
for (const id of Object.keys(LAST)) { const q = D.QM[id]; if (!q) continue; q.rtype = 'lasting'; q.lasting = LAST[id]; }
for (const id of ['wick_supper', 'wick_table']) if (D.QM[id]) D.QM[id].rtype = 'plain';

/* ---------- who the work was for (the Story quests' twist) ---------- */
const who = DQ.questWho, add = DQ.questTwistAdd;
if (who && add) {
  add('mq_smithing', who('The first thing off the cold forge: who has it?', 'Brannoc keeps it', 'There, it’s drawing well. Edda would say the bellows need new leather, and she’d be right. Bring me what you make and I’ll have a look at the edges for you.', 'It goes on the village gate', 'They’ve hung it on the gate. Would have filed that edge first, if anybody had asked.'));
  add('mq_thieving', who('What happens to what you lifted?', 'It goes back, quietly', 'You were watching the wrong hand again! You caught me, though, so that’s a pass. Try the mill lane on a Thursday, and don’t spend it in front of the people it came from, will you?', 'Whisper keeps one small thing', 'I kept the button. Sentiment. Don’t look at me like that, it was a nice button.'));
  add('mq_crafting', who('Your first stitching: who wears it?', 'Hettie’s shop window', 'There, that seam will hold. Pull on it, go on. If one goes wrong, unpick it straight away, dear. The sergeant never does, and you should see his trousers.', 'The scarecrow by the green', 'The scarecrow’s never looked smarter, dear. Orrin said good morning to it.'));
  add('mq_ranged', who('Where does your first target hang?', 'Wynn’s lodge wall', 'That was really good shooting. Here’s your bow. And some arrows, sorry, I nearly forgot the arrows. I’ve kept the target you used, and I’ve, um, I’ve put it up on my wall.', 'The mill, where the children can see', 'The, um, the mill children are throwing acorns at it. They say the arrow hole was them.'));
  add('mq_magic', who('The first page you dried: where does it go?', 'Back on Merrow’s shelf', 'You’ve found all of it, even page forty! I’d assumed that one was inside a fish. Here, take the staff and some runes. If anything in your house starts humming, put it outside and come and get me.', 'Read aloud on the quay', 'The dockhands asked how the book ends (in an index, I’m afraid, they were very good about it).'));
  add('crownfall', who('The Hollow King’s crown: what is done with it?', 'The Herald buries it', 'It’s over. I’ve buried his crown in the garden, and I said a few words. Thank you. I’ve been waiting here for a very long time.', 'It goes to the museum', 'They have put it behind glass with a card. Children point at it. He would have hated that.'));
  add('wb_granary', who('Who sits at the head of the granary table?', 'Mabel, obviously', CLOSERS.wb_granary && CLOSERS.wb_granary.thanks, 'Nobody: it’s a round of benches', 'There were nineteen for supper in the end, all on benches, and nobody could get up without everybody getting up. You’d better look after the granary from now on, love, it’s mainly sweeping.'));
  add('mb_bellhares', who('Who else hears the recipe?', 'Only you', CLOSERS.mb_bellhares && CLOSERS.mb_bellhares.thanks, 'The mill children, listening at the door', 'They heard every word through your door, the little ferrets. Well, it’s theirs too then, dear. One of them wrote it on his hand.'));
  add('sm_fleet', who('The first mended boat: what is she called?', 'Tolla names her', 'The fittings are on, and the boats are watertight. And I said we’d owe you one, so my crew’s finished the next building on the harbour list. There’s nothing to pay. I’ve named the first boat Enough Iron.', 'The harbour children name her', 'The children named her Boaty, so that’s what I’ve painted on her, no charge. The yard’s done the next job on the harbour list for you.'));
  add('ip_longnight', who('Who has the first watch of the long night?', 'Hrod, as ever', CLOSERS.ip_longnight && CLOSERS.ip_longnight.thanks, 'The youngest, with Hrod asleep by the brazier', 'The recruit ordered me to sleep, so I slept. Keep the lamp, and do not mention it.'));
  add('gf_wraithlight', who('The fed walkers: where do they sleep?', 'Mother Alder’s hall', CLOSERS.gf_wraithlight && CLOSERS.gf_wraithlight.thanks, 'Sorrel’s boat shed', 'Sorrel put them up among the hulls. Nobody followed a light last night. One followed your animal home instead, and stayed.'));
  add('ef_furnace', who('The first pour from the woken furnace: what is cast?', 'A bell for the watch', 'She’s lit again, thank you. We cast a bell with the first pour. It’s out of tune, and nobody minds. Come and watch how I bank the coal. An old smith taught me, and you may as well know it too.', 'Nails, for whoever needs them', 'We poured nails, four hundred of them, and most of the roofs are tighter for it. Now watch how I bank the coal.'));
  add('sr_hermit', who('Who tells the brothers the answer?', 'Tull, gently', CLOSERS.sr_hermit && CLOSERS.sr_hermit.thanks, 'You, at supper', 'You told them over supper, which was the answer, so they got it twice. Brother Aldous has not stopped laughing.'));
  add('hc_bloom', who('Where in the Hollow do its seeds go, come autumn?', 'The quiet garden', CLOSERS.hc_bloom && CLOSERS.hc_bloom.thanks, 'Every doorstep', 'A seed for every doorstep. Most of the houses are empty, but I knocked first. It opened this morning, in your window.'));
}

/* ---------- handing in, hosting, readiness ---------- */
const settle = () => { if (!S() || !S().q || DQ.forecasting) return; for (const q of D.QUESTS) { if (!q.cosy) continue; const z = rec(q.id); if (!z || z.s !== 'active') continue;
  if (!Array.isArray(z.p) || z.p.length !== q.obj.length) z.p = q.obj.map(() => 0);
  if (q.obj.every((o, i) => DQ.objProg(q, z, i) >= o.n)) { z.s = 'ready'; DQ.log && DQ.log(`Quest ready: ${q.name}.`, 'quest');
    if (!(DQ.sim && DQ.sim.on) && DQ.notify) DQ.notify({ kind: 'quest', key: 'qr:' + q.id, icon: 'quest', col: '#d8a64a', title: 'Quest ready to claim', text: q.name, action: { label: 'Claim reward', fn: () => DQ.go('quests') }, sound: 'quest', ttl: 12000 });
    DQ.emit && DQ.emit('quests'); } } };
DQ.questStorySettle = settle;
/* the meal a host objective asks for, for its row of pictures (js/quest_pictures.js) */
DQ.questMeal = o => { const q = D.QUESTS.find(x => x.host && x.obj.includes(o)); return q ? q.host.item : null; };
DQ.on && DQ.on('project', settle);
if (DQ.qev) { const q0 = DQ.qev; DQ.qev = (...a) => { const r = q0(...a); settle(); return r; }; }
if (DQ.startQuest) { const s0 = DQ.startQuest; DQ.startQuest = id => { const r = s0(id), z = rec(id); if (z && D.QM[id] && D.QM[id].cosy) z.cosy = 1; settle(); return r; }; }
DQ.hostWhy = id => { const q = D.QM[id], z = rec(id); if (!q || !q.host || !z || z.s !== 'active') return 'Nothing to host.'; const i = q.obj.findIndex(o => o.ev === 'host'); if (i < 0 || z.p[i]) return 'Already done.';
  if (DQ.forecasting) return 'Not in a forecast.'; if (DQ.have(q.host.item) < q.host.n) return `You need ${q.host.n} ${iname(q.host.item).toLowerCase()} in your pack.`; return ''; };
DQ.hostVisitor = id => { if (DQ.hostWhy(id)) return false; const q = D.QM[id], z = rec(id), i = q.obj.findIndex(o => o.ev === 'host'), before = JSON.parse(JSON.stringify(S()));
  DQ.take(q.host.item, q.host.n); z.p[i] = 1; (S().seen = S().seen || {})['host:' + id] = 1;
  if (DQ.save && DQ.save() === false) { DQ.S = before; DQ.fxDirty && DQ.fxDirty(); DQ.invDirty = true; DQ.toast && DQ.toast('Could not save, so nobody has come round yet.', true); return false; }
  if (DQ.journal) DQ.journal('quest', `${q.host && q.obj[i].key} came round to your hearth.`, 'house');
  settle(); DQ.emit && DQ.emit('quests'); return true; };
UI.DO = UI.DO || {};
UI.DO.qhost = id => { const q = D.QM[id]; if (!DQ.hostVisitor(id)) { const why = DQ.hostWhy(id); if (why && DQ.toast) DQ.toast(why, true); return; }
  const who = q.obj.find(o => o.ev === 'host').key;
  DQ.modal({ title: 'By your hearth', wide: true, body: `<div class="host-scene">${DQ.folkPortrait ? DQ.folkPortrait(who, 96, 'host-face') : ''}<div class="journal-reading">${q.host.lines.map(l => `<p>${esc(l)}</p>`).join('')}</div></div>`, actions: [{ label: 'Continue', primary: true, role: 'plain', fn: () => { DQ.closeModal(); UI.render && UI.render(false); } }] }); };
UI.DO.qtitle = id => { const t = 'quest:' + id, before = S().title; DQ.setTitle(before === t ? null : t); if (DQ.save && DQ.save() === false) S().title = before; UI.render && UI.render(false); UI.renderHud && UI.renderHud(); };
{ const c0 = DQ.claimQuest; DQ.claimQuest = (id, ...rest) => { const was = rec(id) && rec(id).s, out = c0(id, ...rest); if (was === 'ready' && done(id)) { grant(id);
      if (id === 'wick_rest' || DQ.questmaster()) DQ.achDirty = true;
      if (!D.QM[id].wick && DQ.questmaster() && !(S().seen || {}).questmaster) { (S().seen = S().seen || {}).questmaster = 1;
        if (!(DQ.sim && DQ.sim.on) && DQ.notify) DQ.notify({ kind: 'unlock', key: 'questmaster', icon: 'star', col: '#f0c850', title: 'Questmaster of Idlewick', text: 'You’ve done every quest in the valley. There’s a title for you, a cup for your shelf and a new quest from Elder Peg.', action: { label: 'Quests', fn: () => DQ.go('quests') }, ttl: 16000, burst: true }); } }
    return out; }; }
/* what the quest says it pays: the thing kept, with its XP and coins */
{ const rt0 = DQ.rewardText; DQ.rewardText = (r, q) => { const out = rt0(r, q); if (q && LAST[q.id] && !(r && r.choice)) out.push(LAST[q.id].name); return out; }; }

/* ---------- the quest's card: the host button and the title to wear ---------- */
if (UI.V && UI.V.quests) { const v0 = UI.V.quests; UI.V.quests = () => { settle(); let h = v0(); if (typeof h !== 'string') return h;
  /* the Questmaster's title is offered beside the journal's heading once earned */
  if (DQ.questmaster()) h = h.replace(/(<h2>Your stories<\/h2>)(<\/div><nav class="tabs" aria-label="Quest status">)/, (m, a, b) => a + UI.questmasterChip() + b);
  if (UI.questRevealId) return h;
  const id = UI.tab && UI.tab.questSelected, q = id && D.QM[id], z = q && rec(id); if (!q) return h; let box = '';
  if (q.host && z && z.s === 'active' && !z.p[q.obj.findIndex(o => o.ev === 'host')]) { const why = DQ.hostWhy(id), who = q.obj.find(o => o.ev === 'host').key;
    box += `<div class="quest-twist quest-host"><span class="k">At your hearth</span><button class="btn primary" data-do="qhost" data-a="${id}" ${why ? 'disabled' : ''}>Have ${esc(who)} round</button><span>${esc(`${q.host.n} ${iname(q.host.item).toLowerCase()} from your pack`)}: <b class="mono">${fmt(DQ.have(q.host.item))} / ${q.host.n}</b></span></div>`; }
  if (LAST[id]) { const L = LAST[id], kept = done(id), tid = D.QUEST_TITLES[id] ? id : null;
    box += `<div class="quest-twist quest-keep"><span class="k">${kept ? 'Yours to keep' : 'You will keep'}</span><b>${esc(L.name)}</b><span>${esc(L.text)}</span>${kept && tid ? `<button class="btn sm ${S().title === 'quest:' + tid ? 'on' : ''}" data-do="qtitle" data-a="${tid}" aria-pressed="${S().title === 'quest:' + tid}">${S().title === 'quest:' + tid ? 'Wearing it' : 'Wear title'}</button>` : ''}</div>`; }
  if (!box) return h; const card = h.indexOf('id="q-' + id + '"'); if (card < 0) return h; const at = h.indexOf('<div class="journal-giver">', card); if (at < 0) return h;
  return h.slice(0, at) + box + h.slice(at); }; }
/* the Questmaster's title is offered on the Quests page header once earned */
UI.questmasterChip = () => DQ.questmaster() ? `<button class="btn sm ${S().title === 'quest:questmaster' ? 'on' : ''}" data-do="qtitle" data-a="questmaster" aria-pressed="${S().title === 'quest:questmaster'}">${S().title === 'quest:questmaster' ? 'Wearing: Questmaster of Idlewick' : 'Wear title: Questmaster of Idlewick'}</button>` : '';
})();
