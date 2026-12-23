/* Each town's own festival (owner, 11 Dec 2026): the Festival day world event (js/world_events.js) reads its name,
   its scene and how it ends from here; funded, it comes back every week on that day. [name, scene, the ending] */
(() => {
const Q = window.DQ, D = Q.data;
const occasions = {
  willowbrook:['A supper for the repair crew','Mabel has borrowed every table on the lane. It’s for the people who mended the village.','It goes on until one. Somebody has carved your name under a bench, nearly spelled right.'],
  mossbarrow:['Stories at the mill','The miller has stopped the sails so people can hear. It’s mostly the one about the sack of flour.','You go home with flour on your sleeve, knowing where the sack went.'],
  saltmere:['Lanterns on the harbour','The crews put lanterns on the quay for the boats that are still out. They’ve kept a space for yours.','You can see them right across the water. After a bit a boat flashes back three times.'],
  ironpeak:['The miners’ tune','The miners’ choir practises at the forge. Brannoc keeps time on the anvil.','They’ve put your name in the third verse. It’s been rhymed with something it doesn’t rhyme with.'],
  gloomfen:['Lights along the boardwalk','Everybody puts a lamp out along the boardwalk and says who’s been looking after it this year.','There are lamps all the way to the ferry. People walk home in the middle of the path for once.'],
  emberfall:['The cooling hearth','The smiths open the forge hall and let people cast something small. They all tell you how.','A girl of about six shows you a spoon with two ends. Dob has asked her where she trained.'],
  skyreach:['Kites above the cloudline','The monks fly kites from the courtyard. One of the novices has made one that needs four people.','It takes all four of you off the ground for a moment. The novice is already drawing the next one.'],
  hollow:['Names in the quiet garden','They light candles in the memorial garden and talk about the town when there were people in it.','Somebody tells you about the house with the blue door. There were seven children in it and one bath.']
};
D.TOWN_OCCASIONS = occasions;
})();
