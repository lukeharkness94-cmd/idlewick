/* The eight visible milestones describe decisions. Recipe, method and item
   eligibility still comes from the individual reward definitions. */
(() => {
  const D = window.DQ.data;
  // Numbers reference shared milestones in the original reward table.
  // Named entries describe the three skill-specific decisions at the level
  // where they can first be used, subject to the listed supplies and studies.
  const plans = {
    fishing: [
      [10,'Find each fish’s bait','Every fish likes one bait best. Try one, and the fish’s card remembers the answer.'],
      20,[30,'Set pots for later','Set up to three pots at small-fish and shellfish spots. They fill while you do something else.'],
      [40,'Beat the spot record','Choose a spot and try to land a heavier fish there.'],50,70,90,99],
    woodcutting: [
      10,20,[30,'Cut straight poles','Coppicing gives a pole with half your swings, on top of the logs.'],
      [30,'Poles for pots','Four poles and two string make a fish pot at Crafting 30.'],
      [30,'Poles for traps','Three poles and a string make two wooden traps at Crafting 33.'],60,70,99],
    mining: [
      10,20,40,[50,'Shore up the face','Shoring swings faster, and now and then the props give way.'],
      [50,'Shore it and walk off','While you’re away, the shoring never gives way.'],
      [50,'Back to safe swings','Go back to Standard when the rubble is costing more time than the speed saves.'],70,99],
    thieving: [
      [10,'Read a wary mark','Marks get wary as you lift. Move on to another while this one calms down.'],20,
      [30,'Wear soft gloves','Slower lifts for a better chance of the coins twice.'],40,60,
      [80,'Wear a disguise','Slower lifts for more XP and rarer finds.'],90,99],
    farming: [
      [10,'Feed a tired plot','Dig in compost: two burnt dishes or an old bone. Richer soil, more crops.'],20,30,40,
      [50,'Pair neighbouring crops','Plant different crops side by side for a chance at hybrid seed.'],
      [60,'Raise a livestock line','Keep the animals whose traits you want the young to have.'],70,99],
    hunting: [
      [1,'Test a lure','Lay a lure for an animal. Its card remembers whether it liked it.'],
      [1,'Act on the verdict','Use the lure it liked again, or try another if it turned up its nose.'],20,40,50,
      [50,'Try a new lure','Bigger animals have their own tastes. Cook a lure you haven’t tried and test it on them.'],70,99],
    cooking: [
      [1,'Season for practice','Pepper: more XP for one ground pepper a dish. Plain: neither.'],
      [10,'Season for healing','Herbs: the food heals more, but takes longer to cook.'],20,
      [30,'Pack a travel meal','Cook a meal for the road. Only one travel meal works at a time, so pick the one that suits.'],50,60,70,99],
    smithing: [
      10,20,30,[41,'Share a furnace heat','Three iron ore and four coal make three steel bars in one heat.'],
      [41,'Count your coal','One shared heat saves two coal. Smelt singly when you only need a bar.'],
      [41,'Pick the ore','Fine and prize ore go in first and make a masterwork likelier. Check what you hold.'],60,99],
    crafting: [
      10,20,[30,'Start a gem set','Pick the gemstone for the style bonus you want.'],
      [30,'Match the second piece','Wear a ring and an amulet of the same gem and the bonus switches on.'],
      [30,'Break the set','A better odd piece can still beat the pair. Compare before you swap.'],60,70,99],
    carpentry: [
      10,[20,'Cost the skiff refit','Eight birch logs, three bronze bars and four string.'],
      [20,'Fit the skiff once','Fitted once, kept for good: every skiff voyage is 15% shorter.'],
      [20,'Skiff or bigger ship','The refit only helps the skiff. A bigger hull may still get there first.'],30,50,60,99],
    herbalism: [
      [1,'Stronger with practice','A brew grows stronger with your level. The batch shows how strong before you start.'],10,20,
      [30,'Blend Goodtrail','Trail scent blend and calming draught in one bottle: safer traps and better training.'],40,60,
      [99,'Full strength','Anything you brew now is 10% stronger than at the recipe’s first level.'],99],
    enchanting: [
      [1,'Inscribe a piece','Pick the exact piece you wear. The inscription stays on that one.'],
      [1,'Send it home','Homeward: that piece goes to the bank when you take it off.'],
      [1,'Protect a keeper','Merchant’s ward: Sell all leaves it alone. Each inscription costs five runes and a sapphire.'],10,30,60,90,99],
    research: [
      [1,'Read the name in the margin','Finish Pond provisions and Mabel has something to tell you.'],
      [1,'Follow the torn sketch','Finish Goblin counter sketches and Orrin wants a word.'],
      [1,'Follow up when you like','A lead waits in your journal for as long as you leave it.'],10,20,60,80,99],
    exploration: [
      [1,'Trace the millrace','Chart Willowbrook, then pack food and walk the old millrace.'],
      [1,'Uncover the towpath','A second walk finds a shortcut, and Willowbrook’s walks stay quicker for good.'],
      [8,'Survey the drovers’ arch','Mossbarrow has a shortcut too, once it’s charted. Each town keeps its own.'],20,40,60,70,99],
    athletics: [
      [1,'Pick a course','The Bags build Speed, the Pendulum builds Dodge and the Haul builds Recovery. Run the one you are short of.'],
      [5,'Bring up the laggard','A tenth of every lap also goes to your lowest stat. Train your best and the worst follows.'],10,
      [15,'Train for the next boss','Dodge helps most against a boss with a big special, Speed against a long fight. Check before a boss.'],30,60,80,99],
    beastmastery: [
      [1,'Learn the tricks','Every companion has a trick. Its card says what.'],
      [1,'Match a trick to the job','Take the one whose trick helps what you’re about to do.'],20,30,50,60,
      [75,'Choose a second companion','A second companion’s trick counts too. Pick two that suit the work.'],99],
    /* the fighting skills (owner, 4 Dec 2026, combat rework step 6): the same eight, five from the reward table and
       three decisions of their own. Every reward in D.DEPTH_REWARDS still unlocks at its level. */
    melee: [
      10,20,[20,'Climb the duelling circuit','Warm up at the yard, then duel for rank. The page shows your chance before you enter.'],
      [40,'Choose Feint or Power Strike','Rank 2 of the circuit teaches Feint. Both act on every 4th attack, so decide which earns the slot.'],
      60,70,[80,'Look for the champion’s wrap','Every win with a melee weapon is a 0.05% chance of a legendary find, yours by 2,500 wins.'],99],
    ranged: [
      10,20,[20,'Shoot for rank','Warm up at the range, then loose twelve arrows at the mark. Seven in the gold takes the rank.'],
      30,[40,'Open with Steady Aim','Rank 2 of the match teaches it: your first shot of a fight cannot miss and hits twice as hard.'],
      60,[80,'Look for the arrow that came back','Every win with a bow, crossbow or knives is a 0.05% chance of a legendary find, yours by 2,500 wins.'],99],
    magic: [
      [1,'Ready a spell beside any weapon','Pick one spell you know on the Combat page. It casts by itself for runes, whatever you hold.'],
      10,20,[20,'Sit the examination','Warm up with alchemy or in fights, then work twelve castings in front of the examiners.'],
      40,60,[80,'Look for the spark that would not go out','Every win with a staff or wand is a 0.05% chance of a legendary find, yours by 2,500 wins.'],99]
  };
  D.buildNoncombatLadders = rewards => {
    const ladders = {};
    for (const [skill, entries] of Object.entries(plans)) {
      ladders[skill] = entries.map(entry => {
        if (Array.isArray(entry)) {
          const [lvl,name,text] = entry;
          return {lvl,name,text,bespoke:true};
        }
        const {lvl,name,text} = rewards[skill].find(step => step.lvl===entry);
        return {lvl,name,text,bespoke:false};
      });
    }
    ladders.sailing = D.SAILING_LADDER;
    return ladders;
  };
})();
