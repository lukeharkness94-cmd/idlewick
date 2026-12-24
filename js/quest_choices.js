/* Idlewick: the Working quests' twist and their choice of two rewards (owner, 4 Dec 2026, the quest rewrite, stage 2
   of 3; tiers and reward types are in js/quest_tiers.js; tests/quest-choices.cjs).

   The twist. Each of the 24 Working quests keeps its fetch or kill and adds one small decision:
     - 'alt': one objective can be met a second way (another timber, another road, another fish). It is asked when the
       quest is accepted. Until it is answered the quest counts the first way, so nothing ever waits on it.
     - 'who': the same goods can go to one of two people. It is asked when the work is done, before the hand-in.
   An unanswered twist picks itself after 60 seconds of game time (D.QUEST_TWIST_MS, so time away counts): the way the
   hero is better set up for, the first when there is nothing in it. A twist changes the objective or the giver's
   closing words and what the journal remembers, never what is unlocked.

   The reward. The 20 mid-tier Working quests pay one of two rewards, chosen after the quest is already done: coins and
   an item, or XP and some of the town's material. Handing in never waits on it: the quest completes, the next one
   opens, and the choice sits in the Waiting decisions inbox (S.inbox, type 'questpay') until the player takes it,
   on the quest's own card or from the inbox. Everything in either reward can be got another way.

   Saved on the quest's own record: S.q[id].tw = { at, pick } and S.q[id].owed / S.q[id].pick. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui || (DQ.ui = {}), S = () => DQ.S;
const esc = DQ.esc || (s => String(s)), fmt = n => Number(n).toLocaleString('en-GB');
D.QUEST_TWIST_MS = 60000;
const GT = () => (S() && S().gameTime) || 0;

/* ---------- the twists ---------- */
const alt = (i, ask, a, ev, key, n, label, b) => ({ kind: 'alt', i, ask, a: { label: a }, b: { label: b, obj: { ev, key, n, label } } });
const who = (ask, a, aSay, b, bSay) => ({ kind: 'who', ask, a: { label: a, thanks: aSay }, b: { label: b, thanks: bSay } });
D.QUEST_TWISTS = {
  goblin_menace: who('Who hears first that the road is clear?', 'Tell Orrin quietly', 'Six of them? That is what I counted too. Thank you. It has been quiet on the east road since you went out. Their chief is called Grubnash, and he is up at the hill fort. He always shouts before he swings, so listen for it.', 'Tell the whole inn', 'Mabel had told everyone before I had found my hat. I had a speech ready.'),
  hungry_cook: who('Who gets the first plate?', 'Mabel’s regulars', 'Eight of them, and you haven’t burnt a single one! You should have seen my first lot. Thank you, love. Here, take this, and eat something before you go up to that fort.', 'Peg, who forgot lunch', 'Peg ate standing up and asked what it was afterwards. You’ll make a cook yet.'),
  miners_pick: who('What becomes of the offcuts?', 'Brannoc’s stove', 'Those’ll do nicely, thank you. Here’s the pickaxe I promised you. The handle’s ash, so keep it dry, and don’t use it as a lever.', 'Mabel’s kindling box', 'Good handle. Mabel says thank you for the kindling, and I say that was my kindling.'),
  chiefs_end: who('Grubnash’s banner: where does it go?', 'Over the inn door', 'You did it. I walked round the fort twice to make sure, and it is empty. The road to Mossbarrow is open again. They could do with your help over there, because something big has been trampling their crops.', 'On Orrin’s bonfire', 'It burned badly and smelled worse. Best fire this village has had in years.'),
  boar_hunt: alt(2, 'What should the fence stakes be cut from?', 'Ordinary timber', 'chop', 'oak', 4, 'Cut 4 oak logs for the field fence', 'Oak: fewer stakes, harder wood'),
  king_of_the_wood: who('Old Tusk’s tusks: who gets them?', 'Wynn’s wall', 'You did it. I went up and sat with him for a bit, afterwards. I’ve, um, I’ve put the tusks up over my door. Thank you. I don’t think I could have done it.', 'The mill door', 'They’re over the mill door. The miller’s children have named them. It’s, um, Left and Right.'),
  crab_cull: alt(1, 'Ilsa will take either timber for the jetty.', 'Ordinary timber', 'chop', 'willow', 5, 'Cut 5 willow logs for the jetty', 'Willow: fewer logs, it likes the wet'),
  captains_bane: who('The captain’s hat: where does it end up?', 'Ilsa’s office', 'You beat him! I’ve hung his hat up behind my desk. A captain came in to argue about his fees this morning, and he saw the hat, and he paid.', 'The harbour figurehead', 'Hat nailed to the figurehead, 10.15. A gull was sitting in it by noon. The crews salute it.'),
  trollbane: alt(0, 'Which road do you clear?', 'The high pass', 'kill', 'icewolf', 18, 'Defeat 18 ice wolves on the lower road', 'The lower road: ice wolves instead'),
  frostmaw_hunt: who('Frostmaw’s pelt: who has the use of it?', 'Hrod’s garrison', 'The pass is open, and the first carts went through this morning. Thank you. The men drew lots for the pelt and I won it, so I have given it to the hearth hall for everybody.', 'The hearth hall', 'Brunn has put the pelt by the hall fire, and half the town has sat on it.'),
  bone_collector: who('The bones: who takes them?', 'Nan, for burial', 'That’s all of them back in, and I’ve put names to most of them. Thank you, love. You carried them nicely. People usually bring a barrow.', 'Sorrel, for lime', 'Sorrel burned them for lime and mended the causeway. I minded less than I expected, they’re still holding people up.'),
  witchs_bane: who('Morwenna’s lantern: what is done with it?', 'Nan locks it away', 'Thank you, love. I went and sat in her kitchen for a while afterwards. The cake was still there, and she’d had a slice of it. I’ve brought her lantern home with me.', 'Sorrel hangs it on the jetty, unlit', 'It’s on the jetty, dark as a boot. Sorrel says a thing like that should have to watch the boats come home.'),
  drakehide_deal: alt(0, 'Bax will take either hide.', 'Ember drakes', 'kill', 'hound', 35, 'Defeat 35 lava hounds', 'Lava hounds: more of them, thinner hide'),
  cloud_harvest: alt(1, 'Which fish for the brothers’ table?', 'Skyfin', 'catch', 'stormray', 12, 'Catch 12 storm rays', 'Storm ray: fewer, and they fight'),
  storm_breaker: who('Zephyrion’s last feather: where is it kept?', 'The abbey bell tower', 'He’s gone, isn’t he? I heard the wind stop. Thank you. We’ve hung his last feather under the bell, and the bridges are all holding. Three of the brothers walked across this morning, just so they could walk back again.', 'Aldous’s garden', 'Have you seen Aldous’s beans? He staked them with the feather and they’ve gone up two feet.'),
  wyrm_slayer: who('The wyrm’s scale: who has it?', 'Ignis’s watch post', 'He’s dead. I went up and looked, and then I sent somebody else up to make sure. Thank you. I’ve nailed one of his scales over the watch post door. It’s still warm, so the night watch have been drying their socks on it.', 'Dob’s forge', 'Dob’s using it as a heat shield. Says it’s the best apron the forge ever had.'),
  ip_frostpelt: alt(2, 'Which wood for the hearths?', 'Maple', 'chop', 'cedar', 24, 'Chop 24 cedar logs for the hearths', 'Cedar: a little more, and it smells better'),
  gf_lanterns: alt(2, 'Which timber for the new posts?', 'Yew', 'chop', 'mangrove', 24, 'Chop 24 mangrove logs for new posts', 'Mangrove: fewer posts, already used to the water'),
  ef_glass: alt(1, 'Dob can work with either.', 'Runite ore', 'mine', 'obsidian', 20, 'Mine 20 obsidian', 'Obsidian: more of it, half-made glass already'),
  sr_feathers: alt(1, 'Which wood for the flag poles?', 'Elder', 'chop', 'windpine', 20, 'Chop 20 windpine logs for flag poles', 'Windpine: fewer poles, taller ones'),
  sr_golems: who('The golem cores: who is trusted with them?', 'Tull, for the abbey vault', 'Have you seen them, all stacked up? They look like loaves. The stairs are clear right up to the eyrie, and I had my lunch up there today for the first time in years. Thank you. Were there always that many swifts?', 'Aldous, for garden weights', 'Have you seen the garden? Aldous has all twenty golem cores holding down his cloches.'),
  sr_thunder: alt(1, 'What do you bring down after the looms?', 'Cloud wyverns', 'kill', 'harpy', 20, 'Drive off 20 harpies', 'Harpies: more of them, but smaller'),
  hc_foundations: alt(1, 'Which timber goes under the stone?', 'Gloomwood', 'chop', 'wraithbark', 18, 'Chop 18 wraithbark logs', 'Wraithbark: fewer beams, harder to fell'),
  sr_apiary: alt(0, 'Which planks for the hive covers?', 'Magic', 'carve', 'plank_yew', 30, 'Saw 30 yew planks for the hive covers', 'Yew: more of them, easier to saw'),
  sr_silk: alt(1, 'What keeps the flags from fraying?', 'Cloud silk', 'deliver', 'storm_glass', 4, 'Bring 4 storm glass to weight the hems', 'Storm glass: beads to weight the hems'),
  hc_rooms: alt(0, 'Which planks for the bed frames?', 'Elder', 'carve', 'plank_magic', 25, 'Saw 25 magic planks for bed frames', 'Magic: more of them, lighter work'),
  hc_ledgers: alt(1, 'What starts the repayments?', 'Diamonds', 'deliver', 'gem_ruby', 4, 'Bring 4 rubies to start the repayments', 'Rubies: more of them, easier found'),
  hc_threads: alt(2, 'Which catch for the long watch?', 'Void eels', 'catch', 'ghostfin', 22, 'Catch 22 ghostfin for the long watch', 'Ghostfin: fewer, and deeper')
};
const TW = D.QUEST_TWISTS;
/* a Story quest's choice of who (js/quest_story.js) joins the same table */
DQ.questTwistAdd = (id, t) => { if (D.QM[id] && t && t.kind === 'who') { TW[id] = t; D.QM[id].twist = 'who'; } };
DQ.questWho = who;
for (const id of Object.keys(TW)) if (!D.QM[id] || (TW[id].kind === 'alt' && !D.QM[id].obj[TW[id].i]) || (TW[id].b && TW[id].b.obj && TW[id].b.obj.key && TW[id].b.obj.ev === 'deliver' && !D.ITEMS[TW[id].b.obj.key])) delete TW[id]; /* a twist whose objective or item a left-out script took away goes too */
const rec = id => (S() && S().q && S().q[id]) || null;
DQ.questTwist = id => TW[id] || null;
DQ.questTwistPick = id => { const r = rec(id); return (TW[id] && r && r.tw && (r.tw.pick === 'a' || r.tw.pick === 'b')) ? r.tw.pick : null; };
/* the second way to meet an objective: the quest's own list, with that one objective swapped */
for (const [id, t] of Object.entries(TW)) { if (t.kind !== 'alt') continue; const q = D.QM[id], base = q.obj, swapped = base.map((o, i) => i === t.i ? Object.assign({}, o, t.b.obj) : o);
  t.a.obj = base[t.i];
  Object.defineProperty(q, 'obj', { configurable: true, enumerable: true, get: () => DQ.questTwistPick(id) === 'b' ? swapped : base }); }
