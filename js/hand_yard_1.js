/* Idlewick pixel art: the farm's other coats, drawn by hand over the animals' own drawings (docs/hand-art.md; the animals
   are js/hand_wild_1.js, _2.js, js/hand_beasts_2.js and _3.js; js/farm_young.js uses them). A line that turns out hardy or
   calm throws young that look it: a brown hen, a red cow, a saddleback pig. Each is a breed's markings laid on by hand in
   the coat's own tones, plane for plane, so the light and the face stay as they were. The usual coat is the productive one.
   Ids are cow~hardy, cow~calm and so on, front and side. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H || !A.VIEWS) return;
const { G, pal, own } = H, V = A.VIEWS, pt = s => s.split(' ').map(q => q.split(',').map(Number)), T = ['h', 'l', 'm', 'd', 'x'];
/* where a marking goes: its shapes, in the drawing's own 64 x 64 */
const inside = shapes => { const g = new G(); for (const s of shapes) g.poly(pt(s), '#000000'); return g.d; };
/* the drawing with one coat's tones changed for another's, all over or inside some shapes */
const coat = (id, view, steps) => { const base = V[view][id]; if (!base || !base.G) return null; return () => { const b = base.G(), g = new G(b.w, b.h); g.d = b.d.slice(); const src = b.d; for (const [from, to, shapes, keep] of steps) { const m = shapes ? inside(shapes) : null; src.forEach((c, i) => { if (!c || (m && !m[i])) return; const k = T.find(t => from[t] === c); if (k && !(keep && keep.includes(k))) g.d[i] = to[k]; }); } return g; }; };
const make = (id, name, front, side) => { const f = coat(id, 'front', front), s = coat(id, 'side', side); if (f && s) own(`${id}~${name}`, f, s); };

/* what each is wearing now */
const HEN = pal('#fdf8ea', '#efe3cb', '#d5c1a0', '#a98f74', '#5f4a3d'), COW = pal('#fbf5e8', '#e8dfce', '#c9bcaa', '#9a8c80', '#40363a'), BLT = pal('#5d5560', '#3d3742', '#2a2630', '#1c1a22', '#0f0d13');
const WOO = pal('#faf3e0', '#e6dac0', '#c5b497', '#978873', '#4c4139'), SFA = pal('#7a6a62', '#574a46', '#3f3534', '#2b2526', '#171314'), PIG = pal('#f9d3c0', '#ecae9f', '#d28a80', '#a66364', '#5a3238');
const GOA = pal('#efe6d6', '#cfc0aa', '#a4917c', '#776658', '#372d2a'), GOB = pal('#8a6047', '#653f31', '#4a2e27', '#332121', '#1b1213'), SP = pal('#f8e3a4', '#e4ba66', '#bb8941', '#7f5930', '#3d281a'), POT = pal('#e8a981', '#c97a55', '#9c543f', '#683631', '#331c1c');
/* and what the others wear */
const RUST = pal('#d98f55', '#b9683a', '#94482c', '#6a3024', '#35181a'), INK = pal('#6a6470', '#48424e', '#322d38', '#221f28', '#121016'), CHES = pal('#c98a5e', '#a3603c', '#7d4430', '#572e26', '#2c1817'), FAWN = pal('#f3d9ac', '#dcb57c', '#b98c58', '#8a6442', '#3f2a22'), BAY = pal('#a5754e', '#7d5238', '#5d3a2b', '#402722', '#211414');
const MOOR = pal('#a89484', '#806c60', '#614f48', '#453836', '#251d1e'), MILK = pal('#fffaf0', '#f0e6d8', '#d3c4b4', '#a39385', '#4a3f3c'), TAN = pal('#e2b483', '#c08a58', '#96653f', '#6b452f', '#33211c'), DSTR = pal('#d9b06a', '#b5803e', '#8b5c2e', '#5f3d24', '#301d14'), BLU = pal('#a9cbd8', '#6f9db4', '#4c768f', '#35536a', '#1a2a38');

