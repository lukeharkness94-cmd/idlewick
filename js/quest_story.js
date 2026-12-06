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

   Questmaster: every tiered quest done (the 63 and the nine relic chapters) pays the old 25,000 coins through its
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
  /* Willowbrook's closer keeps its two approaches (js/muse_side_stories.js holds its objectives and its recipe) */
  wb_granary: { routed: true, thanks: 'They ate the lot and stayed for the washing-up, which has never happened. You’ve the keeping of the granary now. It’s mostly sweeping.' },
  mb_bellhares: { obj: [O('harvest', 'strawberry', 10, 'Bring in 10 strawberries before the moon'), H('Granny Bramble')], host: { item: 'baked_potato', n: 2, lines: ['Granny Bramble takes the chair nearest the fire and both potatoes.', '“There she is. The hare moon. My mother watched it from this same sort of chair and told me the cake while it rose. So. Four strawberries, and you mustn’t rush the eggs.”', 'She tells it once, slowly. You are fairly sure she is checking you are listening.'] },
    blurb: 'The hare moon’s nearly up, dear, and I’ve nobody to watch it with since the goats lost interest. Bring in ten strawberries before it rises, then have me round to your fire. Two baked potatoes will do. I’ll bring the recipe my mother wouldn’t write down.',
    thanks: 'That’s the first hare moon I’ve seen from a chair in years. The recipe’s yours now. Don’t write it down.' },
  sm_fleet: { obj: [O('deliver', 'bar_iron', 10, 'Bring 10 iron bars for the fittings'), R('saltmere', 1)],
    blurb: 'The fleet’s held together with rope and optimism. Ten iron bars would do it. And the yard works better when the harbour looks as if somebody loves it, so mend something down there too. Then my crew owes you one, and we pay in carpentry.',
    thanks: 'Fittings on, hulls tight. The yard owed you, so we did the next job on the harbour list ourselves. Don’t look surprised. We can build.' },
  ip_longnight: { obj: [O('deliver', 'swordfish', 10, 'Stock the watch with 10 cooked swordfish'), H('Captain Hrod')], host: { item: 'lobster', n: 2, lines: ['Captain Hrod sits as if the chair might be an ambush, then eats both lobsters without putting his gloves down.', '“Thirty winters I’ve stood the long night. Never once sat it. Don’t tell the garrison this is pleasant.”', 'He leaves a watch-lamp on your mantel on the way out, and pretends he forgot it.'] },
    blurb: 'The long night’s coming and the watch eats like a siege. Ten cooked swordfish for the stores. And I am told, by people who outrank me in no way, that I should sit down for one evening first. Your hearth will do. Two lobsters.',
    thanks: 'The watch is fed and I have sat down. Once. Keep the lamp. It’s seen every long night since my grandfather’s, and it wants a better view.' },
  gf_wraithlight: { obj: [O('cook', 'monkfish', 15, 'Cook 15 monkfish for the road'), O('deliver', 'monkfish', 10, 'Carry 10 cooked monkfish to Mother Alder'), R('gloomfen', 1)],
    blurb: 'The wraithlights only lead people astray who are cold and hungry, child. Feed the road and they have nobody to lead. Cook monkfish, bring me ten for the walkers, and mend one thing in the fen so there is somewhere warm to walk to.',
    thanks: 'Nobody followed a light last night. One followed your animal home instead, and stayed. I should let it. It seems to like the work.' },
  ef_furnace: { obj: [O('smith', '*', 10, 'Smith 10 pieces at the cooling anvils'), R('emberfall', 2)],
    blurb: 'The furnace heart’s gone quiet, and a quiet furnace is only a hole with opinions. Work the cooling anvils, ten pieces, anything. And put two of this town’s buildings back on their feet. A furnace wants a town to be warm at.',
    thanks: 'She’s drawing again. Stand here. Watch what I do with the coal. Nobody taught me this, I stole it by watching, and now so have you.' },
  sr_hermit: { obj: [O('harvest', 'starfruit', 10, 'Bring in 10 starfruit as a gift'), H('Abbot Seren')], host: { item: 'honey_roast', n: 1, lines: ['Abbot Seren arrives with the hermit’s riddle folded in his sleeve and reads it aloud between mouthfuls.', '“What is given whole, shared out, and larger afterwards? We have had four hundred years of clever answers.”', 'He looks at the empty plate, then at the fire, then at you, and starts to laugh.'] },
    blurb: 'The hermit left us a riddle and four centuries of headaches. I have stopped trying to answer it at a desk. Bring in ten starfruit for the brothers, and let me bring the riddle to your hearth. A honey roast would help me think.',
    thanks: 'Supper. The answer was supper. Four hundred years. I shall tell the brothers gently, and I shall tell them you got there first.' },
  hc_bloom: { obj: [R('hollow', 2), H('The Last Herald')], host: { item: 'pumpkin_pie', n: 1, lines: ['The Last Herald stands in your doorway a long moment before coming in. It has been some time since anyone asked.', '“There is one flower left in the Hollow. It has not opened in my lifetime. I think it has been waiting for a window with somebody behind it.”', 'The pot goes on your shelf. By the time the pie is finished, the bud has turned towards the fire.'] },
    blurb: 'A town is not the stone. Put two of the Hollow’s buildings right, so that there is something to come home to. Then, if you will have me, I should like to sit at a fire that is not a memorial. I will bring the last thing here that still grows.',
    thanks: 'It opened this morning. I was not there to see it, which is as it should be. It is your window it chose.' }
};
for (const [id, c] of Object.entries(CLOSERS)) { const q = D.QM[id]; if (!q) { delete CLOSERS[id]; continue; }
  if (c.host && !D.ITEMS[c.host.item]) { c.obj = c.obj.filter(o => o.ev !== 'host'); delete c.host; }
  q.thanks = c.thanks; q.cosy = true; if (c.routed) continue;
  q.obj = c.obj; q.blurb = c.blurb; if (c.host) q.host = c.host; }