/* which way is the hero better set up for? Their level over the thing's own, by the skill that does it */
const SKILL = { chop: ['wood', 'woodcutting'], mine: ['mine', 'mining'], catch: ['fish', 'fishing'] };
const setUp = o => { if (!o) return 0; const m = SKILL[o.ev]; if (m) { const n = D.NODE[m[0] + ':' + o.key]; return n && DQ.skillUnlocked(m[1]) ? DQ.lvl(m[1]) - n.lvl : -99; }
  if (o.ev === 'kill' && D.MON[o.key]) { const k = ((S().beast || {}).kills || {})[o.key] || 0; return (k ? 1 : 0) + (DQ.townUnlocked && D.MON[o.key].town && !DQ.townUnlocked(D.MON[o.key].town) ? -99 : 0); }
  return 0; };
DQ.questTwistBest = id => { const t = TW[id], r = rec(id); if (!t) return null; if (t.kind !== 'alt') return 'a';
  if (r && r.p && r.p[t.i] > 0) return 'a';   /* work already done the first way stays done */
  const a = setUp(t.a.obj), b = setUp(t.b.obj); return b > a && a < 0 ? 'b' : 'a'; };
/* is the twist on the table? 'alt' from acceptance, 'who' once the work is done */
/* a 'who' twist is never asked any more (owner, 18 Dec 2026: choices that change only the closing words are gone);
   the giver says the first ending, or the one an older save picked */
