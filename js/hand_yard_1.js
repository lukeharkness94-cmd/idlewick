/* Idlewick pixel art: the farm's other breeds, drawn by hand (docs/hand-art.md; the usual animals are js/hand_wild_1.js,
   _2.js, js/hand_beasts_2.js and _3.js; js/farm_young.js uses these). A line that turns out hardy or calm throws young that
   look it, in shape as well as in coat: a red hill cow with long horns and a fringe, a fawn one with no horns at all, a
   horned moorland sheep, lop-eared and pot-bellied pigs, a goat with its winter skirt on. Each keeps the body, the face and
   the light of its kind, wears its own breed's markings in the coat's own tones, plane for plane, and has its own outline
   (tests/hand-art.cjs). The usual breed is the productive one. Ids are cow~hardy, cow~calm and so on, front and side. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H || !A.VIEWS) return;
const { G, pal, own } = H, V = A.VIEWS, pt = s => s.split(' ').map(q => q.split(',').map(Number)), T = ['h', 'l', 'm', 'd', 'x'];
/* where a marking goes: its shapes, in the drawing's own 64 x 64 */
const inside = shapes => { const g = new G(); for (const s of shapes) g.poly(pt(s), '#000000'); return g.d; };
/* the drawing with one coat's tones changed for another's, all over or inside some shapes */
const coat = (id, view, steps) => { const base = V[view][id]; if (!base || !base.G) return null; return () => { const b = base.G(), g = new G(b.w, b.h); g.d = b.d.slice(); const src = b.d; for (const [from, to, shapes, keep] of steps) { const m = shapes ? inside(shapes) : null; src.forEach((c, i) => { if (!c || (m && !m[i])) return; const k = T.find(t => from[t] === c); if (k && !(keep && keep.includes(k))) g.d[i] = to[k]; }); } return g; }; };
/* a new part of the animal: drawn by itself, edged in its own darkest tone, then set in front of the rest or behind it */
const edged = (draw, dark) => { const n = new G(); draw(n); const e = []; for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) if (!n.at(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, k]) => n.at(x + i, y + k))) e.push([x, y]); return n.dots(e, dark); };
const over = (g, draw, dark) => g.lay(edged(draw, dark)), /* one that grows out of the coat, with no edge along its top */ grown = (g, draw, dark, y0) => { const n = edged(draw, dark); for (let x = 0; x < 64; x++) for (let y = 0; y < y0; y++) if (n.at(x, y) === dark && g.at(x, y)) n.d[y * 64 + x] = null; return g.lay(n); }, under = (g, draw, dark) => { const n = edged(draw, dark); g.d.forEach((c, i) => { if (!c && n.d[i]) g.d[i] = n.d[i]; }); return g; };
/* a part it doesn't have: those tones go from inside a box, and what's left is edged again */
const without = (g, tones, [x0, y0, x1, y1], dark) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (!tones || tones.includes(g.at(x, y))) g.d[y * 64 + x] = null; const e = []; for (let y = Math.max(0, y0 - 1); y <= y1; y++) for (let x = Math.max(0, x0 - 1); x <= x1; x++) if (!g.at(x, y) && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, k]) => { const c = g.at(x + i, y + k); return c && c !== dark; })) e.push([x, y]); return g.dots(e, dark); };
/* its markings, then its shape */
const make = (id, name, front, side, shape) => { const f = coat(id, 'front', front), s = coat(id, 'side', side), D = shape || {}; if (f && s) own(`${id}~${name}`, () => (D.front ? D.front(f()) : f()), () => (D.side ? D.side(s()) : s())); };

