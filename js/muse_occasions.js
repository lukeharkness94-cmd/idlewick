/* Each town's own festival (owner, 11 Dec 2026): the Festival day world event (js/world_events.js) reads its name,
   its scene and how it ends from here; funded, it comes back every week on that day. [name, scene, the ending] */
(() => {
const Q = window.DQ, D = Q.data;
const occasions = {
  willowbrook:['A supper for the repair crew','Mabel has borrowed every table on the lane. The people who helped mend the village have been invited to sit down together.','The meal lasts rather longer than planned. Someone has carved your name on the underside of a bench.'],
  mossbarrow:['Stories at the mill','The miller has stopped the wheel for an evening of local stories. Half of them involve a missing sack of flour. Nobody agrees about the other half.','You leave with flour on your sleeve and a story the miller swears is true.'],
  saltmere:['Lanterns on the harbour','The harbour crews are lighting lanterns for the boats still at sea. There is room beside the quay for one more pair of hands.','The lights reach across the water. A returning crew answers with three flashes.'],
  ironpeak:['The miners’ tune','A restored workshop has become the meeting place for a choir of miners. Brannoc insists the hammer keeps better time than the singers.','They work your name into a verse. Brannoc asks you to ignore the rhyme.'],
  gloomfen:['Lights along the reedwalk','Neighbours have put little lamps beside the repaired reedwalk. Tonight they are sharing the names of people who kept the paths safe.','The lamps make a winding line through the mist. Nobody has to walk home alone.'],
  emberfall:['The cooling hearth','The smiths are opening their repaired workshop for an evening of tiny castings and enormous opinions about metal.','A child proudly shows you a crooked casting. The smith calls it a promising first attempt.'],
  skyreach:['Kites above the cloudline','The monastery has opened its restored courtyard for a kite gathering. A novice has made one much too large to hold alone.','For a moment the kite pulls all of you towards the clouds. The novice is already planning a bigger one.'],
  hollow:['Names in the quiet garden','The keepers have set out candles at the restored garden. They are remembering the town as a place where people lived, worked and laughed.','Someone tells you a happy story about a house you thought had always been empty.']
};
D.TOWN_OCCASIONS = occasions;
})();