const due = (id, r) => { const t = TW[id]; if (!t || t.kind === 'who' || !r || r.tw && r.tw.pick) return false; return t.kind === 'alt' ? r.s === 'active' || r.s === 'ready' : r.s === 'ready'; };
DQ.questTwistPending = id => due(id, rec(id));
DQ.questTwistChoose = (id, pick, auto) => { const t = TW[id], r = rec(id); if (!t || !r || (pick !== 'a' && pick !== 'b') || !due(id, r) || DQ.forecasting) return false;
  if (t.kind === 'alt' && pick === 'b' && r.p && r.p[t.i] > 0 && auto) pick = 'a';
  r.tw = { at: (r.tw && r.tw.at) || GT(), pick };
  if (t.kind === 'alt' && pick === 'b' && r.p) r.p[t.i] = 0;
  (S().choices = S().choices || {})['twist_' + id] = pick;
  if (!(DQ.sim && DQ.sim.on)) DQ.log && DQ.log(`${D.QM[id].name}: ${auto ? 'picked for you, ' : ''}${t[pick].label.toLowerCase()}.`, 'quest');
  if (r.s === 'ready' && t.kind === 'alt' && pick === 'b') r.s = 'active';
  DQ.emit && DQ.emit('quests'); return true; };
/* what an unanswered twist settles on: the option the player highlighted, else the way the hero is set up for */
const hinted = id => { const h = !(DQ.sim && DQ.sim.on) && UI && UI.pickHint && UI.pickHint('qtw:' + id); return h === 'a' || h === 'b' ? h : DQ.questTwistBest(id); };
/* start the clock when a twist comes up, and settle one left alone for a minute of game time */
let busy = false;
DQ.questTwistSettle = () => { if (busy || !S() || !S().q || DQ.forecasting) return; busy = true;
  try { for (const id of Object.keys(TW)) { const r = rec(id); if (!due(id, r)) continue;
    if (!r.tw || typeof r.tw.at !== 'number') { r.tw = { at: GT(), pick: null };
      if (!(DQ.sim && DQ.sim.on) && !DQ.unattended && DQ.notify) DQ.notify({ kind: 'quest', key: 'qtw:' + id, icon: 'quest', col: '#d8a64a', title: `${D.QM[id].name}: a choice`, text: TW[id].ask, action: { label: 'View quest', fn: () => { UI.tab && (UI.tab.questSelected = id); DQ.go && DQ.go('quests'); } }, sound: false, ttl: 12000 });
      continue; }
    if (GT() - r.tw.at >= D.QUEST_TWIST_MS) DQ.questTwistChoose(id, hinted(id), true); } } finally { busy = false; } };