/* what each is wearing now */
const HEN = pal('#fdf8ea', '#efe3cb', '#d5c1a0', '#a98f74', '#5f4a3d'), COW = pal('#fbf5e8', '#e8dfce', '#c9bcaa', '#9a8c80', '#40363a'), BLT = pal('#5d5560', '#3d3742', '#2a2630', '#1c1a22', '#0f0d13');
const WOO = pal('#faf3e0', '#e6dac0', '#c5b497', '#978873', '#4c4139'), SFA = pal('#7a6a62', '#574a46', '#3f3534', '#2b2526', '#171314'), PIG = pal('#f9d3c0', '#ecae9f', '#d28a80', '#a66364', '#5a3238');
const GOA = pal('#efe6d6', '#cfc0aa', '#a4917c', '#776658', '#372d2a'), GOB = pal('#8a6047', '#653f31', '#4a2e27', '#332121', '#1b1213'), SP = pal('#f8e3a4', '#e4ba66', '#bb8941', '#7f5930', '#3d281a'), POT = pal('#e8a981', '#c97a55', '#9c543f', '#683631', '#331c1c');
/* and what the others wear */
const RUST = pal('#d98f55', '#b9683a', '#94482c', '#6a3024', '#35181a'), INK = pal('#6a6470', '#48424e', '#322d38', '#221f28', '#121016'), CHES = pal('#c98a5e', '#a3603c', '#7d4430', '#572e26', '#2c1817'), FAWN = pal('#f3d9ac', '#dcb57c', '#b98c58', '#8a6442', '#3f2a22'), BAY = pal('#a5754e', '#7d5238', '#5d3a2b', '#402722', '#211414');
const MOOR = pal('#a89484', '#806c60', '#614f48', '#453836', '#251d1e'), MILK = pal('#fffaf0', '#f0e6d8', '#d3c4b4', '#a39385', '#4a3f3c'), TAN = pal('#e2b483', '#c08a58', '#96653f', '#6b452f', '#33211c'), DSTR = pal('#d9b06a', '#b5803e', '#8b5c2e', '#5f3d24', '#301d14'), BLU = pal('#a9cbd8', '#6f9db4', '#4c768f', '#35536a', '#1a2a38');

const HRN = pal('#efdfb4', '#d3b981', '#a98d5e', '#7a6143', '#3a2b20'), all = p => Object.values(p), P = pt;
/* horn tones of a drawing as it stands, read off the drawing itself */
const seen = (g, x0, y0, x1, y1) => { const t = new Set(); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (g.at(x, y)) t.add(g.at(x, y)); return [...t]; };

/* a brown hen in feathered boots; and a white one with a black collar, a black tail and a crest that gets in her eyes */
make('hen', 'hardy', [[HEN, RUST, ['0,0 27,0 27,30 24,36 24,56 0,56', '43,24 64,24 64,56 40,56 44,46']]], [[HEN, RUST, ['0,0 33,0 33,28 46,36 52,45 52,56 0,56']]], {
  front: g => over(over(g, n => n.poly(P('23,52 31,52 32,56 30,60 28,57 26,61 24,57 21,60 20,56'), RUST.m).poly(P('23,52 27,52 26,57 24,56 21,59 20,56'), RUST.l), RUST.x), n => n.poly(P('36,52 44,52 46,56 45,60 42,57 40,61 38,57 35,60 35,56'), RUST.d).poly(P('36,52 40,52 39,57 38,56 35,59 35,56'), RUST.m), RUST.x),
  side: g => over(over(g, n => n.poly(P('35,51 43,51 45,56 43,60 41,57 39,61 37,57 34,59 34,55'), RUST.d).poly(P('35,51 39,51 38,56 36,56 34,58 34,55'), RUST.m), RUST.x), n => n.poly(P('23,51 31,51 33,56 31,60 29,57 27,61 25,57 21,60 21,55'), RUST.m).poly(P('23,51 27,51 26,57 24,56 21,59 21,55'), RUST.l), RUST.x) });
make('hen', 'calm', [[HEN, INK, ['8,6 24,6 27,22 21,27 15,22 8,16', '25,27 30,31 37,31 43,27 44,33 38,39 30,39 24,34'], ['x']]], [[HEN, INK, ['6,8 26,8 26,20 20,26 12,22 6,14', '34,24 40,28 52,26 53,32 45,37 36,35 33,30'], ['x']]], {
  front: g => over(g, n => n.poly(P('28,12 25,7 29,7 29,2 34,4 37,1 40,4 45,2 46,6 51,8 49,12 51,17 46,14 43,16 41,12 36,13 33,16 31,12'), INK.m).poly(P('28,11 26,8 30,8 30,3 34,5 37,2 37,9 33,12 31,11'), INK.l).line(P('41,5 42,11'), INK.d).line(P('46,7 45,13'), INK.d), INK.x),
  side: g => over(g, n => n.poly(P('33,14 28,13 32,10 28,7 33,6 33,2 38,4 42,1 44,4 49,2 49,7 53,9 50,12 45,10 41,13 37,12 35,17'), INK.m).poly(P('33,12 30,12 33,10 30,8 34,7 34,3 38,5 42,2 41,8 37,11'), INK.l).line(P('45,5 43,10'), INK.d), INK.x) });
