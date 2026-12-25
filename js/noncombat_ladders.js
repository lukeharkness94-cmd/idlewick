/* The milestones on a skill's perks page: what it opens (a number is that level's entry in js/depth.js) and the choices
   of its own. As many as the skill has, never padded to a round number (owner, 25 Dec 2026). Recipe, method and item
   eligibility still comes from the individual reward definitions. */
(() => {
  const D = window.DQ.data;
  // Numbers reference the reward table. Named entries describe the skill's own
  // decisions at the level where they can first be used, subject to the listed
  // supplies and studies.
  const plans = {
    fishing: [
      [10,'Find each fish’s bait','Every fish likes one bait best. Try them all, and each fish keeps the one you settle on.'],
      30,[30,'Set pots for later','Put three pots in the shallows. They fill while you do something else.'],
      [60,'Pot in the weed beds','Shellfish live in the weed. A pot there takes longer to fill, and it’s worth more.'],70,80,
      [85,'Leave a pot out overnight','Deep water has the big fish in it. A pot takes eight hours to fill.'],90,99],
    woodcutting: [
      30,[30,'Poles for pots','Four poles and two string make a fish pot at Crafting 30.'],
      [30,'Poles for traps','Three poles and a string make two wooden traps at Crafting 33.'],50,65,70,80,
      [80,'Start on the old oak','It’s hours of work and a big haul, and while it’s standing the trees beside it grow faster. Your choice.'],90,99],
    mining: [30,50,65,70,80,[80,'Dig to the bottom','Your shaft can go all the way down now, eight floors, and each one’s for something.'],90,99],
    thieving: [
      [10,'Read a wary mark','Marks get wary as you lift. Move on to another while this one calms down.'],
      40,60,[60,'Take on a fourth mark','The more marks on your round, the longer each has to forget you. There’s room for a fifth at level 80.'],70,80,90,99],
    farming: [
      [10,'Feed a tired plot','Dig in compost: two burnt dishes or an old bone. Richer soil, more crops.'],
      [25,'Churn your own butter','Two milk make one butter, for shortbread. The bench has something new at 45, 68 and 88 too.'],30,
      [50,'Pair neighbouring crops','Plant different crops side by side for a chance at hybrid seed.'],
      [60,'Pick which young to keep','Your animals raise two young at a time. Keep the one with the trait you want.'],70,80,90,99],
    hunting: [
      [1,'Test a lure','Lay a lure for an animal. Its card remembers whether it liked it.'],
      [1,'Act on the verdict','Use the lure it liked again, or try another if it didn’t.'],10,30,50,60,70,80,99],
    cooking: [
      [1,'Season for practice','Pepper: more XP for one ground pepper a dish. Plain: neither.'],
      [10,'Season for healing','Herbs: the food heals more, but takes longer to cook.'],30,
      [30,'Pack a travel meal','Cook a meal for the road. Only one travel meal works at a time.'],40,60,
      [60,'Pick a shape for it','Three pies to choose from. You can bake the other two later and swap which one is in the window.'],70,75,90],
    smithing: [
      20,40,[41,'Share a furnace heat','Three iron ore and four coal make three steel bars in one heat.'],
      [41,'Count your coal','One shared heat saves two coal. Smelt singly when you only need one bar.'],60,
      [60,'Pick what goes up','A sword, an axe or a flail. You can make the other two later and swap which one is on the wall.'],75,90],
    crafting: [
      10,30,[30,'Start a gem set','Pick the gemstone for the style bonus you want.'],
      [30,'Match the second piece','Wear a ring and an amulet of the same gem and the bonus switches on.'],
      60,[60,'Pick a hat for him','Three hats to choose from. You can make the other two later and swap which one he’s wearing.'],75,90],
    carpentry: [
      10,[20,'Fit the skiff once','Eight birch logs, three bronze bars and four string. It’s kept for good, and every skiff voyage is 15% shorter.'],
      [20,'Skiff or bigger ship','The refit only helps the skiff. A bigger ship may still be quicker.'],40,60,70,90],
    herbalism: [
      [1,'Stronger with practice','A brew grows stronger with your level. The batch shows how strong before you start.'],10,
      [30,'Blend Goodtrail','Trail scent blend and calming draught in one bottle: safer traps and better training.'],
      [45,'Fill your flask','Put two brews in it and you sip them while you work, away too. Each is half as strong and lasts twice as long.'],50,60,
      [75,'Fill the third neck','Three brews at once. Pick ones that suit the same job, or one for each job you do.'],90,
      [99,'Full strength','Anything you brew now is 10% stronger than at the recipe’s first level.']],
    enchanting: [
      [1,'Inscribe a piece','Pick the exact piece you wear. The inscription stays on that one.'],
      [1,'Send it home','Homeward: that piece goes to the bank when you take it off.'],
      [1,'Protect a keeper','Merchant’s ward: Sell all leaves it alone. Each inscription costs five runes and a sapphire.'],20,50,60,80,90],
    research: [
      [1,'Read the name in the margin','Finish Pond provisions and Mabel has something to tell you.'],
      [1,'Follow the torn sketch','Finish Goblin counter sketches and Orrin wants a word.'],
      /* the books (js/treatises.js) */ 20,40,[60,'Write about its creatures','Then say which drop you’re after when you track one: that one twice as often, the rest half as often.'],80,90,99],
    exploration: [
      [1,'Chart a town','Chart Withy Green, then go for walks there and bring things home.'],
      [1,'Say what you’re looking for','A quicker way, something else to carry or an old ruin. Find them all and they’re on the map for good.'],
      10,30,70,80,
      [90,'Walk the high road','Highstairs to the Hollow Crown along the tops, with the last great landmark at the end.'],99],
    athletics: [
      [1,'Pick a course','The Bags build Speed, the Pendulum builds Dodge and the Haul builds Recovery.'],
      [5,'Bring up the laggard','A tenth of every lap also goes to your lowest stat.'],15,
      [15,'Train for the next boss','Dodge helps most against a boss with a big special, and Speed in a long fight.'],22,30,37,45,52,60,70,80,85,92],
    beastmastery: [
      [1,'Learn the tricks','Every companion has a trick. Its card says what.'],
      [1,'Match a trick to the job','Take the one whose trick helps what you’re about to do.'],17,24,27,40,57,60,70,
      [75,'Choose a second companion','A second companion’s trick counts too. Pick two that suit the work.'],80],
    /* the fighting skills (owner, 4 Dec 2026, combat rework step 6) */
    melee: [
      [20,'Climb the duelling circuit','Warm up at the yard, then duel for rank. The page shows your chance before you enter.'],
      [40,'Choose Feint or Power Strike','Rank 2 of the circuit teaches Feint. Both act on every 4th attack, so decide which earns the slot.'],
      30,50,60,70,[80,'Look for the champion’s wrap','Every win with a melee weapon is a 0.05% chance of a legendary find, yours by 2,500 wins.'],90],
    ranged: [
      [20,'Shoot for rank','Warm up at the range, then loose twelve arrows at the mark. Seven in the gold takes the rank.'],
      30,[40,'Open with Steady Aim','Rank 2 of the match teaches it: your first shot of a fight cannot miss and hits twice as hard.'],
      50,60,70,[80,'Look for the arrow that came back','Every win with a bow, crossbow or knives is a 0.05% chance of a legendary find, yours by 2,500 wins.'],90],
    magic: [
      [1,'Ready a spell beside any weapon','Pick one spell you know on the Combat page. It casts by itself for runes, whatever you hold.'],
      10,[20,'Sit the examination','Warm up with alchemy or in fights, then work twelve castings in front of the examiners.'],
      30,[30,'Cast it heavy','Save a spell up: it comes half as often and hits more than twice as hard. It suits long fights.'],40,
      [50,'Let it linger','A spell that always lands and does its damage over three blows. It suits anything you keep missing.'],
      60,[60,'Turn it into the next','Alchemy can make coins, or turn logs and ore into the next kind up. You choose.'],70,
      [70,'Cast it thrifty','Every other cast is free, for a quarter less damage. It suits a long night’s fighting.'],
      [80,'Look for the spark that wouldn’t go out','Every win with a staff or wand is a 0.05% chance of a legendary find, yours by 2,500 wins.'],
      [85,'Cast two at once','Two smaller bolts, the second in another element you know. It suits a weak spot you’ve found.'],90]
  };
  D.buildNoncombatLadders = rewards => {
    const ladders = {};
    for (const [skill, entries] of Object.entries(plans)) {
      ladders[skill] = entries.map(entry => {
        if (Array.isArray(entry)) {
          const [lvl,name,text] = entry;
          return {lvl,name,text,bespoke:true};
        }
        const step = rewards[skill].find(step => step.lvl===entry), {lvl,name} = step;
        /* a card is headed with the way's name, so its line doesn't say it again; and what has a card of its own (the pots, travel meals) is left to that card */
        let text = step.text.replace(/^(?!.*level)[^:.]{3,24}: (\S)/, (_, c) => c.toUpperCase());
        if (entries.some(e => Array.isArray(e) && (e[0]===lvl || e[0]===lvl+1))) text = text.replace(/ (And|From level) [^.]*\.$/, '');
        return {lvl,name,text,bespoke:false};
      }).sort((a, b) => a.lvl - b.lvl);
    }
    ladders.sailing = D.SAILING_LADDER;
    return ladders;
  };
})();
