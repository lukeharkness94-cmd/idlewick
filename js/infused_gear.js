/* Infused gear (owner, 29 Nov 2026: "go with your picks"; the audit found every crafted weapon and armour stopped at
   wear level 60 while bosses ask for combat 85 to 97). Two tiers past astral, made at the enchanting table because the
   Smithing ladder is full at the top (astral already takes Smithing 92 to 99, and no two recipes in a ladder may share
   a level):
     Voidsteel (wear 75): an astral piece infused with voidstone and runes, Enchanting 75 to 84
     Starmetal (wear 90): a voidsteel piece infused with nullite and runes, Enchanting 90 to 99
   Ten pieces a tier: dagger, sword, warhammer, full helm, kiteshield, platelegs, platebody, arrows, bow and staff.
   Stats continue the existing curves (melee power 66 -> 84 -> 104, arrows 54 -> 68 -> 82, bow 72 -> 88 -> 106, staff
   70 -> 86 -> 104). Named for their metal, as every craftable item is (tests/weapon-names.cjs). Art: the weapon and
   armour painters (js/pixel_items_weapons.js, js/pixel_items_armour.js) draw both metals with their own details. */
(() => {
const D = window.DQ.data;
const TIERS = [
  { id: 'voidsteel', name: 'Voidsteel', col: '#5a3f8a', equip: 75, P: 84, ore: 'ore_voidstone', from: 'astral', bow: 'bow_elder', staff: 'staff_elder', arrow: 'arrow_astral', lvl: 75, rng: 88, mag: 86, str: 68, runes: 25, xp: 600, val: 2.5, flavour: 'Astral steel quenched in voidstone. It drinks the light around its edge.' },
  { id: 'starmetal', name: 'Starmetal', col: '#f2e6b0', equip: 90, P: 104, ore: 'ore_nullite', from: 'voidsteel', bow: 'voidsteel_bow', staff: 'voidsteel_staff', arrow: 'arrow_voidsteel', lvl: 90, rng: 106, mag: 104, str: 82, runes: 50, xp: 1400, val: 6, flavour: 'Voidsteel set with nullite until it remembers being a star.' }
];
/* the same piece table as data.js PIECES: slot, key, label, ore, value factor */
const PIECES = [['weapon', 'dagger', 'dagger', 1, .6], ['weapon', 'sword', 'sword', 2, .8], ['weapon', 'hammer', 'warhammer', 3, 1.1], ['head', 'helm', 'full helm', 2, .5], ['shield', 'shield', 'kiteshield', 3, .8], ['legs', 'legs', 'platelegs', 3, 1], ['body', 'body', 'platebody', 5, 1.4]];
const IC = { dagger: 'dagger', hammer: 'hammer', sword: 'sword', helm: 'helm', shield: 'shield', legs: 'legs', body: 'body' };
const mk = (id, o) => { D.ITEMS[id] = Object.assign({ id }, o); };
const addR = r => { r.t = r.t || 6000; D.RECIPES[r.id] = r; (D.RLIST.enchanting = D.RLIST.enchanting || []).push(r); return r; };
const unl = (lvl, name) => { D.UNL.enchanting = D.UNL.enchanting || {}; D.UNL.enchanting[lvl] = [...(D.UNL.enchanting[lvl] || []), name]; };
D.INFUSED_TIERS = TIERS.map(t => t.id);
for (const t of TIERS) {
  let step = 0; const astralVal = id => (D.ITEMS[id] && D.ITEMS[id].val) || 1000;
  for (const [slot, key, label, ore, f] of PIECES) {
    const P = t.P, b = {};
    if (key === 'dagger') { b.atk = Math.round(P * 1.15); b.str = Math.round(P * .55); }
    else if (key === 'hammer') { b.atk = Math.round(P * .8); b.str = Math.round(P * 1.25); }
    else if (slot === 'weapon') { b.atk = P; b.str = Math.round(P * .85); }
    else b.def = Math.round(P * { head: .35, shield: .55, legs: .6, body: .9 }[slot]);
    const id = `${t.id}_${key}`, src = `${t.from}_${key}`;
    mk(id, { name: `${t.name} ${label}`, ic: IC[key], wtype: slot === 'weapon' ? key : undefined, col: t.col, val: Math.round(astralVal(`astral_${key}`) * t.val), type: 'gear', slot, style: slot === 'weapon' ? 'melee' : undefined, req: { [slot === 'weapon' ? 'attack' : 'defence']: t.equip }, b, flavour: t.flavour });
    const lvl = t.lvl + step++;
    addR({ id: 'infuse_' + id, skill: 'enchanting', tab: 'Infusions', name: `${t.name} ${label}`, lvl, xp: t.xp + step * (t.id === 'voidsteel' ? 40 : 80), in: { [src]: 1, [t.ore]: ore, rune: t.runes }, out: { [id]: 1 }, ev: 'craft' });
    unl(lvl, `${t.name} ${label}`);
  }
  /* arrows, a bow and a staff, so Ranged and Magic climb too */
  mk('arrow_' + t.id, { name: `${t.name} arrows`, ic: 'arrow_ammo', col: t.col, val: t.id === 'voidsteel' ? 60 : 120, type: 'ammo', slot: 'ammo', req: { ranged: t.equip }, b: { rngStr: t.str } });
  let lvl = t.lvl + step++; addR({ id: 'infuse_arrow_' + t.id, skill: 'enchanting', tab: 'Infusions', name: `${t.name} arrows (12)`, lvl, xp: t.xp, in: { [t.arrow]: 12, [t.ore]: 1, rune: Math.round(t.runes / 2) }, out: { ['arrow_' + t.id]: 12 }, ev: 'craft' }); unl(lvl, `${t.name} arrows`);
  mk(t.id + '_bow', { name: `${t.name}-bound bow`, ic: 'bow', col: t.col, val: t.id === 'voidsteel' ? 15000 : 36000, type: 'gear', slot: 'weapon', style: 'ranged', req: { ranged: t.equip }, b: { rng: t.rng }, flavour: t.flavour });
  lvl = t.lvl + step++; addR({ id: 'infuse_' + t.id + '_bow', skill: 'enchanting', tab: 'Infusions', name: `${t.name}-bound bow`, lvl, xp: t.xp + step * (t.id === 'voidsteel' ? 40 : 80), in: { [t.bow]: 1, [t.ore]: 2, rune: t.runes }, out: { [t.id + '_bow']: 1 }, ev: 'craft' }); unl(lvl, `${t.name}-bound bow`);
  mk(t.id + '_staff', { name: `${t.name}-bound staff`, ic: 'staff', col: t.col, val: t.id === 'voidsteel' ? 16500 : 39600, type: 'gear', slot: 'weapon', style: 'magic', req: { magic: t.equip }, b: { mag: t.mag }, flavour: t.flavour });
  lvl = t.lvl + step++; addR({ id: 'infuse_' + t.id + '_staff', skill: 'enchanting', tab: 'Infusions', name: `${t.name}-bound staff`, lvl, xp: t.xp + step * (t.id === 'voidsteel' ? 40 : 80), in: { [t.staff]: 1, [t.ore]: 2, rune: t.runes }, out: { [t.id + '_staff']: 1 }, ev: 'craft' }); unl(lvl, `${t.name}-bound staff`);
}
})();