/* a red hill cow with long horns and a fringe; and a fawn one with a brown head, no horns and a soft tuft where they'd be */
make('cow', 'hardy', [[BLT, CHES]], [[BLT, CHES]], {
  front: g => { over(over(g, n => n.poly(P('37,16 30,16 23,12 19,5 21,4 26,9 33,11'), HRN.l).poly(P('37,16 30,16 24,13 31,13'), HRN.m), HRN.x), n => n.poly(P('45,16 52,16 58,12 62,5 60,4 55,9 48,11'), HRN.m).poly(P('45,16 52,16 57,13 50,13'), HRN.d), HRN.x);
    return over(g, n => n.poly(P('35,14 40,12 47,14 49,19 47,18 46,22 44,19 42,24 40,19 38,22 36,18 33,20'), CHES.l).poly(P('42,13 47,14 49,19 47,18 46,22 44,19 43,22'), CHES.m).line(P('38,15 37,18'), CHES.h).line(P('41,14 40,18'), CHES.h), CHES.x); },
  side: g => { over(g, n => n.poly(P('43,17 49,17 56,12 59,4 57,3 53,9 47,12 43,12'), HRN.l).poly(P('43,17 49,17 55,13 48,14'), HRN.m), HRN.x); return over(g, n => n.poly(P('41,17 45,14 50,15 54,19 53,22 51,19 50,21 48,19 47,24 45,19 43,23 42,20'), CHES.l).poly(P('46,15 50,15 54,19 53,22 51,19 50,21 48,18'), CHES.m).line(P('44,17 44,20'), CHES.h), CHES.x); } });
make('cow', 'calm', [[COW, FAWN], [BLT, BAY]], [[COW, FAWN], [BLT, BAY]], {
  front: g => { const t = seen(g, 29, 10, 36, 13); without(g, t, [28, 9, 38, 17], BAY.x); without(g, [...t, ...seen(g, 46, 10, 52, 13)], [44, 9, 53, 17], BAY.x); return over(g, n => n.poly(P('35,17 36,12 38,13 40,10 42,12 45,11 46,14 48,17 41,16'), BAY.l).poly(P('42,12 45,11 46,14 48,17 42,16'), BAY.m), BAY.x); },
  side: g => { without(g, seen(g, 44, 11, 50, 14), [42, 9, 51, 17], BAY.x); return over(g, n => n.poly(P('40,19 41,14 44,15 46,12 48,14 51,15 52,19 46,18'), BAY.l).poly(P('46,13 48,14 51,15 52,19 47,18'), BAY.m), BAY.x); } });
/* a horned moorland sheep, dark to the skin with a pale face; and a lop-eared one with a topknot and a patch it lies on */
make('sheep', 'hardy', [[WOO, MOOR], [SFA, MILK, ['26,24 58,24 58,47 26,47'], ['d', 'x']]], [[WOO, MOOR], [SFA, MILK, ['40,20 64,20 64,47 40,47'], ['d', 'x']]], {
  front: g => { const curl = (n, k) => { const X = x => k ? 80 - x : x, a = k ? HRN.m : HRN.l, b = k ? HRN.d : HRN.m; n.poly(P('34,25 30,19 24,18 19,23 19,31 23,36 28,35 25,31 23,29 23,25 26,23 30,26').map(([x, y]) => [X(x), y]), a).poly(P('19,27 19,31 23,36 28,35 25,32 22,30').map(([x, y]) => [X(x), y]), b); for (const l of ['27,18 27,23', '21,21 24,24', '19,28 23,28']) n.line(P(l).map(([x, y]) => [X(x), y]), HRN.d); }; over(g, n => curl(n, 0), HRN.x); return over(g, n => curl(n, 1), HRN.x); },
  side: g => over(g, n => { n.poly(P('49,22 47,16 41,13 35,16 33,23 35,30 41,33 46,30 42,28 38,26 38,21 41,18 44,20 45,24'), HRN.l).poly(P('33,24 35,30 41,33 46,30 42,28 38,27 37,24'), HRN.m); for (const l of ['42,14 42,18', '36,17 39,20', '34,24 38,24', '37,30 39,27']) n.line(P(l), HRN.d); }, HRN.x) });
