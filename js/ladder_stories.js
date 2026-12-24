/* Idlewick: the three ladder stories (owner, 4 Dec 2026: "Any style + 3 guild stories"). No ordinary quest asks for one
   way of fighting: a kill counts whatever the hero holds. The only quests about a single style are optional and belong
   to that style's own page: the level-99 mastery guilds, and these three, one for each ladder (Duelling circuit,
   Shooting match, Examination), each from the person who runs it. They have no tier, so Questmaster does not count
   them, and nothing waits on them. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S;
if (!D.TRIALS) return;
const O = (ev, key, n, label) => ({ ev, key, n, label, guildPage: D.SK[key].page });
const L = (sk, id, giver, town, name, blurb, thanks, xp) => { if (D.QM[id]) return;
  const t = D.TRIALS[sk], q = { id, town, name, giver, adv: 1, req: null, blurb, thanks, spoken: true, ladder: sk, rtype: 'plain',
    obj: [O('warmup', sk, D.TRIAL.prep, `Warm up ${D.TRIAL.prep} times for the ${t.name.toLowerCase()}`), O('trialwin', sk, 1, `Win a round of the ${t.name.toLowerCase()}`)],
    reward: { xp: { [sk]: xp }, coins: 400 } };
  D.QUESTS.push(q); D.QM[id] = q; };
L('melee', 'ladder_melee', 'Fencing-master Corwen', 'willowbrook', 'One Touch Short',
  'I run a duelling circuit in the yard behind the granary, and my yard hand has beaten everybody since Whitsun. It has gone to his head. Would you care to try him? Warm up twenty times first, and then win a round, at whatever rank you like.',
  'Five touches to three. Well done. He has gone back to sweeping the yard, and I think he is rather pleased. Your left foot was late on the second touch.', 1800);
L('ranged', 'ladder_ranged', 'Fletcher Sibbie', 'mossbarrow', 'In the Book, in Ink',
  'I’ve got a line in the match book here with a score on it and no name, because I got distracted, and it’s been annoying me since March. I’d like to put you in it! So warm up twenty times, and then win a round of the shooting match. Any round. I’ve got a penny on you already.',
  'There you are, in ink! I’ve smudged it a bit, so it looks like you’re called something else, but we’ll know it’s you.', 1800);
L('magic', 'ladder_magic', 'Examiner Pell', 'saltmere', 'Show Your Working',
  'Nobody has sat the magic examination for a month, which is a pity, because it is a good one. Would you like to? Practise twenty times first, and then win a round. My advice is to read every question twice. And please be careful with the desk. The last candidate set fire to it.',
  'You have passed, with eight out of ten. I took one mark off for the scorched paper, and one for writing “alot”.', 1800);
/* one story for each ladder, told a rank at a time by its keeper: a line on each first win, kept on the rank's page */
D.TRIAL_KEEPER = { melee: 'Fencing-master Corwen', ranged: 'Fletcher Sibbie', magic: 'Examiner Pell' };
D.TRIAL_STORY = {
  melee: ['I fought on this circuit when I was your age. I shall tell you how far I got when you get past the yard.',
    'The gate sergeant beat me three times. The fourth time I watched his feet instead of his sword, and it was five touches to four.',
    'The harbour champion had me at four all. A gull landed on the rope and he looked at it, and I did not.',
    'I got to the old master, and I lost by one touch. Here, on the wrist. I was thirty-one, and I had told everybody I would win.',
    'So that is how it goes from the other side. Five to four. I should like to buy you a drink, and then I should like to talk about your left foot.'],
  ranged: ['That’s one line in the book! Get another and I’ll tell you why I don’t shoot. It’s only a bit sad.',
    'I shot the ring once, when I was eight. Straight through. Everyone cheered, and I had to do it again at every party for about three years.',
    'A hundred paces is where Mum stopped. She could do it, she just said her eyes were for sewing. I’ve still got her bow, but the string’s gone.',
    'I can do the crosswind one. I’ve done it at night when nobody’s about. That’s between you and me, there’s people who’d want their bets back.',
    'You did the leaf. You actually did it. I’ve put my name down for the next match, in pencil, under yours, so don’t say anything to anybody.'],
  magic: ['A pass. Seven and a half. I will tell you something about this examination when you have passed some more of it.',
    'I set the wards paper. It rains indoors because the roof leaked the year I sat it, and I saw no reason why you should have it easier. Eight.',
    'There are nineteen ways to tie that knot. I keep a drawing of each. Yours is the twentieth, and it looks like a rabbit. Eight and a half.',
    'I failed the old tongue twice. I had the third vowel wrong, and I practised it wrong for a year. You had it right. Nine.',
    'The archmages asked you what I would have asked. Ten. I have had to look up how to write it.']
};
Q.trialStory = (sk, rank) => { const st = D.TRIAL_STORY[sk]; return st && Q.trialRank && Q.trialRank(sk) >= rank ? st[rank - 1] : ''; };
Q.trialStoryHtml = (sk, rank) => { const line = Q.trialStory(sk, rank); if (!line) return ''; const who = D.TRIAL_KEEPER[sk];
  return `<div class="tr-story"><span class="tr-story-face">${Q.folkPortrait ? Q.folkPortrait(who, 48) : ''}</span><blockquote><p>“${Q.esc(line)}”</p><small>${Q.esc(who)}</small></blockquote></div>`; };
const ready = q => Q.skillUnlocked(q.ladder) && Q.lvl(q.ladder) >= D.TRIAL.levels[0];
{ const u0 = Q.questUnlocked; Q.questUnlocked = q => (q && q.ladder ? ready(q) : true) && u0(q); }
{ const b0 = Q.questBlockers; if (b0) Q.questBlockers = q => { const out = b0(q); if (q && q.ladder && !ready(q)) out.unshift(Q.skillUnlocked(q.ladder) ? `${D.SK[q.ladder].name} level ${D.TRIAL.levels[0]} (you: ${Q.lvl(q.ladder)})` : `Learn ${D.SK[q.ladder].name}`); return out; }; }
/* Continue opens the ladder's own tab; it starts nothing */
const openLadder = sk => { if (sk === 'magic') { UI.tab = UI.tab || {}; UI.tab.magic = 'Examination'; Q.go(D.SK.magic.page); } else { Q.go(D.SK[sk].page); UI.DO.styletab && UI.DO.styletab(sk, 'trial'); } };
Q.openLadder = openLadder;
{ const c0 = UI.DO && UI.DO.questcontinue; if (c0) UI.DO.questcontinue = qid => { const q = D.QM[qid]; if (!q || !q.ladder) return c0(qid); UI.returnTo = { page: 'quests', label: q.name }; openLadder(q.ladder); }; }
/* the rule itself, for the test and for anyone adding a quest: which quests insist on one way of fighting */
Q.styleBoundQuests = () => D.QUESTS.filter(q => (q.obj || []).some(o => o.ev === 'guildfight' && !/^defence:/.test(o.key)) || q.ladder).map(q => q.id);
})();
