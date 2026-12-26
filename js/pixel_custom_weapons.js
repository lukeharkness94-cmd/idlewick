/* Idlewick: the art of a weapon made your own (js/custom_weapons.js; owner, 18 Dec 2026, Step 5; redrawn by hand, 23 Dec
   2026). The weapon stays the weapon as drawn; the chosen wood goes where the hand goes and a masterwork's gold where a
   smith would lay it (js/hand_grips.js H.build). One 64 x 64 drawing serves the card, the small slot and the forge.
   A.customLayerUrl(id, 'blade' | 'grip' | 'finish') draws one layer alone for the forge's preview; A.toolKitUrl draws an
   axe or pickaxe with its fitted handle. Pure: no randomness, nothing saved. */
(() => {
const Q = window.DQ, D = Q.data, A = Q.pixelArt; if (!A) return; const H = A.HANDMADE;
const drawnAt = (draw, small) => H.spr(draw, 64, 64, small ? 16 : 64, small ? 16 : 64), can = base => !!(H && H.build && H.made && H.made.item[base] && H.build(base, null, 0));
/* the drawing, registered when the build's record is made (js/custom_weapons.js Q.ensureBuild); js/hand_route.js gives
   the small slots the same one */
A.buildArt = id => { const it = D.ITEMS[id], b = it && it.build; if (!b || A.ITEM_BIG[id] || !A.ITEM_BIG[b.base]) return;
  if (!can(b.base)) { A.ITEM_BIG[id] = A.ITEM_BIG[b.base]; return; } A.ITEM_BIG[id] = H.made.item[id] = drawnAt(() => H.build(b.base, b.grip, b.mw)); };
const s0 = A.itemSprite; A.itemSprite = id => { const it = D.ITEMS[id], b = it && it.build; return s0(b ? b.base : id); };
/* one layer alone, for the forge's preview; a finish not yet bought shows as a faint gold ghost */
A.customLayerUrl = (id, layer) => { const it = D.ITEMS[id], b = it && it.build; if (!b || !can(b.base)) return A.itemBigUrl(id) || A.itemUrl(id);
  return A.url('cwl:' + layer + ':' + id, drawnAt(() => layer === 'finish' && !b.mw ? H.build(b.base, null, 1, 'finish').swap(() => '#e8c86a60') : H.build(b.base, b.grip, b.mw, layer))); };
/* the weapon as it comes, whatever is on yours, for the forge's Plain tile */
A.plainWeaponUrl = base => can(base) ? A.url('cwp:' + base, drawnAt(() => H.build(base, null, 0))) : '';
/* an axe or pickaxe with its fitted handle (js/modular_tools.js): the tool's own drawing with the handle in the wood,
   oiled or not; layer 'head' (the handle cut out), 'grip' (the handle alone) or 'whole'; at 64 x 64 when big */
A.toolKitUrl = (id, wood, oiled, layer = 'whole', big = false) => { const g = wood ? wood + (oiled ? ':oil' : '') : null, own = () => big ? (A.itemBigUrl(id) || A.itemUrl(id)) : A.itemUrl(id);
  if ((!g && layer === 'whole') || !(H && H.toolBuild && H.toolBuild(id, null))) return own();
  return A.url('tkit:' + (big ? 'b:' : '') + layer + ':' + id + ':' + (g || 'basic'), drawnAt(() => H.toolBuild(id, g, layer), !big)); };
})();
