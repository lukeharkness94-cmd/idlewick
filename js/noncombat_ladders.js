/* The eight visible milestones describe decisions. Recipe, method and item
   eligibility still comes from the individual reward definitions. */
(() => {
  const D = window.DQ.data;
  // Numbers reference shared milestones in the original reward table.
  // Named entries describe the three skill-specific decisions at the level
  // where they can first be used, subject to the listed supplies and studies.
  const plans = {
    fishing: [
      [10,'Test a favourite bait','Try bait on individual fish and remember their preferences.'],
      20,[30,'Set pots for later','Leave pots at eligible spots while doing other work.'],
      [40,'Beat the spot record','Choose a spot and try to land a heavier fish there.'],50,70,90,99],
    woodcutting: [
      10,20,[30,'Cut straight poles','Coppice trees for poles alongside logs.'],
      [30,'Supply fish pots','Set aside four poles and string for a Crafting 30 fish pot.'],
      [30,'Supply trap frames','Reserve three poles and string for a Crafting 33 trap batch.'],60,70,99],
    mining: [
      10,20,40,[50,'Brace the working face','Choose Shoring for faster swings with a collapse risk.'],
      [50,'Work the seam unattended','While away you can keep shoring without triggering a collapse.'],
      [50,'Switch back to safe swings','Change method when clearing rubble would cost more time than you want to risk.'],70,99],
    thieving: [
      [10,'Read a wary mark','Move to another mark while suspicion cools.'],20,30,
      [50,'Take stolen goods to a fence','Find a fence who will buy what a regular shop refuses.'],
      [70,'Case a heist','Choose a town, case the job and assemble its kit.'],80,90,99],
    farming: [
      [10,'Feed a tired plot','Choose when to compost with bones or burnt food.'],20,30,40,
      [50,'Pair neighbouring crops','Plant different crops side by side for a chance at hybrid seed.'],
      [60,'Raise a livestock line','Choose stock whose traits you want the young to inherit.'],70,99],
    hunting: [
      [1,'Test a lure','Set a lure on an eligible quarry. Its card remembers what you learn.'],
      [1,'Act on the verdict','Reuse a liked lure or try another after an ignored one.'],20,40,50,
      [50,'Bait a black bear','Bring honey cake from Cooking 46 and compare the bear’s response with your earlier quarry.'],70,99],
    cooking: [
      [1,'Season for practice','Choose plain food or pepper for faster learning at greater burn risk.'],
      [10,'Season for healing','Use herbs when stronger healing matters more than cooking speed.'],20,
      [30,'Pack a travel meal','Plan a batch and choose which single meal buff to take on the road.'],50,60,70,99],
    smithing: [
      10,20,30,[41,'Share a furnace heat','Cast three steel bars together using three iron ore and four coal.'],
      [41,'Budget coal for the batch','Save two coal against three separate smelts, or smelt singly for a smaller order.'],
      [41,'Choose ore for the heat','Check the grade you have before committing your iron to the batch.'],60,99],
    crafting: [
      10,20,[30,'Start a gem set','Pick the gemstone for the style bonus you want.'],
      [30,'Match the second piece','Craft and wear a ring and amulet of the same gem to activate the bonus.'],
      [30,'Compare a mixed set','Check whether keeping a different piece is worth giving up the matching bonus.'],60,70,99],
    carpentry: [
      10,[20,'Cost the skiff refit','Set aside eight birch logs, three bronze bars and four string.'],
      [20,'Fit the skiff once','Build the permanent fitting to cut skiff voyage time by 15%.'],
      [20,'Choose the fitted hull','Compare using the fitted skiff with taking another hull. The fitting has one tier.'],30,50,60,99],
    herbalism: [
      [1,'Brew at your current strength','Read the batch preview before using the ingredients.'],10,20,
      [30,'Blend Goodtrail','Combine trail scent blend and calming draught for trap protection and bond training.'],40,60,
      [99,'Brew a maximum-strength batch','A newly brewed dose has a 10% larger bonus than the same recipe at its unlock level.'],99],
    enchanting: [
      [1,'Mark one worn piece','Choose the individual copy that should carry the inscription.'],
      [1,'Send it home','Choose Homeward to bank that copy when you take it off.'],
      [1,'Protect a keeper','Choose Merchant’s ward to protect that copy from bulk sales. Each inscription costs five runes and one sapphire.'],10,30,60,90,99],
    research: [
      [1,'Read the name in the margin','Finish Pond provisions to uncover Mabel’s optional lead.'],
      [1,'Follow the torn sketch','Finish Goblin counter sketches to uncover Orrin’s lead.'],
      [1,'Decide when to follow up','Open the lead in your journal or keep studying. An unanswered lead waits.'],10,20,60,80,99],
    exploration: [
      [1,'Trace the millrace','Chart Willowbrook, then survey the old millrace on a provisioned observation walk.'],
      [1,'Uncover the towpath','A second tracked walk opens a permanent shortcut for Willowbrook observations.'],
      [8,'Survey the drovers’ arch','After charting Mossbarrow, uncover its own shortcut. Each region keeps its progress.'],20,40,60,70,99],
    athletics: [
      [1,'Pick a course','The Bags build Speed, the Pendulum builds Dodge and the Haul builds Recovery. Run the one you are short of.'],
      [5,'Bring up the laggard','A tenth of every lap also goes to your lowest stat. Train your best and the worst follows.'],10,
      [15,'Train for the next boss','Dodge helps most against a hard hitter, Speed against one you keep missing. Check before a boss.'],30,60,80,99],
    beastmastery: [
      [1,'Inspect a companion’s trick','Read its card before choosing a companion for your current work.'],
      [1,'Match a trick to the job','Choose a companion whose trick helps the activity you are about to run.'],20,30,50,60,
      [75,'Choose a second companion','With the second slot unlocked, choose which tricks to bring together.'],99],
    /* the fighting skills (owner, 4 Dec 2026, combat rework step 6): the same eight, five from the reward table and
       three decisions of their own. Every reward in D.DEPTH_REWARDS still unlocks at its level. */
    melee: [
      10,20,[20,'Climb the duelling circuit','Warm up at the yard, then duel for rank. The page shows your chance before you enter.'],
      [40,'Choose Feint or Power Strike','Rank 2 of the circuit teaches Feint. Both act on every 4th attack, so decide which earns the slot.'],
      60,70,[80,'Look for the champion’s wrap','Every win with a melee weapon is a 1 in 2,000 chance of a legendary find, yours by 2,500 wins.'],99],
    ranged: [
      10,20,[20,'Shoot for rank','Warm up at the range, then loose twelve arrows at the mark. Seven in the gold takes the rank.'],
      30,[40,'Open with Steady Aim','Rank 2 of the match teaches it: your first shot of a fight cannot miss and hits twice as hard.'],
      60,[80,'Look for the arrow that came back','Every win with a bow is a 1 in 2,000 chance of a legendary find, yours by 2,500 wins.'],99],
    magic: [
      [1,'Ready a spell beside any weapon','Pick one spell you know on the Combat page. It casts by itself for runes, whatever you hold.'],
      10,20,[20,'Sit the examination','Warm up with alchemy or in fights, then work twelve castings in front of the examiners.'],
      40,60,[80,'Look for the spark that would not go out','Every win with a staff is a 1 in 2,000 chance of a legendary find, yours by 2,500 wins.'],99]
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