if (DQ.qev) { const q0 = DQ.qev; DQ.qev = (...a) => { DQ.questTwistSettle(); return q0(...a); }; }
if (DQ.startQuest) { const s0 = DQ.startQuest; DQ.startQuest = id => { const r = s0(id); DQ.questTwistSettle(); return r; }; }
DQ.on && DQ.on('quests', () => DQ.questTwistSettle());
/* the giver's closing words follow who got the goods; a main quest's bell clue follows them (D.QUEST_CLUES, js/adventures.js) */
{ const th0 = DQ.questThanks; DQ.questThanks = q => { const t = q && TW[q.id], p = q && (DQ.questTwistPick(q.id) || (t && t.kind === 'who' ? 'a' : null)); if (p && t && t[p].thanks) { const clue = DQ.questClue ? DQ.questClue(q) : ''; return clue ? `${t[p].thanks} ${clue}` : t[p].thanks; } return th0 ? th0(q) : (q.thanks || 'Thank you.'); }; }

/* ---------- the choice of two rewards ---------- */
/* the item that goes with the coins: something useful that is also made, found or sold elsewhere */
D.QUEST_PAY_ITEM = {
  boar_hunt: ['roast_boar', 6], king_of_the_wood: ['potion_might', 2], crab_cull: ['mackerel_pie', 4], captains_bane: ['treasure_chest', 1],
  trollbane: ['potion_heal', 3], frostmaw_hunt: ['gem_sapphire', 1], bone_collector: ['potion_fortune', 1], witchs_bane: ['gem_emerald', 1],
  drakehide_deal: ['arrow_adamant', 60], cloud_harvest: ['honey_roast', 5], storm_breaker: ['gem_diamond', 1], wyrm_slayer: ['gem_ruby', 1],
  ip_frostpelt: ['potion_haste', 2], gf_lanterns: ['lantern_tea', 3], ef_glass: ['treasure_chest', 1], sr_feathers: ['arrow_rune', 80],
  sr_golems: ['potion_might', 3], sr_thunder: ['storm_skewers', 5], hc_foundations: ['treasure_chest', 2], hc_threads: ['ghostfin_supper', 5]
};
D.QUEST_PAY_MAT = 3;   /* the town material, at three times an errand's handful */
const PAY = D.QUEST_PAY_ITEM;
for (const id of Object.keys(PAY)) if (!D.QM[id] || !D.ITEMS[PAY[id][0]]) delete PAY[id];
const gearLike = k => { const it = D.ITEMS[k]; return !!it && (it.type === 'gear' || it.type === 'tool'); };
const name = k => (D.ITEMS[k] || { name: k }).name;
const qr0 = DQ.questReward;
/* the two rewards, from what the quest paid before: its coins with the item, or its XP with the town's material.
   Gear the quest hands over (the boar hunt's weapon) comes with either. */