make('sheep', 'calm', [[SFA, MILK, null, ['d', 'x']], [WOO, MOOR, ['9,33 18,30 26,34 27,42 20,47 11,45'], ['x']]], [[SFA, MILK, null, ['d', 'x']], [WOO, MOOR, ['14,32 26,28 35,33 34,43 24,48 14,44'], ['x']]], {
  front: g => { over(g, n => n.poly(P('29,28 25,29 21,35 21,42 24,44 28,40 31,32'), MILK.l).poly(P('27,31 24,36 24,41 27,38 29,33'), MILK.d), MILK.x); over(g, n => n.poly(P('51,28 55,29 59,35 59,42 56,44 52,40 50,32'), MILK.m).poly(P('53,31 56,36 56,41 53,38 51,33'), MILK.d), MILK.x); return over(g, n => n.ell(34, 20, 5, 5, WOO.l).ell(41, 17, 6, 6, WOO.l).ell(47, 20, 4.5, 5, WOO.m).ell(39, 15, 3, 2.5, WOO.h).line(P('36,22 38,24 40,22'), WOO.d).line(P('44,21 46,23'), WOO.d), WOO.x); },
  side: g => { over(g, n => n.ell(42, 19, 5, 5, WOO.l).ell(48, 17, 5.5, 5.5, WOO.l).ell(52, 21, 4, 4, WOO.m).ell(47, 14.5, 3, 2, WOO.h).line(P('43,21 45,23 47,21'), WOO.d), WOO.x); return over(g, n => n.poly(P('41,26 46,26 47,32 45,40 41,43 38,39 39,31'), MILK.l).poly(P('43,29 45,32 43,39 41,40 41,32'), MILK.d), MILK.x); } });
/* a saddleback: black, but for the band over its shoulders and its nose, with ears it can hardly see round; and a pot-bellied
   one with ink spots, no two the same size */
make('pig', 'hardy', [[PIG, INK, ['0,0 21,0 20,64 0,64', '33,0 58,0 58,36 52,36 47,40 39,36 34,40 31,30'], ['x']]], [[PIG, INK, ['0,0 25,0 27,30 24,64 0,64', '40,0 58,0 58,33 53,36 53,44 46,50 38,40 37,28'], ['x']]], {
  front: g => { over(g, n => n.poly(P('33,28 26,29 22,35 23,42 28,45 32,38 35,32'), INK.l).poly(P('29,32 26,36 26,41 28,43 31,37'), INK.d), INK.x); return over(g, n => n.poly(P('46,27 54,28 60,34 60,42 55,45 51,38 47,32'), INK.m).poly(P('52,32 56,36 57,41 55,43 52,37'), INK.d), INK.x); },
  side: g => over(g, n => n.poly(P('43,25 50,23 57,28 61,36 58,40 52,36 47,33 43,30'), INK.l).poly(P('49,28 55,31 59,36 57,38 52,34 47,31'), INK.d), INK.x) });
make('pig', 'calm', [[PIG, INK, ['10,30 16,28 19,33 15,38 10,36', '22,25 28,24 30,28 25,31', '18,43 23,42 25,46 20,48', '45,28 50,27 52,32 47,33'], ['x']]], [[PIG, INK, ['10,31 16,28 21,33 17,39 10,37', '27,25 33,25 35,29 29,31', '24,41 30,39 32,44 26,46', '45,28 50,27 51,32 46,33', '38,35 42,34 43,38 39,39'], ['x']]], {
  front: g => under(g, n => n.poly(P('12,44 48,44 46,52 40,57 30,59 20,57 14,52'), PIG.m).poly(P('26,55 40,54 46,50 46,53 40,57 30,59 22,58'), PIG.d), PIG.x),
  side: g => under(g, n => n.poly(P('10,44 46,44 45,51 39,57 28,59 18,57 12,51'), PIG.m).poly(P('20,55 34,56 45,49 44,53 39,57 28,59 18,57'), PIG.d), PIG.x) });
/* a goat that's black in front and white behind, as if it had been dipped, with its winter skirt on; and a tan one, all but
   the socks, with two short horns */
