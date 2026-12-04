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
  'I have a chalk ring, a yard hand who thinks he is a duellist, and nobody to prove him wrong. Warm up properly, twenty times, I shall be counting. Then step in and win me one round. Any rank. I only want to see your feet.',
  'There. He is sweeping the yard again and thinking about it, which is all I wanted. Your feet were nearly where I would have put them.', 1800);
L('ranged', 'ladder_ranged', 'Fletcher Sibbie', 'mossbarrow', 'In the Book, in Ink',
  'I keep the scores for the match, and there’s a line in the book with nobody’s name on it. It’s been bothering me. Get your arm warm, twenty shots or a few good fights, then come and win a round so I can write somebody down.',
  'Seven in the gold or better, and none in the pie stall. That’s your name in the book. I blotted it a bit. Leave it, it looks like a flourish.', 1800);
L('magic', 'ladder_magic', 'Examiner Pell', 'saltmere', 'Show Your Working',
  'The examiners have had no candidate in a month and have begun marking each other, which helps nobody. Practise first: twenty workings, however you like. Then sit a paper and pass it. Do try not to set fire to anything I have signed for.',
  'A pass, and only the one scorch mark, on your own paper. The examiners have gone back to ignoring each other. Thank you. It was getting tense.', 1800);
/* one story for each ladder, told a rank at a time by its keeper: a line on each first win, kept on the rank's page */
D.TRIAL_KEEPER = { melee: 'Fencing-master Corwen', ranged: 'Fletcher Sibbie', magic: 'Examiner Pell' };
D.TRIAL_STORY = {
  melee: ['I fought on this circuit once. I will tell you how far I got when you have got further than the yard.',
    'The gate sergeant beat me my first three tries. On the fourth I stopped trying to be clever. Write that down.',
    'The harbour champion and I were level on touches at the last exchange. I remember the gulls. I do not remember my feet, which was the trouble.',
    'I reached the old master’s rank. One touch short. Thirty years I have known exactly which touch.',
    'So that is what it looks like from the other side. Thank you. I shall stop describing it with my hands now. Mostly.'],
  ranged: ['First one in the book. I’ll tell you why I don’t shoot when you’ve earned a second line.',
    'I shot the ring once, when I was small. Clean through. Everyone clapped and I hated it.',
    'A hundred paces is where my mother stopped. She said past that it isn’t shooting, it’s praying.',
    'I could do the crosswind. I’ve done it at night with nobody about. Don’t you dare tell the pie stall.',
    'The leaf. Well. I’ve put my own name under yours, in pencil. Next match I might ink it.'],
  magic: ['A pass. I shall tell you something about this examination when you have passed more of it.',
    'I wrote the wards paper myself. It rains indoors because the roof leaked the year I sat it, and it seemed unfair to mend it.',
    'Nobody ties that knot the same way twice. I keep a drawing of each. Yours looks like a rabbit; that is not a criticism.',
    'I failed the old tongue. Twice. One of the vowels still does not speak to me.',
    'The archmages asked what I would have asked. I have retired the red pencil. There is a blue one; it is for you.']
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
