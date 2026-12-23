/* Idlewick pixel art: Smithing's six anvils and six hammers (js/smith_workshop.js shows them at 64 px) and the two benches,
   the forge's anvil and Crafting's workbench (js/forge.js, 64 x 64 logical, the piece lying on rows 21 to 32). All drawn by
   hand in js/hand_places_2.js (A.HANDMADE.BENCHES); this file is only where the game asks for them. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt; if (!A) return;
const B = () => A.HANDMADE && A.HANDMADE.BENCHES, blank = () => A.Spr(64, 64);
A.smithGearBig = (kind, i) => { const b = B(); return b ? A.HANDMADE.sprOf(kind === 'anvil' ? b.anvil(i) : b.hammer(i)) : blank(); };
/* rank 0 is the forge's plain iron one, then bronze to runic */
A.forgeAnvilBig = rank => { const b = B(); return b ? A.HANDMADE.sprOf(b.big(rank ? b.METAL[Math.min(5, rank - 1)] : A.HANDMADE.P.iron), 64, 64) : blank(); };
A.workbenchBig = () => { const b = B(); return b ? A.HANDMADE.sprOf(b.workbench(), 64, 64) : blank(); };
/* the workshop behind a bench: its wall, and what stands to either side of it ('forge' | 'bench') */
A.workshopUrl = (kind, part) => { const b = B(); return b ? A.url(`workshop:${kind}:${part}`, () => A.HANDMADE.sprOf(b.room(kind)[part]())) : ''; };
})();