DQ.questChoice = q => { if (!q || !PAY[q.id]) return null; const base = qr0(q) || {}, keep = {}, extra = {};
  for (const [k, n] of Object.entries(base.items || {})) (gearLike(k) ? keep : extra)[k] = n;
  const [it, n] = PAY[q.id], m = D.QUEST_TOWN_MAT[q.town], a = { id: 'a', coins: base.coins || 0, items: Object.assign({}, keep, extra) }, b = { id: 'b', xp: Object.assign({}, base.xp), items: Object.assign({}, keep) };
  a.items[it] = (a.items[it] || 0) + n; if (m && D.ITEMS[m[0]]) b.items[m[0]] = (b.items[m[0]] || 0) + m[1] * D.QUEST_PAY_MAT;
  a.label = `Coins and ${n > 1 ? n + ' ' : ''}${name(it).toLowerCase()}`; b.label = `XP and ${m ? m[1] * D.QUEST_PAY_MAT + ' ' + name(m[0]).toLowerCase() : 'more XP'}`;
  return [a, b]; };
DQ.questPayPending = id => { const r = rec(id); return !!(PAY[id] && r && r.s === 'done' && r.owed && !r.pick); };
const owedNow = r => !!(r && r.owed && !r.pick);
/* what the quest pays: the reward chosen, the choice while it is still open, or (a quest finished before this change)
   what it paid then */