/* ---------- what each leaves behind ---------- */
D.QUEST_LASTING = {
  wb_granary: { kind: 'title', name: 'Keeper of the Granary', text: 'A title to wear' },
  sr_hermit: { kind: 'title', name: 'Answerer of Riddles', text: 'A title to wear' },
  mb_bellhares: { kind: 'recipe', recipe: 'hare_moon_cake', name: 'Hare Moon cake', text: 'A recipe, in Cooking' },
  ef_furnace: { kind: 'recipe', recipe: 'furnace_heart', name: 'Furnace-heart ember', text: 'A recipe, in Smithing' },
  sm_fleet: { kind: 'project', name: 'The yard’s favour', text: 'Tolla’s crew restores the next Saltmere building for you' },
  ip_longnight: { kind: 'item', item: 'watch_lamp', name: 'Long Night watch-lamp', text: 'A lamp to wear at your collar' },
  gf_wraithlight: { kind: 'trick', name: 'Wraithlight', text: 'Your companion carries a light: all XP +1% while one is with you' },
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
    else { DQ.addCoins(2000); DQ.log && DQ.log('Saltmere is whole already, so Tolla’s crew sends 2,000 coins and an apology.', 'good'); } } } };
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
{ const a = (D.ACH || []).find(x => x.name === 'Questmaster'); if (a) { a.goal = DQ.questmasterGoal(); a.val = () => DQ.questmasterCount(); a.desc = `Complete all ${a.goal} story, working and errand quests.`; } }
const W = (id, giver, town, name, req, blurb, obj, reward, thanks, host) => { if (D.QM[id]) return; const q = { id, town, name, giver, adv: 1, req, blurb, obj, reward, thanks, spoken: true, tier: 'story', wick: true, cosy: true }; if (host) q.host = host; D.QUESTS.push(q); D.QM[id] = q; };
W('wick_supper', 'Elder Wren', 'willowbrook', 'The Wick at Rest: Supper for Wren', null,
  'You have done every job this valley had, and I have run out of things to ask for. So this is not a job. Come and let me sit by your fire for once. Bring bread. I will bring the letter I wrote you, the first one. I kept a copy. I wanted to see how it turned out.',
  [H('Elder Wren')], { xp: { cooking: 20000 }, coins: 5000 }, 'It turned out well. Better than the letter deserved. Mabel wants a word with you next, and by a word she means a table.',
  { item: 'bread', n: 3, lines: ['Elder Wren reads you the first letter aloud, the one that slid under your door. There are crossings-out you never saw.', '“I wrote ‘the village needs a hero’ and crossed it out. Too grand. Then ‘the village needs a hand’. That stayed.”', 'She eats the bread, folds the letter, and puts it on your mantel instead of back in her sleeve.'] });
W('wick_table', 'Mabel the Cook', 'willowbrook', 'The Wick at Rest: The Long Table', 'wick_supper',
  'One table, the length of the lane, every town on it. I’ve the chairs. I haven’t the food, because I’ve been busy borrowing chairs. Three honey roasts, three pumpkin pies, three berry cakes. And don’t tell me you’re not a cook. I taught you.',
  [O('deliver', 'honey_roast', 3, 'Bring 3 honey roasts'), O('deliver', 'pumpkin_pie', 3, 'Bring 3 pumpkin pies'), O('deliver', 'berry_cake', 3, 'Bring 3 berry cakes')], { xp: { cooking: 60000 }, coins: 8000 },
  'Hrod sat next to Granny Bramble and lost an argument about goats. The Herald had seconds. I’m not crying, it’s the onions, there were no onions.');
