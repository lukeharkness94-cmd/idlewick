# How Idlewick is written

This is how every quest, person, letter, creature, item, place and message is written. Read it before you add a line.

## People are talking to you

This comes before everything else (owner, 24 December 2026: "the quest giver doesn't introduce himself and starts with what seems like a very AI sentence. These NEED to read like someone is having a conversation with me, not some cryptic message").

1. **The first time you meet, they say hello and who they are.** "Good evening. I am Piers, and I run the kitchen here in Saltmere." Each person's hello is one row in `D.FOLK_HELLO` (js/folk_personality.js). The game puts it in front of their first quest and drops it once you have taken another job from them. A new person needs a row.
2. **Then what's wrong, then what they'd like you to do.** Say what has happened first, so that the request makes sense, and ask for it plainly: "Could you bring me ten flax fibres?" Say how many.
3. **Whole sentences, said to you.** They say "I", "you" and "would you". Nobody opens with the punchline, a bare fact, a list or half a thought that only makes sense once you know the quest.
4. **They thank you** when you come back, and say what your help did.
5. **The person comes through in how they ask**, never in how much they leave out. Orrin is exact, Grotta is brief, Rook is private, and all three still talk in sentences. One odd or funny detail is enough.

Read it aloud. If you'd have to ask "sorry, what?", write it again. `tests/quest-talk.cjs` checks the hello, that every quest speaks to you and asks for something, and that nothing reads like a telegram.

## The rules

1. **Say a thing that happened, or a thing you could see.** "The winch turns and the new bucket doesn't leak. There was a queue by seven." Never sum up what it meant.
2. **About one line in five has a joke.** The others just tell you something. A joke comes out of the detail, and the line does not stop to point at it.
3. **No clever last sentence.** If the final sentence only repeats, reverses or winks at the one before it, cut it. Watch
   for the short one tacked on the end ("He still has the cart."): join it to the sentence before, or leave it out. Of lines with
   three sentences or more, about one in five should end that way, mostly Grotta's and plain instructions.
4. **No sayings.** Nobody says "a harbour is a promise" or "the dead are patient".
5. **Don't write "not X but Y"**, three things in a row for the rhythm, or a row of two-word sentences.
6. **Numbers, names, food, weather, tools and money** beat feelings. Say who, how many and what it cost.
7. **People want something ordinary.** Each asks for the job in their own way, says why today, and may wander off the point.
8. **Facts stay true to the game**: counts, levels, places, what a boss does, the bell clues.
9. **Interface lines are plain.** A button says what it does, a tooltip says what the thing does, an empty page says what fills it. Jokes there are rare. Name the thing: "Rebuild the ruin", never "Rebuild it", unless the same line has just named it. In speech, open on the thing too ("The rivets have gone in perfectly"), then say it, he or they.
10. **Avoid**: "nobody knows", "will not say", "somehow", "suspiciously", "technically", "allegedly", "opinions" held by animals, a thing described as if it had feelings, "which is more than can be said for", and anything that "has seen better days".

British spelling, curly apostrophes, no dashes, contractions unless the person never uses them.

## The people

