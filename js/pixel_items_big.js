/* Idlewick pixel art: items on the 64 x 64 grid (owner, 4 Dec 2026: "I just want all of the sprites to have the same
   look ... whatever we're using for the bosses ... use the same across the board"; AGENTS.md, Draw gameplay subjects on a
   64 x 64 source). An item with a big drawing shows it where its box is 64 px or more (production cards, the selected
   recipe, the field guide), at a whole-number scale; small slots (backpack, bank, chips) keep the 16 x 16 sprite, as
   bosses keep their 32 x 32 sprite outside the combat stage. Batches add drawings to `A.ITEM_BIG` from their own files
   (pixel_items_big_*.js, loaded after this one and before pixel_runtime.js): id -> () => a 64 x 64 sprite (a Spr(64, 64)
   drawn directly, or a 32 x 32 drawing made at twice the detail with A.atScale(2, ...)). Same style as the bosses: light
   from the top left, five-step ramps, sphere-lit round forms, each part outlined in its material's darkest colour, the
   subject about the proportion of the canvas its 16 x 16 sprite takes, transparent space around it. */
(() => {
const Q = window.DQ, D = Q.data, A = Q.pixelArt; if (!A || !A.url) return;
A.ITEM_BIG = A.ITEM_BIG || {};
A.hasItemBig = id => !!A.ITEM_BIG[id];
A.itemBigUrl = id => { const f = A.ITEM_BIG[id]; return f ? A.url('itembig:' + id, f) : null; };
/* gathering subjects on the same grid (owner, 5 Dec 2026: "Do a redraw so EVERYTHING is 64x64"): trees, ore rocks, thieving
   marks and Athleticism's stations, keyed 'wood:oak', 'mine:copper', 'thieve:farmer', 'course:<id>' -> () => a 64 x 64
   sprite. A card shows every picture at exactly 64 px (1x), so every card has one pixel size; a subject's real size is
   drawn inside its canvas (a minnow small, an oak filling it), never by enlarging the picture. */
A.NODE_BIG = A.NODE_BIG || {};
A.nodeBigUrl = (kind, id) => { const k = (kind === 'tree' ? 'wood' : kind === 'rock' ? 'mine' : kind) + ':' + id, f = A.NODE_BIG[k]; return f ? A.url('nodebig:' + k, f) : null; };
/* raw fish share their fishing spot's 64 x 64 drawing (the same subject in the same view; AGENTS.md: reuse the same
   subject art wherever the view is the same) */
for (const n of (D.NODES && D.NODES.fish) || []) if (n.item && D.ITEMS[n.item] && !A.ITEM_BIG[n.item]) A.ITEM_BIG[n.item] = () => A.fishPortrait ? A.fishPortrait(n.id) : null;
})();