W('wick_rest', 'Elder Wren', 'willowbrook', 'The Wick at Rest: Lights Out', 'wick_table',
  'One last thing, and then I shall stop writing you letters. Well. Fewer letters. See that all of Willowbrook is mended, every building, and then come and help me put the lamps out. A village that can sleep is a finished job.',
  [R('willowbrook', 6), H('Elder Wren')], { xp: { cooking: 40000 }, coins: 15000 }, 'There. Every lamp out but yours. Leave that one. Somebody ought to keep a wick lit, and you have the knack.',
  { item: 'market_stew', n: 1, lines: ['You and Elder Wren walk the lane at dusk, lamp by lamp. She does the low ones. You do the ones she pretends she can reach.', '“When I wrote to you there was one light in this village, and it was mine, and I was thinking of putting it out.”', 'At your door she stops. Yours is the last one burning. She looks at it for a while, and leaves it.'] });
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
  add('mq_smithing', who('The first thing off the cold forge: who has it?', 'Brannoc keeps it', 'It’s ugly and it’s on my shelf. First thing off that forge in nine years. Don’t you dare make a better one.', 'It goes on the village gate', 'They’ve hung it on the gate. Everyone walks under your first try. Character-building, that.'));
  add('mq_thieving', who('What happens to what you lifted?', 'It goes back, quietly', 'Back in every pocket, and not one of them felt it. That’s the trade done properly. I’m almost proud.', 'Whisper keeps one small thing', 'I kept the button. Sentiment. Don’t look at me like that, it was a nice button.'));
  add('mq_crafting', who('Your first stitching: who wears it?', 'Hettie’s shop window', 'It’s in the window with a card that says “apprentice”. Three people have asked the price. I said it isn’t for sale. Yet.', 'The scarecrow by the green', 'The scarecrow’s never looked smarter. The crows are thinking it over.'));
  add('mq_ranged', who('Where does your first target hang?', 'Wynn’s lodge wall', 'It’s on the lodge wall, hole and all. Just the one hole. We’ll call that focus.', 'The mill, where the children can see', 'The mill children are throwing acorns at it and claiming your shots. Fame’s like that.'));
  add('mq_magic', who('The first page you dried: where does it go?', 'Back on Merrow’s shelf', 'Shelved. First book home in a generation. I have dusted the space beside it, in hope.', 'Read aloud on the quay', 'You read it to the dockhands. They wanted to know how it ended. So do I. Find the rest.'));
  add('crownfall', who('The Hollow King’s crown: what is done with it?', 'The Herald buries it', 'It is under the garden now, where it can do some good to the roots. I marked the place with nothing at all.', 'It goes to the museum', 'They have put it behind glass with a card. Children point at it. He would have hated that. Good.'));
  add('wb_granary', who('Who sits at the head of the granary table?', 'Mabel, obviously', CLOSERS.wb_granary && CLOSERS.wb_granary.thanks, 'Nobody: it’s a round of benches', 'No head of the table. Benches. Everyone passing everything to everyone. It was chaos. Do it again next week. You’ve the keeping of the granary now.'));
  add('mb_bellhares', who('Who else hears the recipe?', 'Only you', CLOSERS.mb_bellhares && CLOSERS.mb_bellhares.thanks, 'The mill children, listening at the door', 'They heard every word through your door, the little ferrets. Well. It’s theirs too, then, and yours. Still don’t write it down.'));
  add('sm_fleet', who('The first mended boat: what is she called?', 'Tolla names her', 'I’ve called her Enough Iron. The yard owed you, so we did the next job on the harbour list ourselves. We can build.', 'The harbour children name her', 'The children named her Boaty. I am told this is tradition somewhere. The yard still did the next job on the harbour list for you.'));
  add('ip_longnight', who('Who has the first watch of the long night?', 'Hrod, as ever', CLOSERS.ip_longnight && CLOSERS.ip_longnight.thanks, 'The youngest, with Hrod asleep by the brazier', 'I slept. On watch. By order of a recruit. Keep the lamp, and never mention this.'));
  add('gf_wraithlight', who('The fed walkers: where do they sleep?', 'Mother Alder’s hall', CLOSERS.gf_wraithlight && CLOSERS.gf_wraithlight.thanks, 'Sorrel’s boat shed', 'Sorrel put them up among the hulls. Nobody followed a light last night. One followed your animal home instead, and stayed.'));
  add('ef_furnace', who('The first pour from the woken furnace: what is cast?', 'A bell for the watch', 'We cast a bell. It’s flat. It’s ours. Now watch what I do with the coal, and steal it properly.', 'Nails, for whoever needs them', 'Nails. Four hundred of them. Least glorious first pour in history, and every roof in town’s tighter. Now watch the coal.'));
  add('sr_hermit', who('Who tells the brothers the answer?', 'Seren, gently', CLOSERS.sr_hermit && CLOSERS.sr_hermit.thanks, 'You, at supper', 'You told them over supper, which was the answer, so they got it twice. Brother Aldous has not stopped laughing.'));
  add('hc_bloom', who('Where in the Hollow do its seeds go, come autumn?', 'The quiet garden', CLOSERS.hc_bloom && CLOSERS.hc_bloom.thanks, 'Every doorstep', 'A seed for every doorstep. Most are empty houses. That is rather the point. It opened this morning, in your window.'));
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
  DQ.modal({ title: 'By your hearth', wide: true, body: `<div class="host-scene">${DQ.folkPortrait ? DQ.folkPortrait(who, 96, 'host-face') : ''}<div class="journal-reading">${q.host.lines.map(l => `<p>${esc(l)}</p>`).join('')}</div></div>`, actions: [{ label: 'Continue', primary: true, fn: () => { DQ.closeModal(); UI.render && UI.render(false); } }] }); };
