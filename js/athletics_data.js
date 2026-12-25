/* Idlewick: Athleticism, data (combat rework step 4 of 8; owner, 4 Dec 2026: "athleticism should be its own skill with
   the gauntlet suggested. Increasing different areas in the gauntlet builds speed, dodge, recovery. Speed increases
   your chance of hitting, dodge increases your chance of attacks missing you and recovery increases your speed after
   defeat"). The owner gave Speed and Dodge jobs of their own (13 Dec 2026, "Fix all three", docs/redundancy-matrix.md):
   Speed now makes attacks quicker and Dodge shrugs off boss specials, so neither repeats accuracy or Defence.
   Behaviour, the page and the saved state are in js/athletics.js; the stations are drawn in js/work_rig.js.

   One skill in the rail's skill list, outside Combat level (DQ.combatLvl never reads it). It opens at Combat 5, by
   level, never by a quest. The gauntlet is three courses, each training one stat of its own, each with six stations
   opened by Athleticism 1, 15, 30, 45, 60 and 80. A lap is an ordinary repeating task (kind 'course', id
   '<course>:<level>'), Woodcutting's XP curve at double length. */
(() => {
const DQ = window.DQ, D = DQ.data;
const s = { id: 'athletics', name: 'Athleticism', col: '#e0703a', group: 'training', page: 'athletics', actionReq: { combat: 5 }, blurb: 'Run the gauntlet: the Bags for Speed, the Pendulum for Dodge, the Haul for Recovery.' };
D.SKILLS.push(s); D.SK[s.id] = s;
if (DQ.ICONS && !('athletics' in DQ.ICONS)) DQ.ICONS.athletics = 'M4 12h16';

/* each station: [level, XP a lap, lap ms] shared by the three courses (Woodcutting's levels and XP, twice the time) */
D.ATH_TIERS = [[1, 36, 4400], [15, 76, 4800], [30, 136, 5200], [45, 200, 5600], [60, 350, 6400], [80, 550, 7400]];
/* a course: the stat it trains, what the stat does, its work spec (js/work_rig.js) and its six stations
   [variant, name, par time in seconds, description] */
D.ATH = {
  speed: { id: 'speed', name: 'The Bags', stat: 'Speed', spec: 'jab', verb: 'Punching', gives: 'Attack speed', col: '#e0703a',
    text: 'Quick fists on a hanging bag. Builds Speed: you attack a little quicker.',
    rows: [
      ['flour', 'Flour sack', 42, 'An old flour sack on a rope. Some comes out each time you hit it.'],
      ['sand', 'Sand bag', 46, 'Canvas packed with river sand. Wrap your wrists.'],
      ['leather', 'Leather bag', 50, 'Stitched cowhide, stuffed tight. It comes back quicker than it went.'],
      ['twin', 'Twin bags', 55, 'Two bags on one beam. While you’re hitting one the other’s behind you.'],
      ['chain', 'Chain bag', 61, 'Iron links under the leather, so bring gloves.'],
      ['runed', 'Runed bag', 68, 'Somebody cut a rune into it, and now it dodges.']] },
  dodge: { id: 'dodge', name: 'The Pendulum', stat: 'Dodge', spec: 'duck', verb: 'Ducking', gives: 'Shrug off a boss special', col: '#5aa0c8',
    text: 'Guard up, then down and back under a swinging weight. Builds Dodge: a chance to shrug off a boss\u2019s special attack.',
    rows: [
      ['sack', 'Straw sack', 45, 'A sack of straw on a long rope. You won’t mind if it gets you.'],
      ['pine', 'Pine log', 49, 'A peeled pine log on two ropes, slow enough to learn on.'],
      ['oak', 'Oak log', 54, 'Heavier and lower, and it takes a long time to stop.'],
      ['twin', 'Twin logs', 59, 'Two logs, out of step. Watch the second one.'],
      ['ram', 'Iron-shod ram', 65, 'An oak beam with an iron cap. It used to knock castle doors in.'],
      ['runed', 'Runed ram', 72, 'The rune on the nose makes it change direction halfway.']] },
  recovery: { id: 'recovery', name: 'The Haul', stat: 'Recovery', spec: 'lift', verb: 'Hauling', gives: 'Longer time away', col: '#8fb04a',
    text: 'A weight on a rope, up the gantry hand over hand. Builds Recovery: you work at full speed for longer while you’re away, and you’re quicker over a defeat.',
    rows: [
      ['sack', 'Grain sack', 48, 'A sack of barley on a rope and pulley. The miller wants it back by Friday.'],
      ['stone', 'River stone', 53, 'A boulder in a rope net. Don’t let go until it’s down.'],
      ['mill', 'Millstone', 58, 'The mill gave it away because it’s cracked. It weighs the same.'],
      ['anvil', 'Old anvil', 64, 'It took nine people to get it up here.'],
      ['bell', 'Cracked bell', 71, 'A bell with no clapper, so it only hums on the way up.'],
      ['runed', 'Runed block', 79, 'A block of rune stone that gets heavier the higher it goes.']] }
};
D.ATH_ORDER = ['speed', 'dodge', 'recovery'];
/* the full gauntlet (Athleticism 85, once its four pieces are up; js/gauntlet.js): it pays by the minute what the best
   station does, and half a lap's XP goes to each of the three stats */
D.ATH_FULL = { id: 'gauntlet:85', course: 'gauntlet', full: true, v: 'full', name: 'Full gauntlet', par: 150, lvl: 85, xp: 1100, t: 14800, tier: 6, share: .5, text: 'Up the wall, along the bars, over the beam and up the steps, without stopping.' };
D.ATH_STATIONS = {};
for (const c of D.ATH_ORDER) { const C = D.ATH[c];
  C.rows = C.rows.map(([v, name, par, text], i) => { const [lvl, xp, t] = D.ATH_TIERS[i], row = { id: c + ':' + lvl, course: c, v, name, par, text, lvl, xp, t, tier: i }; D.ATH_STATIONS[row.id] = row; return row; }); }
D.ATH_STATIONS[D.ATH_FULL.id] = D.ATH_FULL;
/* what each stat level above 1 gives (js/athletics.js applies them, one place each in js/engine.js): Speed takes 0.1% off
   the time between your attacks (9.8% at 99), Dodge is a 0.3% chance to shrug off a boss's, mini-boss's or tower boss's
   special as an ordinary blow (29.4% at 99), Recovery takes 0.8% off the rest after a defeat and adds up to an hour of full-speed time away (DQ.awayStamina) */
D.ATH_FX = { speed: .001, dodge: .003, recovery: .008 };
/* cross-training (Athleticism 5): a tenth of a lap's XP also goes to your lowest stat */
D.ATH_CROSS = { lvl: 5, share: .1 };

/* ---------- unlocks announced on level-up ---------- */
const unl = (l, name) => { if (l <= 1) return; const u = D.UNL.athletics = D.UNL.athletics || {}; (u[l] = u[l] || []).push(name); };
unl(D.ATH_CROSS.lvl, 'Cross-training (A tenth of each lap’s XP also goes to your lowest stat)');
for (const c of D.ATH_ORDER) for (const r of D.ATH[c].rows) unl(r.lvl, `${D.ATH[c].name}: ${r.name}`);
unl(37, 'Race Dob on the millstone'); unl(52, 'Race Corwen under the twin logs'); unl(70, 'Race Aldous on the cracked bell'); unl(85, 'Run the full gauntlet'); unl(92, 'Race the goat');
})();
