/* Herbalism's late draughts (owner, 21 Dec 2026, polish sweep decision 22: "Work draughts", "Late crops + another
   skill"). Five brews from Herbalism 60 to 95, each helping one kind of work for 20 minutes and nothing in a fight, so
   the boss gates stay as tuned. Each is two of a late crop and one late material from another skill. Their effects
   reach the game only through DQ.dblChance, DQ.extraSpeed and DQ.burnChance, so leaving this file out leaves Herbalism
   ending at 52 and everything else whole. */
(() => {
const DQ = window.DQ, D = DQ.data, Q = DQ;
D.HERB_DRAUGHTS = [
  { id: 'prospector_draught', name: 'Prospector’s draught', ic: 'bottle', col: '#c8a05a', lvl: 60, buff: 'oreDouble', mult: 1.08, xp: 150,
    in: { crop_goldleaf: 2, ore_moonstone: 1 }, text: 'Chance of an extra ore +8% while Mining, for 20 minutes' },
  { id: 'angler_draught', name: 'Angler’s draught', ic: 'bottle', col: '#5aa8c8', lvl: 70, buff: 'catchDouble', mult: 1.08, xp: 185,
    in: { crop_moonmelon: 2, raw_monkfish: 1 }, text: 'Chance of an extra catch +8% while Fishing, for 20 minutes' },
  { id: 'woodsman_draught', name: 'Woodsman’s draught', ic: 'bottle', col: '#7a9a48', lvl: 80, buff: 'chopSpeed', mult: 1.08, xp: 220,
    in: { crop_starfruit: 2, log_magic: 1 }, text: 'You chop 8% faster, for 20 minutes' },
  { id: 'hearth_draught', name: 'Hearth draught', ic: 'bottle', col: '#d8783a', lvl: 88, buff: 'burnGuard', mult: .5, xp: 255,
    in: { crop_starfruit: 2, log_cinderbark: 1 }, text: 'Food burns half as often, for 20 minutes' },
  { id: 'wayfarer_draught', name: 'Wayfarer’s draught', ic: 'bottle', col: '#8ab8e8', lvl: 95, buff: 'roadSpeed', mult: 1.1, xp: 290,
    in: { crop_moonmelon: 2, ore_skyglass: 1 }, text: 'Voyages and surveys go 10% faster, for 20 minutes' }
];
for (const d of D.HERB_DRAUGHTS) {
  D.ITEMS[d.id] = { id: d.id, name: d.name, ic: d.ic, col: d.col, type: 'potion', val: 1, crossArt: true,
    drink: { buff: d.buff, mult: d.mult, mins: 20, name: d.name, text: d.text } };
  const r = { id: 'brew_' + d.id, skill: 'herbalism', lvl: d.lvl, in: d.in, out: { [d.id]: 2 }, name: d.name, tab: 'Work draughts',
    xp: d.xp, t: 4500, ev: 'brew', cross: true };
  D.RECIPES[r.id] = r; (D.RLIST.herbalism = D.RLIST.herbalism || []).push(r);
}
const B = t => Math.max(0, (Q.buffMult ? Q.buffMult(t) : 1) - 1);
const dbl0 = Q.dblChance; Q.dblChance = sk => (dbl0 ? dbl0(sk) : 0) + (sk === 'mining' ? B('oreDouble') : sk === 'fishing' ? B('catchDouble') : 0);
const sp0 = Q.extraSpeed; Q.extraSpeed = sk => (sp0 ? sp0(sk) : 0) + (sk === 'woodcutting' ? B('chopSpeed') : sk === 'sailing' || sk === 'exploration' ? B('roadSpeed') : 0);
const burn0 = Q.burnChance; if (burn0) Q.burnChance = r => burn0(r) * (Q.buffMult ? Q.buffMult('burnGuard') : 1);
})();
