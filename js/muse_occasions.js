/* Each town's own festival (owner, 11 Dec 2026): the Festival day world event (js/world_events.js) reads its name,
   its scene and how it ends from here; funded, it comes back every week on that day. [name, scene, the ending] */
(() => {
const Q = window.DQ, D = Q.data;
const occasions = {
  willowbrook:['A supper for the repair crew','Mabel has borrowed every table on the lane for the people who mended the village.','The supper runs late. Someone has carved your name under a bench.'],
  mossbarrow:['Stories at the mill','The miller has stopped the sails for a night of stories. Half of them are about a missing sack of flour.','You leave with flour on your sleeve and a story the miller swears is true.'],
  saltmere:['Lanterns on the harbour','The crews light lanterns on the quay for the boats still at sea. There’s room for one more.','The lights reach across the water. A returning crew answers with three flashes.'],
  ironpeak:['The miners’ tune','The miners’ choir meets at the forge. Brannoc says the hammer keeps better time than they do.','They work your name into a verse. Brannoc asks you to ignore the rhyme.'],
  gloomfen:['Lights along the boardwalk','Neighbours set little lamps along the boardwalk and name the people who kept the paths safe.','The lamps make a winding line through the mist. Nobody has to walk home alone.'],
  emberfall:['The cooling hearth','The smiths open the forge hall for tiny castings and enormous opinions about metal.','A child proudly shows you a crooked casting. The smith calls it a promising first attempt.'],
  skyreach:['Kites above the cloudline','The monks fly kites from the courtyard. One novice has made a kite far too big to hold alone.','The kite nearly takes all of you into the clouds. The novice is planning a bigger one.'],
  hollow:['Names in the quiet garden','Candles in the memorial garden. The keepers trade stories of the town when it was full.','Someone tells you a happy story about a house you thought had always been empty.']
};
D.TOWN_OCCASIONS = occasions;
})();