/* a brown hen, still cream down the front; and a white one with a black collar and a black tail */
make('hen', 'hardy', [[HEN, RUST, ['0,0 27,0 27,30 24,36 24,56 0,56', '43,24 64,24 64,56 40,56 44,46']]], [[HEN, RUST, ['0,0 33,0 33,28 46,36 52,45 52,56 0,56']]]);
make('hen', 'calm', [[HEN, INK, ['8,6 24,6 27,22 21,27 15,22 8,16', '25,27 30,31 37,31 43,27 44,33 38,39 30,39 24,34'], ['x']]], [[HEN, INK, ['6,8 26,8 26,20 20,26 12,22 6,14', '34,24 40,28 52,26 53,32 45,37 36,35 33,30'], ['x']]]);
/* a red cow, white where the other's white; and a fawn one with brown legs and a brown head, and no patches to speak of */
make('cow', 'hardy', [[BLT, CHES]], [[BLT, CHES]]);
make('cow', 'calm', [[COW, FAWN], [BLT, BAY]], [[COW, FAWN], [BLT, BAY]]);
/* a moorland sheep, dark to the skin with a pale face; and a white-faced one with a dark patch it lies on */
make('sheep', 'hardy', [[WOO, MOOR], [SFA, MILK, ['26,24 58,24 58,47 26,47'], ['d', 'x']]], [[WOO, MOOR], [SFA, MILK, ['40,20 64,20 64,47 40,47'], ['d', 'x']]]);
make('sheep', 'calm', [[SFA, MILK, null, ['d', 'x']], [WOO, MOOR, ['9,33 18,30 26,34 27,42 20,47 11,45'], ['x']]], [[SFA, MILK, null, ['d', 'x']], [WOO, MOOR, ['14,32 26,28 35,33 34,43 24,48 14,44'], ['x']]]);
/* a saddleback: black, but for the band over its shoulders and its nose; and one with ink spots, no two the same size */
make('pig', 'hardy', [[PIG, INK, ['0,0 21,0 20,64 0,64', '33,0 58,0 58,36 52,36 47,40 39,36 34,40 31,30'], ['x']]], [[PIG, INK, ['0,0 25,0 27,30 24,64 0,64', '40,0 58,0 58,33 53,36 53,44 46,50 38,40 37,28'], ['x']]]);
make('pig', 'calm', [[PIG, INK, ['10,30 16,28 19,33 15,38 10,36', '22,25 28,24 30,28 25,31', '18,43 23,42 25,46 20,48', '45,28 50,27 52,32 47,33'], ['x']]], [[PIG, INK, ['10,31 16,28 21,33 17,39 10,37', '27,25 33,25 35,29 29,31', '24,41 30,39 32,44 26,46', '45,28 50,27 51,32 46,33', '38,35 42,34 43,38 39,39'], ['x']]]);
/* a goat that's black in front and white behind, as if it had been dipped; and a tan one, all but the socks */
make('goat', 'hardy', [[GOB, GOA], [GOA, INK, ['27,0 64,0 64,64 32,64 31,42'], ['x']], [GOA, MILK, ['0,0 27,0 31,42 32,64 0,64'], ['x']]], [[GOB, GOA], [GOA, INK, ['31,0 64,0 64,64 36,64 34,44 28,36'], ['x']], [GOA, MILK, ['0,0 31,0 28,36 34,44 36,64 0,64'], ['x']]]);
make('goat', 'calm', [[GOA, TAN], [GOB, MILK, ['8,24 24,24 24,42 8,42'], ['x']]], [[GOA, TAN], [GOB, MILK, ['8,24 26,24 26,42 8,42'], ['x']]]);
/* the bees don't change much, so the hive does: heather straw under a mossy pot, or a blue pot */
const MOS = pal('#c3c98e', '#939c60', '#6b7447', '#4a5236', '#22281a');
make('bees', 'hardy', [[SP, DSTR, null, ['x']], [POT, MOS]], [[SP, DSTR, null, ['x']], [POT, MOS]]);
make('bees', 'calm', [[POT, BLU]], [[POT, BLU]]);
})();