DQ.questReward = q => { const ch = DQ.questChoice(q); if (!ch) return qr0(q); const r = rec(q.id);
  if (r && r.s === 'done' && !owedNow(r)) { if (!r.pick) return qr0(q); }
  if (r && r.pick) return ch.find(c => c.id === r.pick) || ch[0];
  return { choice: ch }; };
{ const rt0 = DQ.rewardText; DQ.rewardText = (r, q) => r && r.choice ? [`Your choice: ${r.choice[0].label.toLowerCase()}, or ${r.choice[1].label.toLowerCase()}`] : rt0(r, q); }
const what = c => DQ.rewardText({ xp: c.xp, coins: c.coins, items: c.items }).join(', ');
const rowId = id => 'qp_' + id;
const inbox = () => (S().inbox = S().inbox || []);
const row = q => { const ch = DQ.questChoice(q); return { id: rowId(q.id), type: 'questpay', q: q.id, at: Date.now(), title: `${q.name}: choose your reward`, ic: 'quest', col: '#f3d58a',
  text: `${q.giver} offers one of two rewards. Pick one whenever you like.`, opts: ch.map(c => [c.id, c.label, what(c)]) }; };
const owe = q => { const r = rec(q.id); if (!r || r.pick) return; r.owed = true; if (!inbox().some(e => e && e.id === rowId(q.id))) { inbox().push(row(q)); DQ.emit && DQ.emit('inbox'); } };
/* handing in: the quest is done at once; the reward is owed until chosen */
{ const c0 = DQ.claimQuest; DQ.claimQuest = (id, ...rest) => { const q = D.QM[id], t = TW[id], r = rec(id);
    if (t && r && r.s === 'ready' && due(id, r)) DQ.questTwistChoose(id, hinted(id), true);   /* handed in before answering: the better way */
    if (t && t.kind === 'alt' && rec(id) && rec(id).s !== 'ready') return;
    const mine = !!(q && PAY[id] && r && r.s === 'ready' && !r.pick);
    if (mine) r.owed = true;   /* owed from the moment of the hand-in, so the hand-in itself pays nothing */
    const out = c0(id, ...rest), now = rec(id);
    if (mine && now && now.s === 'done') owe(q); else if (mine && now) delete now.owed;
    return out; }; }
(DQ.inboxKinds = DQ.inboxKinds || {}).questpay = { resolve: (e, opt) => { const q = D.QM[e.q], r = q && rec(q.id), ch = q && DQ.questChoice(q), c = ch && ch.find(x => x.id === opt);
  if (!q || !r || !c || r.pick) return 'Already settled.';
  r.pick = opt; delete r.owed;
  const src = DQ.xpSource; DQ.xpSource = 'From the quest “' + q.name + '”';
  try { for (const [k, v] of Object.entries(c.xp || {})) DQ.addXp(k, v, { raw: true }); } finally { DQ.xpSource = src; }
  if (c.coins) DQ.addCoins(c.coins); for (const [k, v] of Object.entries(c.items || {})) DQ.grant(k, v);
  DQ.achDirty = true; DQ.emit && DQ.emit('quests');
  return `${q.giver} hands it over: ${what(c)}.`; } };
/* take a reward from anywhere (the quest's card, a test); through the inbox's own atomic resolver */
DQ.questPay = (id, opt) => { if (!DQ.questPayPending(id)) return false; const q = D.QM[id]; if (!inbox().some(e => e && e.id === rowId(id))) inbox().push(row(q)); return !!DQ.resolveEvent(rowId(id), opt); };
/* saves: a twist record is a time and a pick; a waiting row belongs to a finished quest that is still owed, and an
   owed quest always has its row */
