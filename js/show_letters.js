/* Letters that notice (owner, 26 Dec 2026, programme step 11): what you put on show at home or on a town house's wall
   (js/on_show.js), somebody writes about, once a thing. About one letter in three (js/hearth_letters.js asks here); a
   lodger writes about what hangs over their own table (js/house_use.js). Written per docs/voices.md: each line is said by
   one person, in their voice, and is true whatever it is about. {it} is the thing inside a sentence ("the golden shrimp"),
   {at} where it is ("on your shelf at home"). A line for that very thing is used before one for its kind, and those before
   one for anything. A letter keeps thing and line, so neither comes twice. No bonus, nothing to do about it.
   tests/show-letters.cjs reads every line with every thing it could be about. */
(() => {
const Q = window.DQ, D = Q.data, S = () => Q.S;
/* who, what it is about (a kind, 'any', or a key), what they say */
const L = D.SHOW_LETTERS = [
  /* one particular thing */
  ['merrow', 'curio:star', 'I put my hand near the fallen star {at}, and it’s still warm. I’ve read everything we have about stars (it’s one page, and half of it is about a horse) and it doesn’t say how long they take to cool. Could you keep a note for me? Mondays would do.'],
  ['ilsa', 'curio:traveller', 'I’ve seen the stranger’s map {at}. They’ve put my harbour on the wrong side of the hill. Two ships this month have asked me the way to the other Saltmere, so now I know who they’ve been talking to.'],
  ['orrin', 'curio:bandits', 'I have read both sides of the toll board {at}. A cart is two pence on the front and five on the back. I have told the Fenwicks, who paid five.'],
  ['grotta', 'curio:raid', 'I saw the gate bar {at}. Whoever made it knew the job. It bent and it held. I could straighten it for you, but I would sooner you left it.'],
  ['vess', 'curio:merchant', 'I’ve seen the mule’s bell {at}. The merchant has been through our gate since then, and I had to count the mule twice because I didn’t hear it come in. If you see them, please say the new bell is too quiet.'],
  ['hettie', 'curio:festival', 'That festival ribbon {at} has a stain on it, dear. It’s Mabel’s elderflower, I’d know it anywhere. A bit of salt will lift it, and don’t tell her I said so.'],
  ['piers', 'curio:recipes', 'I have seen the cook’s secret {at}. I did not read it. I looked at the ceiling. There are four people coming to dinner on Monday, and I should very much like to read it.'],
  ['rook', 'exhibit:whistle', 'I saw the captain’s whistle {at}. I got it as far as my mouth once and couldn’t do it. He blew that on our hill, and my dad went up the belfry stairs. Please leave it where it is. I’m glad it’s with somebody who won’t blow it.'],
  ['herald', 'fitting:bloom', 'I saw the flower {at}. There used to be a whole bank of them under the King’s window, and I was asked to water it on Thursdays. I am sorry, that was some time ago. Does yours like Thursdays?'],
  ['wren', 'fitting:questmaster', 'That cup {at} was my idea, pet. The smith wanted to do you a plate, and I said you’d only eat off it. I’ve told Mabel it wants dusting on Fridays, and she’s told me whose job that is.'],
  /* the bosses, on a wall */
  ['orrin', 'trophy:grubnash', 'I have looked at Grubnash {at}. I stood to attention, out of habit, and then I told him about the Fenwicks’ washing. He took four sheets, and we have had three of them back.'],
  ['bramble', 'trophy:oldtusk', 'That’s Old Tusk {at}, isn’t it? He had my whole row of leeks two years running, and Peter still won’t go past the gate. I’ve told Peter he can come out now, dear, and he’s having a think about it.'],
  ['tolla', 'trophy:barnacle', 'I saw Barnacle {at}. He owes me for eleven hull plates, two days’ work and a box of nails, so that’s four hundred and ten coins. I don’t suppose he left anything in the hat?'],
  ['brunn', 'trophy:frostmaw', 'You’ve got Frostmaw {at}! I laughed so hard that I dropped a ladle. Did I ever tell you about the winter he got into the brewhouse? There were nine of us and only the one door, and, oh, that’s the soup. I’ll tell you when you’re next in.'],
  ['alder', 'trophy:morwenna', 'I’ve seen Morwenna {at}. Don’t eat your tea under her, it’s bad for the stomach. If you’ve been sleeping in that room, take mint and honey, and turn her to face the window.'],
  ['kael', 'trophy:pyrrhax', 'I saw Pyrrhax {at}. Mind yourself when you take that down, it must weigh a ton. I’ve been frightened of that face since I was six, so I gave it a wave. Then I had three mugs of water and went back and waved again.'],
  ['seren', 'trophy:zephyrion', 'May I ask you something? When you sit under Zephyrion {at}, is it quiet? He kept us all awake for years. On Thursday I slept right through until the bell, and I had forgotten what that was like.'],
  ['warden', 'trophy:hollowking', 'I saw the King {at}. I used to stand at his door. He looks smaller now. Thank you for hanging him near a window. He did not like the dark.'],
  /* a kind of thing, from somebody who knows about it */
  ['ilsa', 'fish', 'I came up with the accounts on Tuesday and saw {it} {at}. Every boat in the harbour has asked me what you caught it on, and I’ve told them worms. Please don’t say otherwise until the Grey Gannet has sailed.'],
  ['piers', 'fish', 'I have seen {it} {at}, and I stood in front of it for some time. I know that it is gold and that one cannot cook it. I have written down a sauce anyway, with butter and a little dill.'],
  ['sorrel', 'heart', 'Sorry to bother you with this. I saw {it} {at}, and I counted the rings while my tea was cooling. I got to two hundred and eleven. I could be out by one or two, because there’s a knot in the way.'],
  ['wynn', 'heart', 'I saw {it} {at}. I thought it was a loaf. I did pick it up, sorry. There’s a beetle hole in the back, so something lived in it once.'],
  ['brannoc', 'geode', 'I had a look at {it} {at}. I’ve been breaking rocks for forty years and I’ve never had one open like that. I’d have sold it, but I think you’re right to keep it.'],
  ['dagna', 'geode', 'Right. I saw {it} {at}. Is it held up with pegs, or only nails? Because I’d want pegs with a rock that weight, and I’d want nobody sitting under it. Go and look, and then write and tell me.'],
  ['whisper', 'cameo', 'Is that {it} {at}? I know who dropped it. Shall I tell you what they’re offering for it? It’s fourpence and a pie, so I’d leave it where it is.'],
  ['hettie', 'cameo', 'I saw {it} {at}, dear, and I know whose collar it belongs on. She told the whole church that it was at the jeweller’s. I won’t say a word to her, and don’t you either.'],
  ['wynn', 'animal', 'I saw {it} {at}. It’s very, um. They’ve got the head right. People always get the head wrong. I sat and looked at it until my tea went cold.'],
  ['bramble', 'animal', 'I saw {it} {at} and I told Duchess about it, dear. She’d like to know why nobody has done one of her. I said she would have to sit still for it, so I don’t think we’ll hear any more.'],
  ['bramble', 'crop', 'Peter has found out about {it} {at}, so I’m keeping the gate shut. I grew one nearly as big the year the roof came off, dear, but it was only an ordinary one and we ate it.'],
  ['mabel', 'crop', 'I saw {it} {at} and I stood there working out how many it would feed, and I’d got to thirty with gravy before I remembered it’s gold, love, and now I can’t look at it without wanting my dinner.'],
  ['ilsa', 'sail', 'I saw {it} {at} when I brought the tide tables round. The captain of the Plover says he nearly had one of those in the spring. He says that about everything, so I’ve charged him the usual mooring.'],
  ['silt', 'sail', 'I’ve had a good look at {it} {at}, duck. I know two people who’d pay for that, and one of them still owes me for a boat. You hang on to it until he’s settled up with me.'],
  ['aldous', 'fossil', 'I stopped at your place to get my breath back, and I saw {it} {at}. We’ve got one like it holding the refectory door open. I’ve asked the Abbot if we ought to be more careful with it, and she’s thinking. It was barley soup today.'],
  ['merrow', 'fossil', 'I have been to see {it} {at}. I’ve drawn it (twice, because the first one was mostly my thumb) and put it in the catalogue under snails, since that drawer had room. It may not be a snail.'],
  ['rook', 'exhibit', 'I’ve been to look at {it} {at}. I had it down in my notes under the wrong town, so I’ve crossed that out and written it in again. I stayed about ten minutes. I hope you don’t mind.'],
  ['wren', 'exhibit', 'I saw {it} {at}, pet. It made me think of Rook’s mother. She used to dry the bell ropes by my fire, two at a time, and she always put a sheet down first.'],
  ['sibbie', 'champ', 'I had twopence on you losing that one, and then I saw {it} {at}, so I’ve had to pay Tam. I’ve told everybody that I know you, and, hang on, that was a lovely shot. Anyway, well done.'],
  ['corwen', 'champ', 'I have seen {it} {at}, so I understand that you won. I asked somebody who was there about your back foot, and they say it moved. Congratulations, and please practise that.'],
  ['pell', 'wing', 'I’ve seen {it} {at}. A full wing is ten out of ten, and I don’t give tens. Then I went and read the labels, and there’s an apostrophe missing from one of them, so you’ve got nine.'],
  /* anything at all */
  ['mabel', 'any', 'I popped in to see to your fire and there was {it} {at}, so I dusted round it, and then the baker’s boy wanted to see it as well, and he’d told half the street before I’d got my coat on, so you might get people knocking, love.'],
  ['wren', 'any', 'I came round to see if you’d eaten, pet, and you were out, and I saw {it} {at}. I sat down to look at it and I must have dropped off, because it was dark when I got up. I’ve borrowed your lantern.'],
  ['brannoc', 'any', 'I saw {it} {at}. It wants something deeper to stand on, and I’ve got a bit of ash that would do. I’ll bring it round on Thursday if I remember. If I don’t, it’s behind my door.'],
  ['hrod', 'any', 'I have seen {it} {at}. Two of my men asked if they could see it as well, so I let them go together, in daylight, and they were back before the snow. They have talked about it at every breakfast since.'],
  ['marro', 'any', 'I RAN all the way round to see {it} {at}! Then I ran home, and I’d forgotten which way it was facing, so I ran back. That’s nine miles. You could have done them with me!'],
  ['dunmore', 'any', 'I saw {it} {at}. It’s level. No, it’s a touch low on the left, I checked with a string. My dad used a folded bit of card for that, so I’ve left you a bit of card.'],
  ['lysa', 'any', 'I saw {it} {at}. Wilf would have liked that. He collected spoons, and we buried him with the good ones. I stopped for a minute and told him about it.'],
  ['vess', 'any', 'I saw {it} {at}, so I’ve put it on your list. That’s one. I’ll count it again in the spring, and I’d like there to be one then as well, in the same condition.'],
  ['ignis', 'any', 'I saw {it} {at}, and I also saw that your back window doesn’t lock. That worried me, so I’ve asked the patrol to walk past twice a night. Please get the window seen to.'],
  ['hester', 'any', 'There’s a gentleman in room two who walked here from Highstairs, because somebody told him about {it} {at}. I’ve given him the lamb and a map to yours. It’s fourpence with breakfast, and he’ll be with you on Friday.'],
  ['sibbie', 'any', 'Tam says {it} {at} is a copy, and I’ve got threepence on it being real. Could you tell him? I’d ask him to come and look, but he’s about to shoot, and, oh, that’s gone in the pond.'],
  ['whisper', 'any', 'I let myself in to look at {it} {at}. Did you know your door sticks? It doesn’t now. I haven’t taken anything, and you can count if you like. I did.'],
  ['orrin', 'any', 'I have seen {it} {at}, and I have entered it in the watch book with a drawing. If it is ever stolen, we shall know what to look for. My nephew did the drawing, and he has given it a hat.'],
  ['hettie', 'any', 'I saw {it} {at} with nothing under it, dear. I’ve cut you a piece of green felt. It’s off the end of Orrin’s curtains, so if he asks, you’ve no idea where it came from.'],
  ['grotta', 'any', 'I saw {it} {at}. It is good. I looked at it for a while. I have nothing to add, but I wanted to write and say so.'],
  ['tolla', 'any', 'I saw {it} {at}, and it’s held up with two bent nails. I can do you a proper bracket, iron, black finish, ready by Friday, for eleven coins. It’s ten if I can have the nails.'],
  ['warden', 'any', 'I saw {it} {at}. I do not often go into houses. It was warm. I looked at it for a long time, and then I put the chair back where it was.'],
  ['seren', 'any', 'Where did you find {it}? I saw it {at}, and I’ve asked everybody at supper to guess. So far we’ve had a ditch, a wedding and the sea. I’d like to know who’s won.'],
  ['alder', 'any', 'I saw {it} {at}. You’ll have a stiff neck from looking up at it, whether you’ve noticed yet or not. Goose fat and a warm scarf, and lie on your back for an hour.'],
  ['brunn', 'any', 'I told the whole table about {it} {at}, and they all wanted to know how you got it, so I’ve been telling them. There was a storm, wasn’t there? There’s a storm in it now. And a bear, because, hang on, the pan’s catching.'],
].map(([who, about, text], i) => ({ id: `${who}:${about}`, who, about, text }));

const KIND = { fishing: 'fish', woodcutting: 'heart', mining: 'geode', thieving: 'cameo', hunting: 'animal', farming: 'crop', sailing: 'sail', exploration: 'fossil' };
const NAMED = { heart: /heart$/i, geode: /geode$/i, cameo: /cameo$/i, animal: /trophy$/i, fossil: /^fossil/i, crop: /^(golden|solid-gold)/i, fish: /^golden/i };
/* what kind of thing it is, for the lines above; a legend or an heirloom that looks like none of them is just a thing */
Q.showKind = x => { if (!x) return 'any'; if (x.kind !== 'find') return ({ exhibit: 'exhibit', champ: 'champ', wing: 'wing', trophy: 'trophy' })[x.kind] || 'any';
  const r = (D.DEPTH_RARE || {})[x.id], k = r && KIND[r.skill]; return k && !r.legend && (!NAMED[k] || NAMED[k].test(x.name)) ? k : 'any'; };
/* the thing inside a sentence: "the golden shrimp", "Edda’s maker’s mark", "the medal for the Trophy Hall" */
Q.showCalled = x => { if (!x) return ''; const n = x.name; if (x.kind === 'wing') { const w = (D.WINGS || []).find(v => v.id === x.id); return `the medal for ${w && /^(Lucky|Curios)/.test(w.name) ? '' : 'the '}${w ? w.name.replace(/^The /, '') : 'Museum'}`; }
  if (/lost cameo$/i.test(n)) return 'the lost cameo'; if (/^(Edda|Greymuzzle|Spratt|Cinderjaw|Sir Rattlesby)’s /.test(n)) return n;
  const bare = n.replace(/^(An?|The) /, ''); if (/^(Miller|Lamplighter)’s /.test(bare)) return 'the ' + bare.toLowerCase();
  return 'the ' + (/^King’s/.test(bare) ? bare : Q.lowItem ? Q.lowItem(bare) : bare.toLowerCase()); };
const town = t => (D.TOWN[t] ? D.TOWN[t].name.replace(/^The /, '') : t);
const where = (at, lodger) => /^shelf:/.test(at) ? 'on your shelf at home' : lodger ? 'on the wall here' : `on the wall of your ${town(at.slice(6))} house`;
Q.showSay = (line, x, at, lodger) => line.text.replace('{it}', Q.showCalled(x)).replace('{at}', where(at, lodger));
/* one letter about something on show that nobody has mentioned: { from, thing, line, text } or null. only: just this person
   (a lodger), and just what is on the wall of this town */
Q.showNotice = (met, letters, only = null) => { if (!S() || !Q.showAt || Q.forecasting) return null; const told = new Set(letters.map(l => l.thing).filter(Boolean)), used = new Set(letters.map(l => l.line).filter(Boolean)), sent = id => letters.filter(l => l.from === id).length;
  const walls = Object.entries(S().houses || {}).filter(([t, h]) => h && h.trophy && (!only || t === only.town)).map(([t, h]) => [h.trophy, 'house:' + t]), shelf = only ? [] : Q.showShelf().map((k, i) => [k, 'shelf:' + i]);
  let best = null; for (const [key, at] of walls.concat(shelf)) { const x = key && !told.has(key) && Q.showThing(key); if (!x) continue; const kind = Q.showKind(x);
    for (const l of L) { if (used.has(l.id) || !(only ? l.who === only.who : met.includes(l.who))) continue; const fit = l.about === key ? 3 : l.about === kind ? 2 : l.about === 'any' ? 1 : 0; if (!fit) continue;
      const score = fit * 100 - sent(l.who); if (!best || score > best.score) best = { score, from: l.who, thing: key, line: l.id, text: Q.showSay(l, x, at, !!only) }; } }
  if (best) delete best.score; return best; };
})();