UI.DO.qtitle = id => { const t = 'quest:' + id, before = S().title; DQ.setTitle(before === t ? null : t); if (DQ.save && DQ.save() === false) S().title = before; UI.render && UI.render(false); UI.renderHud && UI.renderHud(); };
{ const c0 = DQ.claimQuest; DQ.claimQuest = (id, ...rest) => { const was = rec(id) && rec(id).s, out = c0(id, ...rest); if (was === 'ready' && done(id)) { grant(id);
      if (id === 'wick_rest' || DQ.questmaster()) DQ.achDirty = true;
      if (!D.QM[id].wick && DQ.questmaster() && !(S().seen || {}).questmaster) { (S().seen = S().seen || {}).questmaster = 1;
        if (!(DQ.sim && DQ.sim.on) && DQ.notify) DQ.notify({ kind: 'unlock', key: 'questmaster', icon: 'star', col: '#f0c850', title: 'Questmaster of Idlewick', text: 'Every quest in the valley, done. A title, a cup for your shelf, and one last letter from Elder Wren.', action: { label: 'Quests', fn: () => DQ.go('quests') }, ttl: 16000, burst: true }); } }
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
    box += `<div class="quest-twist quest-host"><span class="k">At your hearth</span><button class="btn primary" data-do="qhost" data-a="${id}" ${why ? 'disabled' : ''}>Have ${esc(who)} round</button><span>${esc(`${q.host.n} ${iname(q.host.item).toLowerCase()} from your pack`)} · <b class="mono">${fmt(DQ.have(q.host.item))} / ${q.host.n}</b></span></div>`; }
  if (LAST[id]) { const L = LAST[id], kept = done(id), tid = D.QUEST_TITLES[id] ? id : null;
    box += `<div class="quest-twist quest-keep"><span class="k">${kept ? 'Yours to keep' : 'You will keep'}</span><b>${esc(L.name)}</b><span>${esc(L.text)}</span>${kept && tid ? `<button class="btn sm ${S().title === 'quest:' + tid ? 'on' : ''}" data-do="qtitle" data-a="${tid}" aria-pressed="${S().title === 'quest:' + tid}">${S().title === 'quest:' + tid ? 'Wearing it' : 'Wear title'}</button>` : ''}</div>`; }
  if (!box) return h; const card = h.indexOf('id="q-' + id + '"'); if (card < 0) return h; const at = h.indexOf('<div class="journal-giver">', card); if (at < 0) return h;
  return h.slice(0, at) + box + h.slice(at); }; }
/* the Questmaster's title is offered on the Quests page header once earned */
UI.questmasterChip = () => DQ.questmaster() ? `<button class="btn sm ${S().title === 'quest:questmaster' ? 'on' : ''}" data-do="qtitle" data-a="questmaster" aria-pressed="${S().title === 'quest:questmaster'}">${S().title === 'quest:questmaster' ? 'Wearing: Questmaster of Idlewick' : 'Wear title: Questmaster of Idlewick'}</button>` : '';
})();