(DQ.saveChecks = DQ.saveChecks || []).push(st => { if (!st || !st.q || typeof st.q !== 'object') return;
  for (const [id, r] of Object.entries(st.q)) { if (!r || typeof r !== 'object') continue;
    if (r.tw !== undefined) { const t = r.tw; if (!TW[id] || !t || typeof t !== 'object') delete r.tw; else r.tw = { at: typeof t.at === 'number' && isFinite(t.at) ? t.at : 0, pick: t.pick === 'a' || t.pick === 'b' ? t.pick : null }; }
    if (r.pick !== undefined && !(PAY[id] && (r.pick === 'a' || r.pick === 'b'))) delete r.pick;
    if (r.owed !== undefined && !(PAY[id] && r.s === 'done' && !r.pick)) delete r.owed; else if (r.owed !== undefined) r.owed = true; }
  if (Array.isArray(st.inbox)) st.inbox = st.inbox.filter(e => !e || e.type !== 'questpay' || (PAY[e.q] && st.q[e.q] && st.q[e.q].owed && e.id === rowId(e.q) && Array.isArray(e.opts)));
  for (const id of Object.keys(PAY)) { const r = st.q[id]; if (r && r.owed && D.QM[id]) { st.inbox = Array.isArray(st.inbox) ? st.inbox : []; if (!st.inbox.some(e => e && e.id === rowId(id))) { const keep = DQ.S; try { DQ.S = st; st.inbox.push(row(D.QM[id])); } finally { DQ.S = keep; } } } } });

/* ---------- declared reward types (js/quest_tiers.js checks them) ---------- */
for (const id of Object.keys(PAY)) D.QM[id].rtype = 'choice';
for (const id of Object.keys(TW)) D.QM[id].twist = TW[id].kind;

/* ---------- the quest's card ---------- */
UI.DO = UI.DO || {};
UI.DO.qtwist = (id, pick) => { if (DQ.questTwistChoose(id, pick)) { DQ.sfx && DQ.sfx('quill'); UI.render && UI.render(false); } };
/* what an option does, read from the twist itself (owner, 11 Dec 2026: the consequence readable before committing) */
const objText = o => o ? (o.label || `${o.n} ${o.key}`) : '';
const twistSays = (id, p) => { const t = TW[id], q = D.QM[id], r = rec(id); if (!t) return '';
  if (t.kind === 'who') return `Only changes what ${q.giver} says at the end`;
  if (p === 'a') return objText(t.a.obj);
  return `Instead: ${objText(t.b.obj)}${r && r.p && r.p[t.i] > 0 ? ' (starts this step again)' : ''}`; };
DQ.questTwistSays = twistSays;
const twistHtml = id => { const t = TW[id], r = rec(id); if (!t || !r || t.kind === 'who') return '';
  if (due(id, r)) { const best = DQ.questTwistBest(id);
    return `<div class="quest-twist ask" role="group" aria-label="${esc(t.ask)}"><span class="k">Your call</span><b>${esc(t.ask)}</b>${UI.pickConfirm({ key: 'qtw:' + id, act: 'qtwist', a: id, def: best, confirm: 'Choose', label: t.ask, opts: ['a', 'b'].map(p => ({ id: p, label: t[p].label, sub: twistSays(id, p) })), note: 'After a minute the highlighted one is chosen.' })}</div>`; }
  const p = DQ.questTwistPick(id); return p ? `<div class="quest-twist"><span class="k">Your call</span><span>${esc(t[p].label)}</span></div>` : ''; };
UI.questTwistHtml = twistHtml;
/* the quest card: gear the quest hands over whichever reward is chosen is shown as itself, then the two rewards */
{ const rw0 = UI.rewards; UI.rewards = r => { if (!r || !r.choice) return rw0(r);
    const keep = {}; for (const [k, n] of Object.entries(r.choice[1].items || {})) if (gearLike(k) && (r.choice[0].items || {})[k]) keep[k] = n;
    return (Object.keys(keep).length ? rw0({ items: keep }) : '') + r.choice.map(c => `<span class="rw">${esc(c.label)}</span>`).join('<span class="rw-or">or</span>'); }; }
if (UI.V && UI.V.quests) { const v0 = UI.V.quests; UI.V.quests = () => { DQ.questTwistSettle(); const h = v0(); if (typeof h !== 'string' || UI.questRevealId) return h;
  const id = UI.tab && UI.tab.questSelected, box = id && TW[id] ? twistHtml(id) : ''; if (!box) return h;
  const card = h.indexOf('id="q-' + id + '"'); if (card < 0) return h; const at = h.indexOf('<div class="journal-giver">', card); if (at < 0) return h;
  return h.slice(0, at) + box + h.slice(at); }; }
})();