make('goat', 'hardy', [[GOB, GOA], [GOA, INK, ['27,0 64,0 64,64 32,64 31,42'], ['x']], [GOA, MILK, ['0,0 27,0 31,42 32,64 0,64'], ['x']]], [[GOB, GOA], [GOA, INK, ['31,0 64,0 64,64 36,64 34,44 28,36'], ['x']], [GOA, MILK, ['0,0 31,0 28,36 34,44 36,64 0,64'], ['x']]], {
  front: g => grown(g, n => n.poly(P('11,38 30,38 31,47 30,53 28,49 26,55 23,50 21,56 18,50 16,55 13,49 11,52 10,44'), MILK.l).poly(P('20,45 30,42 31,47 30,53 28,49 26,55 23,50 21,56 19,51'), MILK.m).line(P('16,42 15,48'), MILK.d).line(P('23,42 23,48'), MILK.d).line(P('28,43 27,47'), MILK.d), MILK.x, 44),
  side: g => grown(g, n => n.poly(P('9,38 33,40 35,48 33,54 31,49 28,56 25,50 22,57 19,50 16,55 13,49 10,53 8,44'), MILK.l).poly(P('20,46 33,43 35,48 33,54 31,49 28,56 25,50 22,57 20,51'), MILK.m).line(P('15,42 14,48'), MILK.d).line(P('23,43 22,49'), MILK.d).line(P('30,44 30,48'), MILK.d), MILK.x, 44) });
make('goat', 'calm', [[GOA, TAN], [GOB, MILK, ['8,24 24,24 24,42 8,42'], ['x']]], [[GOA, TAN], [GOB, MILK, ['8,24 26,24 26,42 8,42'], ['x']]], {
  front: g => { without(g, null, [14, 0, 63, 13], HRN.x); without(g, seen(g, 28, 13, 34, 15), [26, 13, 34, 15], HRN.x); return over(over(g, n => n.poly(P('34,18 31,14 31,9 33,8 36,12 38,17'), HRN.l).poly(P('34,17 33,12 36,13 38,17'), HRN.m), HRN.x), n => n.poly(P('45,18 48,14 48,9 46,8 43,12 42,17'), HRN.m).poly(P('45,17 46,12 48,13 47,16'), HRN.d), HRN.x); },
  side: g => { without(g, null, [22, 0, 58, 14], HRN.x); without(g, null, [40, 14, 47, 17], HRN.x); return over(g, n => n.poly(P('45,19 41,14 40,9 42,8 46,12 50,18'), HRN.l).poly(P('46,18 43,12 46,13 50,18'), HRN.m), HRN.x); } });
/* the bees don't change much, so the hive does: heather straw under a thatched hackle, tied at the top; or a little roof
   somebody has painted blue */
const lid = roof => g => { g.d.forEach((c, i) => { if (c && i < 30 * 64 && all(POT).includes(c)) g.d[i] = null; }); under(g, n => n.ell(31, 33, 17, 14, SP.l).poly(P('34,18 44,22 48,33 34,33'), SP.m).line(P('16,27 46,27'), SP.d), SP.x); return roof(g); };
const hackle = lid(g => over(g, n => { n.poly(P('29,4 34,4 40,14 51,27 49,32 45,29 42,33 38,30 34,34 30,30 26,34 22,30 18,33 15,29 11,31 12,26 23,14'), DSTR.l).poly(P('34,4 40,14 51,27 49,32 45,29 42,33 38,30 35,33 34,18'), DSTR.m).poly(P('37,10 40,14 51,27 49,32 45,29 42,20'), DSTR.d).poly(P('28,8 23,16 15,25 18,26 27,16'), DSTR.h); for (const l of ['30,12 26,29', '33,12 34,29', '22,20 19,28', '38,18 42,28']) n.line(P(l), DSTR.d); n.line(P('27,9 36,9'), RUST.d).line(P('27,10 36,10'), RUST.m).line(P('30,3 28,1'), DSTR.l).line(P('32,3 35,1'), DSTR.m); }, DSTR.x));
const gable = lid(g => over(g, n => { n.poly(P('31,13 45,27 17,27'), TAN.m).poly(P('31,13 45,27 31,27'), TAN.d).line(P('21,24 41,24'), TAN.x).poly(P('31,7 12,24 15,28 31,14'), BLU.l).poly(P('31,7 50,24 47,28 31,14'), BLU.m).line(P('31,7 12,24'), BLU.h).line(P('19,18 22,21'), BLU.d).line(P('42,17 39,20'), BLU.d).ell(31, 21, 1.6, 1.6, TAN.x); }, BLU.x));
make('bees', 'hardy', [[SP, DSTR, null, ['x']]], [[SP, DSTR, null, ['x']]], { front: hackle, side: hackle });
make('bees', 'calm', [], [], { front: gable, side: gable });
})();