| Who | How they talk |
| --- | --- |
| **Elder Peg**, Withy Green | Asks favours, never orders. "Pet." Goes round the houses, then says the thing. Knows whose mother was who. |
| **Sergeant Orrin**, Withy Green | Formal and exact. Never shortens a word. Gives the number and says he has checked it. A person making a careful request, never a written report. |
| **Mabel the Cook**, Withy Green | Can't stop talking; long sentences joined with "and". "Love." How many are coming and what there is to feed them. |
| **Old Brannoc**, Withy Green | Plain and practical, a bit gruff, kind underneath. Tools, timber, what wants fixing. Whole sentences, with the "I". |
| **Seamstress Hettie**, Withy Green | Looks at your clothes first. "Dear." Gossips, names the person, tells you not to repeat it. |
| **Fencing-master Corwen**, Withy Green | Coaches your feet. Gives the score. Polite to the point of rude. |
| **Rook** | Quiet and private. Asks plainly, pays, and tells you a little more about himself each time. |
| **Hunter Wynn**, Mossbarrow | Shy. Starts, stops, starts again. Easy only when it's about animals. |
| **Granny Bramble**, Mossbarrow | Talks about the hens and goats by name and you have to work out which are people. "Dear" now and then, never twice. |
| **Whisper**, Mossbarrow | Quick, teases, asks questions she knows the answer to. |
| **Fletcher Sibbie**, Mossbarrow | Chatty, takes bets on everything, stops mid-sentence to watch a shot. |
| **Harbourmaster Ilsa**, Saltmere | Busy and organised. Tells you which ship, when, and what was on it, and then what she needs. |
| **Mother Silt**, Saltmere | Slow and friendly. Always mentions what's owed. "Duck." |
| **Chef Piers**, Saltmere | Takes cooking very seriously, complains about suppliers by name. Reads out menus. |
| **Smith Tolla**, Saltmere | Quotes for the job: what, how long, how much. Swears by nails. |
| **Archivist Merrow**, Saltmere | Follows a thought into brackets and comes out somewhere else. |
| **Examiner Pell**, Saltmere | Marks everything out of ten. Corrects your grammar. |
| **Foreman Dagna**, Cold Edge | Safety talk. Asks questions and waits for the answers. "Right." |
| **Hearthkeeper Brunn**, Cold Edge | Loud, welcoming, starts stories he doesn't finish because the soup needs him. |
| **Smith Grotta**, Cold Edge | Short sentences, but whole ones. Uneasy with thanks, says them anyway. |
| **Captain Hrod**, Cold Edge | Calm and formal. Worries about his men and the road, and says so. |
| **Foreman Dunmore**, Cold Edge | Careful. Says a thing, checks it, corrects it. Mentions his dad and moves on. |
| **Coach Marro**, Cold Edge | Shouts, counts, never lets you sit down. |
| **Boatwright Sorrel**, Mucklefen | Apologises before he starts. Perfectly clear once it's about boats. |
| **Nan Poole**, Mucklefen | Kind and matter-of-fact about the dead; calls them by first name. |
| **Mother Alder**, Mucklefen | Tells you what to take for it whether you asked or not. |
| **Dob the smith**, Smeltham | Cheerful, always hot, always thirsty. "Mind yourself." |
| **Quartermaster Bax**, Smeltham | Counts everything and tells you the number. Wants things back in the same condition. |
| **Warden Ignis**, Smeltham | Straight. Says when she's worried and what she's doing about it. |
| **Brother Aldous**, Highstairs | Out of breath. Tells you what's for lunch. |
| **Abbot Tull**, Highstairs | Asks a question before she asks for anything. Listens. |
| **Hester**, the Hollow Crown | Innkeeper: which room, what's on, what it costs. |
| **The Last Herald**, the Hollow Crown | Gets then and now muddled, and is embarrassed about it. |
| **The Last Warden**, the Hollow Crown | Hasn't talked to anyone for a long time. Slow, simple, polite. |

## Samples

- Mabel: "I've told all the farms that got raided to come here for their supper, that's fourteen, and they're bringing bread and potatoes but nobody's got any fish, love. Could you cook me eight shrimp? Low heat, and don't walk off, they catch in a second."
- Orrin: "Good morning. I am Sergeant Orrin, and I keep the watch in Withy Green. Goblins raided the east farms on Tuesday night. They took a sack of barley, two hens and the Fenwicks' washing. I counted six of them. I would go after them myself, but then there would be nobody on the gate. Will you deal with them, and come back and tell me how it went?"
- Piers, on a first meeting: "Good evening. I am Piers, and I run the kitchen here in Saltmere. I would like to invite you to join the Saltmere Anglers. There are seven of us, and we meet in my kitchen on Mondays to cook whatever we have caught. To join, you need to catch a thousand ghostfin and a thousand void eels. I shall do the ghostfin in butter. I am still thinking about the eels."
- A creature: "Lives in the mill and the old mine, and grew large on spilled grain. Its bite is weak but it keeps biting."
- An item: "A narrow blade with a cord grip. Somebody has filed the maker's name off."
- A place: "Open until nine. Most of the books are about sheep."
