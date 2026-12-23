/* Idlewick pixel art: what a companion looks like once its bond is full, drawn by hand (docs/hand-art.md). Each is the
   animal's own drawing (js/hand_myths_1.js to _3.js) with the one thing you gave it, made for its body; no two were
   given the same. The four with a name of their own when they grow up (Moonmane, Briarback, Starwarden, Sunkeeper) are
   in js/hand_bonded_2.js. Shown by DQ.petSprite (js/beastmastery.js) as 'evolved:<id>', front view only. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H || !A.VIEWS) return;
const { P, pal, own, loc } = H, K = '#1f1614', W = '#f6efe4', fresh = () => new H.MYTHKIT.B();
/* give(id, o): back things behind the animal, cut a part of it that the gift hides, front things on it, over the parts of
   the animal that come back on top (a horn through a hat, a paw round a handle; only: just those palettes), last whatever is above those. thread is a string or a wire, one pixel, no outline. Each of
   back, front and last draws on a canvas of its own (g, and the animal b to take a colour from) and returns the
   palettes it used, for its outline */
const one = (g, f, b) => { for (const d of [].concat(f || [])) { const t = fresh(), pals = d(t, b); g.lay(t.fin(pals, pals.x)); } };
const give = (id, o) => { const key = 'evolved:' + (o.plain ? '' : 'wild_') + id;
  own(key, () => { const g = fresh(), b = fresh().lay(A.VIEWS.front[id].G()), top = fresh().lay(b); for (const c of o.cut || []) b.p(c, null);
    one(g, o.back, top); g.lay(b); if (o.thread) o.thread(g); one(g, o.front, top);
    if (o.over) { const m = fresh(); for (const c of o.over) m.p(c, K); m.d.forEach((v, i) => { const c = top.d[i]; if (v && c && (!o.only || o.only.some(f => H.has(f, c)))) g.d[i] = c; }); }
    one(g, o.last, top); return g; }, null, { flies: !!o.flies, big: !!o.big });
  if (A.PET_SPECS) A.PET_SPECS[key] = A.VIEWS.front[key]; };
const tame = (id, o) => give(id, { ...o, plain: true });

/* Biscuit: a mug of milk, because if you give a brownie clothes he leaves */
const MUG = pal('#fff8e6', '#e8d6b0', '#b98a5c', '#7d5437', '#3a251d');
tame('biscuit', { front: (g, b) => { const F = MUG, S = b.at(16, 53), D = b.at(14, 50); g.ox = -1;
  g.p('58,45 63,46 64,52 61,56 57,55', F.m); g.p('58,48 61,48 61,52 58,53', null); g.p('44,43 59,42 59,58 57,60 46,60 44,58', F.m); g.p('44,43 49,43 49,60 46,60 44,58', F.l, F); g.p('55,42 59,42 59,58 57,60 54,60', F.d, F);
  g.p('44,43 59,42 59,48 56,47 55,52 53,52 52,48 48,49 47,51 45,51 44,47', F.l); g.p('54,43 59,42 59,48 56,47 55,52 54,52', '#cdb68e', F); g.e(51.5, 43, 7.4, 2.2, W); g.e(54, 40, 4, 4.4, '#d6a45c'); g.p('50,43 58,43 58,46 50,46', W); g.t('53,38 55,40 52,41', '#7d5030'); g.l('45,45 58,45', '#cdb68e', F);
  g.p('41,49 47,49 50,51 50,55 46,57 41,56', D || S); g.l('46,51 49,52|46,54 49,54', '#5a3426'); return [F]; } });

/* Toast: a nightcap, since it is up before the cockerel and in bed before the hens */
const NCAP = pal('#dfe9ee', '#9dbdd2', '#6590b3', '#446788', '#22344f');
tame('toast', { flies: true, front: g => { const F = NCAP, L = P.wool;
  g.p('40,8 48,8 55,13 59,21 59,27 54,27 52,20 47,16 41,14', F.d); g.p('16,18 18,12 24,8 33,6 42,7 47,12 49,19 41,15 32,14 23,15', F.m); g.p('16,18 18,12 24,8 31,7 25,12 21,16', F.l, F); g.p('42,8 47,12 49,19 41,15', F.d, F);
  g.p('25,8 28,7 27,15 24,15', L.l, F); g.p('34,6 37,6 38,14 35,14', L.m, F); g.p('43,8 46,9 47,16 44,16', L.d, F); g.p('52,14 56,14 58,18 54,20', L.d, F);
  g.p('14,19 22,15 32,13 42,14 50,19 49,22 41,18 32,17 23,18 16,22', L.l); g.p('36,14 42,14 50,19 49,22 41,18 36,17', L.m, L); g.l('20,17 21,20|26,15 26,18|32,14 32,17|38,14 38,17|44,16 43,19', L.d, L); g.e(56.5, 30, 4, 4, L.l); g.p('57,27 61,30 59,34 55,34 57,31', L.m, L); return [F, L]; },
  over: ['7,0 21,0 26,8 23,14 20,9', '39,14 41,8 48,0 60,0 59,7 47,9 42,14'] });

/* Bubbles: a teacup, with a chip out of it; she always was about that size */
const CUP = pal('#fffdf5', '#f3ebda', '#d8cdba', '#a79d91', '#453f52');
const NIX = pal('#d2f0e8', '#a2dcd4', '#5fa9b8', '#3d7f97', '#1c3b52');
tame('bubbles', { flies: true, cut: ['0,43 13,43 14,63 0,63', '8,54 60,54 60,64 8,64'], back: [g => { const F = CUP; g.e(29, 42, 21, 4.6, F.d); g.e(29, 43, 18.6, 3.4, '#7d7480'); return [F]; }, g => { const F = NIX; g.leg('24,45 17,43 11,40 8,44', [7, 6.4, 6, 5], F); return [F]; }],
  front: g => { const F = CUP, T = P.blue, O = P.orange; g.p('48,45 56,43 61,47 59,54 53,57 45,56', F.m); g.p('50,48 55,47 57,49 55,52 49,53', null); g.p('56,43 61,47 59,54 57,53 58,48', F.d, F);
    g.p('8,42 15,45 24,46.6 33,46.8 36,46.6 37,49 40,49 41,46 50,42 49,50 44,57 40,60 40,62 19,62 19,60 14,57 9,50', F.m); g.p('8,42 15,45 24,46.6 22,55 25,62 19,62 19,60 14,57 9,50', F.l, F); g.p('42,45.8 50,42 49,50 44,57 40,60 40,62 34,62 40,54', F.d, F);
    g.l('10,51 14,53 18,51 23,54 28,52 33,54 38,52 42,53 47,50', T.m, F); g.l('11,54 15,56 19,54 24,57 29,55 34,57 39,55 43,56', T.l, F); g.t('26,48 27,49 26,50', F.d);
    g.leg('12,40 8,43 8,48', [6, 5.6, 5], NIX); g.p('12,46 7,47 2,52 1,59 6,56 8,62 11,56 15,59 14,51', O.m); g.p('9,47 2,52 1,59 6,55', O.l, O); g.l('9,49 5,54|11,49 9,58|12,49 13,55', O.d, O); return [F, T, O, NIX]; } });

/* Acorn: a nesting box to go with the nest; there is somebody in already */
tame('acorn', { front: g => { const F = P.willow, R = P.red, S = '#dccb94'; g.view(-2, 1, g => { g.l('61,32 57,38', S); g.l('62,32 58,38', S); g.p('49,43 63,43 62,57 50,57', F.m); g.p('49,43 54,43 54,57 50,57', F.l, F); g.p('60,43 63,43 62,57 59,57', F.d, F); g.l('55,45 55,56', F.d, F);
  g.p('46,45 56,36 58,36 64,42 64,46 57,40', R.m); g.p('46,45 56,36 57,40 48,47', R.l, R); g.e(56.6, 48.6, 3.2, 3.2, '#2a211b'); g.p('54,48 58,47 59,50 57,51 54,50', '#7fa6c4'); g.p('57,49 61,50 57,51', '#e0a544'); g.t('56,48', K); g.l('56,54 60,55', P.wood.l); }); return [F, R]; } });

/* Nugget: a hankie with a knot in each corner, so its moss won't dry out */
tame('nugget', { front: g => { const F = P.linen, S = P.blue; g.p('19,13 14,14 9,11 8,15 11,20 15,20 19,17', F.l); g.p('45,13 50,9 55,9 56,14 52,18 46,17', F.m); g.p('28,4 27,1 31,2 33,4', F.m); g.l('15,15 17,17|48,13 50,16', F.x);
  g.p('17,18 18,10 25,4 34,2 43,5 47,12 47,17 41,12 33,10 25,12', F.l); g.p('36,3 43,5 47,12 47,17 41,12 36,11', F.m, F); g.l('18,14 25,9 33,7 41,9 47,14', S.m, F); g.l('19,12 26,7 34,5 41,7 46,11', S.l, F); g.l('29,4 28,10|37,4 38,10', S.l, F); g.l('23,7 25,11|43,6 42,12', F.d, F); return [F, S]; } });

/* Smudge: one of your mittens, worn on the tail; ask it where the other one is */
tame('whiskers', { flies: true, front: g => { const F = P.red, L = P.wool; g.p('4,14 0,10 0,5 3,4 6,8', F.m); g.p('4,17 3,7 6,2 11,1 15,3 17,8 16,17', F.m); g.p('4,17 3,7 6,2 9,1 7,8 8,17', F.l, F); g.p('14,3 17,8 16,17 13,17', F.d, F); g.l('9,5 10,7 12,5|8,9 9,11 11,9 13,11|9,13 10,15 12,13', L.l, F); g.p('2,16 17,15 18,20 3,21', L.l); g.p('13,15 17,15 18,20 13,20', L.m, L); g.l('6,17 6,20|9,17 9,20|12,17 12,19|15,17 15,19', L.d, L); return [F, L]; } });

/* Cinder: a pair of bellows of its own */
const limb2 = (f, p, w) => { const [[a, b], [c, d]] = f(p), n = Math.hypot(c - a, d - b), x = (d - b) / n * w / 2, y = -(c - a) / n * w / 2; return [[a + x, b + y], [c + x, d + y], [c - x, d - y], [a - x, b - y]]; };
tame('cinder', { flies: true, cut: ['0,45 11,45 11,56 0,56', '0,52 17,52 17,63 0,63'], front: g => { const F = P.oak, L = P.red, I = P.iron, f = loc(2, 30, 47), q = s => f(s.split(' ').map(a => a.split(',').map(Number)));
  for (const v of [-1, 1]) { g.poly(limb2(f, [[24, 2.5 * v], [37, 6 * v]], 3.4), v < 0 ? F.l : F.d); } g.p(q('6,-2 12,-9 19,-10 26,-7 29,-3 29,3 26,7 19,10 12,9 6,2'), L.d); g.p(q('6,-2 12,-9 19,-10 26,-7 29,-3 24,-4 18,-7 12,-6'), L.l, L); for (const [u, v] of [[10, -5.6], [15, -8.6], [22, -8.2], [27, -4.8], [10, 5.6], [15, 8.6], [22, 8.2], [27, 4.8]]) g.dots(f([[u, v]]), '#e6c98a', L);
  g.p(q('0,-1.8 9,-3 9,3 0,1.8'), I.m); g.p(q('0,-1.8 9,-3 9,-.6 0,-.6'), I.l, I); g.p(q('8,-1.6 13,-5.4 19,-6.4 24,-4.6 26.4,-2 26.4,2 24,4.6 19,6.4 13,5.4 8,1.6'), F.m); g.p(q('8,-1.6 13,-5.4 19,-6.4 24,-4.6 26.4,-2 20,-2.4 14,-1'), F.l, F); const [x, y] = f([[18, .6]])[0]; g.e(x, y, 2.2, 2.2, F.x); return [F, L, I]; } });

/* Quill: a scholar's cap, second hand, with a hole worn through where the drip goes */
const MOR = pal('#cf8a86', '#a4545a', '#7d3a48', '#552837', '#2c1620');
tame('quill', { front: g => { const F = MOR, T = P.yellow; g.p('14,13 34,13 37,20 29,18 21,19 13,22', F.d); g.p('4,11 23,4 43,9 45,11 26,18 5,13', F.m); g.p('4,11 23,4 32,6 14,14', F.l, F); g.p('5,13 26,16 45,10 45,12 26,19 5,14', F.d, F); g.l('24,10 14,12 6,13 5,21', T.m); g.p('3,21 8,21 9,28 7,27 6,29 4,27 2,28', T.m); g.p('3,21 5,21 5,28 4,27 2,28', T.l, T); g.l('3,22 7,22', T.d); return [F, T]; }, over: ['22,5 26,5 28,11 21,11'] });

/* Pudding: the pepper mill; it tastes, it thinks, it grinds */
tame('pudding', { front: (g, b) => { const F = P.maple; g.p('5,52 6,44 4,40 6,37 4,34 6,31 12,31 14,34 12,37 14,40 12,44 13,52', F.m); g.p('5,52 6,44 4,40 6,37 4,34 6,31 8,31 8,52', F.l, F); g.p('11,31 12,31 14,34 12,37 14,40 12,44 13,52 11,52', F.d, F); g.e(9, 28, 3, 3, F.m); g.e(8.3, 27.4, 1.8, 1.8, F.l, F); g.l('6,37 12,37|6,44 12,44|5,49 13,49', F.x, F);
  const S = b.at(12, 47), L = b.at(9, 52); g.p('3,43 9,41 16,43 17,48 10,49 3,47', S || '#eebf5a'); g.p('3,43 9,41 10,44 4,46', '#fbdf8c', [S]); g.l('5,45 10,45', '#c58b36'); return Object.assign([F], { x: '#5f3a22' }); } });

/* Gobbo: a saucepan for a helmet. The dent was there when you gave it */
const PAN = pal('#8d8f96', '#676a73', '#494c56', '#33353f', '#191a21');
tame('gobbo', { cut: ['18,0 40,0 40,4 18,4'], front: g => { const F = PAN; g.p('15,7 4,3 1,4 1,7 14,12', F.m); g.p('4,3 15,7 15,9 2,5', F.l, F); g.t('3,5', '#d9d2c4'); g.p('15,3 18,1 42,1 45,3 47,13 44,16 31,18 18,16 14,13', F.m); g.p('15,3 18,1 26,1 22,6 23,16 18,16 14,13', F.l, F); g.p('38,1 42,1 45,3 47,13 44,16 37,17 40,9', F.d, F); g.p('28,6 33,5 35,8 31,10', F.d, F); g.l('28,6 33,5', F.l, F); g.l('13,13 18,16 31,18 44,16 47,13', F.x, F); g.p('13,13 18,15 31,17 44,15 48,12 48,15 44,18 31,20 18,18 13,16', F.m); g.p('13,13 18,15 24,16 24,19 18,18 13,16', F.l, F); return [F]; } });

/* Bristle: a cushion. It rides on your back; the cushion is for your back */
tame('tusky', { back: g => { const F = P.yellow, T = P.blue; g.p('2,50 8,48 32,46 56,48 62,50 60,55 62,61 32,62 2,61 4,55', F.m); g.p('2,50 8,48 32,46 40,47 16,52 8,56 6,61 2,61 4,55', F.l, F); g.p('50,48 62,50 60,55 62,61 44,61 54,56', F.d, F); g.l('3,56 16,57 32,56 48,57 61,56', T.m, F); g.p('1,59 5,60 3,63 0,62', T.m); g.p('63,59 59,60 61,63 63,62', T.d); return [F, T]; } });

/* Barnacle Bill: a spade, so he can stop using his hands */
const SPR = pal('#e9f8f3', '#a3dbdf', '#66b0c8', '#437fa2', '#1d3a58');
tame('bill', { flies: true, front: g => { const F = P.wood, R = P.red, S = SPR; g.ox = -1.5; g.p('55,40 59,40 59,59 55,59', F.m); g.l('55,40 55,59|56,40 56,58', F.l); g.p('51,58 63,57 63,61 51,62', F.m); g.p('51,58 57,57.6 57,59 51,60', F.l, F);
  g.p('52,30 57,28 63,29 63,38 60,42 54,42 51,38', R.m); g.p('52,30 57,28 57,42 54,42 51,38', R.l, R); g.p('52,31 55,29 54,32 56,33 53,35', F.l, R); g.p('60,40 63,36 63,38 60,42', F.l, R); g.l('57,31 57,40', R.d, R);
  g.ox = 0; g.p('48,46 55,45 60,47 60,52 55,53 48,51', S.m); g.p('53,46 60,47 60,49 53,49', S.l, S); g.l('55,50 58,50', S.x); return [F, R, S]; } });

/* Frostling: a bobble hat with a hole for each horn, measured while it slept */
const ICE4 = { l: '#d6f1f6', m: '#93cfe0', d: '#5a98b8', h: '#ffffff', x: '#28506e' };
tame('frostling', { cut: ['9,8 18,8 18,17 9,17'], front: g => { const F = P.red, L = P.wool; g.e(33.5, 4.6, 4.2, 3.6, L.l); g.p('34,1 38,3 37,8 33,8 35,5', L.m, L); g.p('14,18 16,11 23,6 33,5 43,7 49,12 51,19 42,15 32,14 23,15', F.m); g.p('14,18 16,11 23,6 31,5 26,10 22,16', F.l, F); g.p('42,7 49,12 51,19 42,15', F.d, F);
  g.l('17,16 20,11 23,14 26,9 29,13 32,8 35,12 38,8 41,13 44,10 47,15 49,13', L.l, F); g.p('12,20 22,15 32,13 43,15 53,20 52,24 42,20 32,18 23,20 14,24', L.l); g.p('38,14 43,15 53,20 52,24 42,20 37,18', L.m, L); for (const s of ['16,19 17,22', '20,17 21,20', '24,16 25,19', '29,15 29,18', '34,15 34,18', '39,15 38,18', '43,16 42,19', '47,18 46,21']) g.l(s, L.d, L); return [F, L]; },
  over: ['9,0 17,0 26,8 25,11 18,11 10,5', '40,10 48,0 55,0 54,7 45,11 41,11'], only: [ICE4] });

/* Bogwisp: a sou'wester. It is a light and it lives in a bog, and it had never had a hat */
tame('bogwisp', { flies: true, front: g => { const F = P.yellow; g.p('15,14 17,6 24,2 35,2 43,6 46,14', F.m); g.p('15,14 17,6 24,2 30,2 25,8 24,15', F.l, F); g.p('38,3 43,6 46,14 38,15', F.d, F); g.l('30,3 29,14|37,4 38,13', F.d, F); g.p('8,17 16,12 31,13 46,11 55,14 53,19 44,18 31,20 18,19 11,22', F.m); g.p('8,17 16,12 28,13 22,17 11,22', F.l, F); g.p('44,12 55,14 53,19 44,18 38,17', F.d, F); g.l('10,19 18,17 31,18 44,16 53,17', F.d, F); g.p('28,0 32,0 32,3 28,3', F.d); return [F]; } });

/* Wyrmling: your other slipper */
tame('wyrmling', { front: g => { const F = P.teal, L = P.wool, R = P.red; g.p('40,49 45,46 52,48 53,52 60,53 63,57 63,61 41,61', F.m); g.p('53,52 60,53 63,57 63,61 52,61', F.d, F); g.p('40,49 43,47 44,61 41,61', F.l, F); g.l('46,54 46,61|56,53 56,61|41,56 62,56', R.m, F); g.l('50,52 50,61|60,54 60,61|41,53 58,53', '#dfeedd', F); g.p('41,49 46,46 52,48 52,51 46,52', L.l); g.e(47, 49, 3.8, 1.7, '#2b2320'); g.p('40,60 63,60 63,62 40,62', P.leather.m); g.p('61,51 57,51 58,54 60,54 59,57 62,57 64,59 64,50', null); g.l('57,52 58,54 60,55 60,57 62,58', '#3a2a24'); return [F, L, P.leather]; } });

/* Stormchick: a flying cap, ready for the day it finds out what the wings are for */
tame('stormchick', { front: g => { const F = P.leather, L = P.wool; g.p('12,20 14,13 20,9 31,7 42,9 48,13 51,20 46,17 38,13 31,14 25,13 17,17', F.m); g.p('12,20 14,13 20,9 28,7 23,12 17,17', F.l, F); g.p('42,9 48,13 51,20 46,17 39,13', F.d, F); g.l('31,8 31,13|22,10 24,13|41,10 39,13', F.x, F); g.p('17,17 25,13 31,14 38,13 46,17 46,19 38,16 31,17 25,16 17,20', L.l);
  g.p('11,19 17,18 18,27 16,33 12,31 10,25', F.m); g.p('11,19 14,18 14,32 12,31 10,25', F.l, F); g.p('46,17 52,19 53,26 51,32 47,33 46,26', F.d); g.p('16,19 18,19 19,28 17,33 16,32', L.l); g.p('45,18 47,18 47,32 45,27', L.m); g.l('14,32 13,38 15,42', F.l); g.l('49,33 51,38', F.d); g.p('14,41 17,41 17,44 14,44', P.iron.m); return [F, L, P.iron]; },
  over: ['20,0 28,0 28,12 22,11', '32,0 41,0 41,12 32,12'], only: [P.yellow] });

/* Hollowling: a wooden sword. You swing yours, and a moment later it swings this */
tame('hollowling', { flies: true, front: g => { const F = P.wood, S = P.rope, f = loc(27, 52, -133), q = s => f(s.split(' ').map(a => a.split(',').map(Number))); g.p(q('-6,-1.8 7,-1.8 7,1.8 -6,1.8'), F.d); g.p(q('7,-2.8 30,-2.6 35,.4 30,2.8 7,2.8'), F.m); g.p(q('7,-.4 32,-.4 34,.4 30,2.8 7,2.8'), F.l, F); g.p(q('5,-7 8.4,-7 8.4,7 5,7'), F.m); g.p(q('5,0 8.4,0 8.4,7 5,7'), F.l, F); g.p(q('3.6,-2.6 6,-3 10,2.4 8,3'), S.l); g.p(q('3.6,2.4 6,3 10,-2.4 8,-3'), S.m); g.line(f([[14, 0], [20, .2]]), F.d, F); g.p(q('24,-3 27,-3 25.5,-1'), F.x, F); return [F, S]; }, over: ['21,46 30,46 30,53 21,53'] });

/* ---------- the ones you caught ---------- */

/* Thimblefox: a pincushion, strapped on, so the needles stop turning up in the beds */
give('thimblefox', { front: g => { const F = P.red, S = P.leather; g.l('22,36 25,47', S.m); g.l('23,36 26,47', S.d); for (const [q, c] of [['17,30 12,21', '#e8c55a'], ['20,29 18,19', '#7fa6c4'], ['24,29 25,20', '#f3ebda']]) { g.l(q, '#6a6a72'); const [x, y] = q.split(' ')[1].split(',').map(Number); g.p([[x - 1, y - 1], [x + 2, y - 1], [x + 2, y + 2], [x - 1, y + 2]], c); }
  g.p('13,33 15,29 20,27 26,28 29,32 28,37 22,39 15,38', F.m); g.p('13,33 15,29 20,27 23,27 18,31 17,38 15,38', F.l, F); g.p('28,31 29,32 28,37 22,39 25,35', F.d, F); g.l('21,28 20,33 22,38|21,30 27,33', F.d, F); g.p('19,27 22,26 25,28 22,30', P.green.m); return [F, S, P.green]; } });

/* Bellhare: a bunch of herbs to carry home; it knows which hedge they came from */
give('bellhare', { front: g => { const G = P.green, S = P.rope, V = P.purple; g.ox = 1.4; g.p('19,26 32,31 33,35 29,35 18,31', '#8a9a5a'); g.l('20,28 32,33|19,30 29,34', '#5f6e40');
  g.p('19,25 12,18 9,20 5,17 3,20 5,23 1,24 2,28 6,28 4,32 8,33 18,32', G.m); g.p('19,25 12,18 9,20 5,17 3,20 9,23 16,28', G.l, G); g.l('17,28 7,21|17,29 5,26|17,30 8,31', G.d, G); for (const q of ['12,14 15,16 14,22 11,20', '6,13 9,14 9,20 6,18', '0,18 4,18 5,22 1,22', '0,28 4,27 4,31 1,32']) g.p(q, V.m); g.p('12,14 14,15 12,20 11,19', V.l, V); g.p('6,13 8,14 7,18 6,18', V.l, V); g.l('0,19 4,19|0,29 3,28', V.l, V);
  g.p('17,24 21,25 20,33 16,32', S.l); g.l('17,26 20,27|17,29 19,30', S.d, S); g.l('20,32 23,38 24,46', S.m); g.l('19,33 16,38', S.l); return [G, S, V]; } });

/* Candletoad: a lampshade, out of the good parlour */
const SHADE = pal('#fff3c9', '#f2b9a4', '#d18483', '#9d5a68', '#4a2834');
give('candletoad', { cut: ['27,0 42,0 42,14 27,14'], front: g => { const F = SHADE; g.p('28,3 41,3 51,20 18,20', F.m); g.p('28,3 33,3 27,20 18,20', F.l, F); g.p('33,3 37,3 40,20 27,20', F.h, F); g.p('39,3 41,3 51,20 45,20', F.d, F); g.l('30,4 23,19|36,4 37,19|39,4 45,19', F.m, F); g.p('17,19 52,19 52,22 17,22', '#efe0c0'); for (let x = 18; x < 52; x += 3) g.l(`${x},22 ${x},23`, '#c9ad84'); g.p('27,2 42,2 42,4 27,4', F.d); g.l('27,2 35,2', F.l); return [F]; } });

/* Tideglass skitter: a paper windmill, off the front at Saltmere */
give('tideglass', { front: g => { const A1 = P.red, A2 = pal('#fffdf4', '#f4ead4', '#d9c8a8', '#a99577', '#54463a'); g.l('34,28 37,13|35,28 38,13', P.wood.m);
  for (let i = 0; i < 4; i++) { const f = loc(37, 12, 8 + 90 * i), C = i % 2 ? A2 : A1; g.poly(f([[0, 0], [10.6, -1], [8.6, -8]]), C.l); g.poly(f([[0, 0], [10.6, -1], [6, -5.4]]), i === 0 || i === 3 ? C.d : C.m); } g.p('36,10 39,10 39,13 36,13', P.yellow.m); return [A1, A2, P.wood, P.yellow]; } });

/* Hearth hare: a blanket made of everything you've worn out */
give('hearth_hare', { front: g => { const F = P.linen, q = ['#b5544a', '#5f84a3', '#e6d3a4', '#7d9a5c', '#d2a04a', '#8b6a8c', '#c98f6a', '#4f6d8a'];
  g.p('11,35 20,33 30,34 33,39 32,48 29,56 27,62 2,62 1,53 4,44', F.m); const lie = ['03142', '25760', '41032', '67415']; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { const x = 1 + c * 7 + (r % 2 ? 1 : 0), y = 33 + r * 7 + (c % 2 ? 1 : 0); g.p([[x, y], [x + 7, y - 1], [x + 7, y + 7], [x, y + 7]], q[+lie[r][c]], F); }
  for (const l of ['8,34 8,61', '15,33 15,61', '22,33 23,61', '29,34 29,56', '1,46 33,45', '0,53 30,53', '4,40 33,39']) { const [a, b] = l.split(' ').map(t => t.split(',').map(Number)), m = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); for (let i = 1; i < m; i += 3) g.px(a[0] + (b[0] - a[0]) * i / m, a[1] + (b[1] - a[1]) * i / m, '#f3e7c9'); }
  g.p('1,60 28,60 27,62 1,62', '#9c4b44'); g.p('0,53 2,46 4,42 5,42 3,48 3,60 1,60', '#efe0bb'); return Object.assign([], { x: '#3f2a26' }); } });

/* Cockatrice: smoked spectacles. The milk has been fine since */
give('cockatrice', { front: g => { const F = P.iron, L = '#262633', M = '#454558'; g.p('48,15 52,16 56,14 57,18 53,19 55,24 52,25 50,20 48,19', P.rope.m); g.l('51,18 53,23', P.rope.d); g.e(30.5, 17.5, 5.4, 5, F.d); g.e(44, 17.5, 5.2, 5, F.d); g.e(30.5, 17.5, 4.3, 4, L); g.e(44, 17.5, 4.1, 4, L); g.p('27,16 30,13 32,13 27,19', M, [L]); g.p('41,16 43,14 45,14 41,19', M, [L]); g.l('35,16 39,16|35,17 39,17', F.l); return [F, P.rope]; } });

/* Prism kite: a proper tail, with rags for bows, as every kite should have */
give('prismkite', { flies: true, front: g => { const S = P.rope, T = P.purple, bow = (x, y, C, a) => { const f = loc(x, y, a); g.poly(f([[0, -1], [-5.4, -4], [-5.4, 4], [0, 1]]), C.l); g.poly(f([[0, -1], [5.4, -4], [5.4, 4], [0, 1]]), C.m); g.line(f([[-4.6, 0], [-2, 0]]), C.d, C); g.poly(f([[-1.4, -1.8], [1.4, -1.8], [1.4, 1.8], [-1.4, 1.8]]), C.d); };
  g.l('29,48 24,52 16,51 10,45 4,47|29,49 24,53 16,52 10,46 4,48', S.m); bow(19, 52, P.blue, 98); bow(8.5, 47, P.red, 62); g.l('4,48 3,54 5,58|5,48 4,54 6,58', S.m); bow(6, 57.6, T, 20); g.p('26,46 31,46 31,50 26,50', S.l); return [S, P.blue, P.red, T]; } });

/* Will-o'-wisp: a signpost with the water marked on it, so nobody can say they weren't told */
give('will_o_wisp', { flies: true, front: g => { const F = P.wood; g.p('50,41 54,41 55,62 50,62', F.d); g.l('51,42 51,61', F.m); g.p('37,49 43,43 62,44 61,54 43,53', F.m); g.p('37,49 43,43 62,44 62,46 44,47 40,51', F.l, F); g.l('46,52 58,53|57,46 61,46', F.d, F); g.l('42,48 44,47 46,48 48,47 50,48 52,47 54,48 56,47 58,48', '#24405a', F); g.l('44,51 46,50 48,51 50,50 52,51 54,50 56,51 58,50', '#24405a', F); g.t('52,45 52,53', F.x); g.p('49,40 55,40 55,42 49,42', F.m); return [F]; } });

/* Chimehorn: a sock on one horn, for the sake of the neighbours */
give('chimehorn', { cut: ['44,9 57,9 57,21 49,22 44,20', '57,16 64,16 64,32 57,32'], front: g => { const F = P.green, L = P.wool, R = P.red, q = '42,22 42.4,13 47,7 53,6 57.4,13 57.6,25', w = [9, 9.4, 9.4, 9.2, 8.4, 7];
  g.band(q, w, F.m); g.band(q, w, F.l, -1, -.2, F); g.band(q, w, F.d, .5, 1, F); g.l('38,17 47,18|38,13 47,15', L.l, F); g.l('41,7 46,12', L.l, F); g.l('38,16 47,17|38,12 47,14', L.m, F); g.p('51,1 58,3 62,10 57,12 52,8', R.m); g.p('51,1 55,2 55,8 52,8', R.l, R); g.p('53,20 62,20 62,27 58,30 54,28', R.m); g.p('53,20 57,20 57,29 54,28', R.l, R);
  g.p('37,20 47,20 48,25 36,25', L.l); g.p('43,20 47,20 48,25 43,25', L.m, L); g.l('39,21 39,24|42,21 42,24|45,21 45,24', L.d, L); return [F, L, R]; } });

/* Glassback: a cork for every point */
const CORK = pal('#ecca9a', '#cfa36e', '#a87c4e', '#7b5836', '#412c1e');
give('glassback', { front: g => { const F = CORK; for (const [x, y, a] of [[7, 27, -75], [4, 33.5, -110], [19.5, 30, -105], [31.5, 26, -92], [44.5, 30.5, -72], [53, 38, -50], [11.5, 36.5, -100]]) { const f = loc(x, y, a); g.poly(f([[-3, -2.8], [4, -2.3], [4, 2.3], [-3, 2.8]]), F.m); g.poly(f([[-3, -2.8], [4, -2.3], [4, 0], [-3, 0]]), F.l, F); g.poly(f([[2.8, -2.4], [4.4, -2.4], [4.4, 2.4], [2.8, 2.4]]), F.h, F); g.dots(f([[0, 1], [1, -1]]), F.d, F); } return [F]; } });

/* Kelpie: an anchor. It can still offer people a lift */
const RUST = pal('#d9a27c', '#a86c4e', '#7d4c3c', '#56342e', '#2b1a1a');
give('kelpie', { front: g => { const F = RUST, S = P.rope; g.p('27,34 32,39 40,41 47,38 47,41 40,45 31,43 26,38', S.l); g.l('29,38 31,41|34,40 35,43|39,42 40,44|44,40 45,42', S.d, S); g.p('40,41 47,38 47,41 40,45', S.m, S); g.e(45, 44, 3.2, 3.2, F.m); g.e(45, 44, 1.4, 1.4, F.x); g.p('43,46 47,46 47,59 43,59', F.m); g.l('43,46 43,58|44,46 44,58', F.l, F); g.p('36,48 54,47 54,50 36,51', F.m); g.p('36,48 45,47.6 45,49 36,49', F.l, F);
  g.p('33,51 38,53 37,55 41,58 45,59 50,57 53,54 52,52 57,50 58,57 55,57 51,61 45,63 39,62 35,58 33,58', F.m); g.p('33,51 38,53 37,55 41,58 45,59 45,61 38,58 33,57', F.l, F); g.p('57,50 58,57 55,57 51,61 46,63 47,60 53,56', F.d, F); return [F, S]; } });

/* Moon hare: a shawl; it sits out on the step all night */
give('moon_hare', { front: g => { const F = P.pink; g.p('17,37 25,30 34,33 45,31 51,37 54,50 48,48 47,54 41,50 37,55 32,50 27,55 23,50 17,53 16,47 11,49', F.m); g.p('17,37 25,30 30,32 24,40 22,51 17,53 16,47 11,49', F.l, F); g.p('45,31 51,37 54,50 48,48 47,54 43,51 46,41', F.d, F); for (const [y, o] of [[38, 0], [42, 2], [46, 0]]) for (let x = 15 + o; x < 53; x += 4) g.l(`${x},${y} ${x + 1},${y + 1}`, F.x, F); g.l('16,40 24,34 34,36 45,35 52,41', F.l, F); g.p('31,32 38,31 38,36 31,36', F.l); g.l('34,32 34,35', F.d); return [F]; },
  over: ['16,24 31,27 36,34 38,41 45,52 41,54 34,47 27,46 24,40 17,35'] });

/* Selkie: a box for her skin. She has the key, and you asked for it to be that way */
give('moonpearl_seal', { front: g => { const F = P.wood, I = P.iron; g.p('41,46 60,45 61,60 42,62', F.m); g.p('41,46 48,46 48,62 42,62', F.l, F); g.p('55,45 60,45 61,60 55,61', F.d, F); g.l('42,54 61,53', F.x, F); g.p('39,47 41,41 46,39 57,38 62,42 62,46', F.m); g.p('39,47 41,41 46,39 50,39 47,47', F.l, F); g.p('57,38 62,42 62,46 56,46', F.d, F); g.p('45,39 47,39 47,62 45,62', I.d); g.p('56,38 58,38 58,61 56,61', I.d); g.l('45,39 45,61', I.m, I); g.p('49,47 55,47 55,52 53,54 51,51 49,52', '#c3cbd8'); g.p('53,47 55,47 55,52 53,54', '#98a2b6'); g.p('60,49 63,50 63,54 60,55', P.rope.m); return [F, I, P.rope]; } });

/* Hippogriff: a bow tie. You bow, he bows, he's got the tie for it */
give('storm_pegasus', { front: g => { const F = P.red, D = '#f3ebda'; g.p('38,28 30,23 25,23 25,35 30,35 38,31', F.m); g.p('38,28 30,23 25,23 25,28', F.l, F); g.p('41,28 49,23 54,23 54,35 49,35 41,31', F.m); g.p('41,30 54,31 54,35 49,35 41,31', F.d, F); g.p('36,26 43,26 43,33 36,33', F.m); g.p('36,26 39,26 39,33 36,33', F.l, F); for (const [x, y] of [[27, 25], [31, 28], [27, 31], [34, 29], [45, 27], [49, 25], [51, 30], [46, 31]]) g.p([[x, y], [x + 2, y], [x + 2, y + 2], [x, y + 2]], D, F); g.l('34,28 32,27|44,28 46,27', F.x, F); return [F]; } });

/* Mirelight stag: your washing line, with your washing on it; it dries nicely up there */
give('mirelight_stag', { front: g => { const F = P.linen, R = P.red, S = P.rope; g.l('24,6 30,8 38,9 45,8 51,5|24,7 30,9 38,10 45,9 51,6', S.m); g.p('29,8 40,9 43,13 40,15 39,13 38,21 29,21 29,13 26,15 24,12', F.l); g.p('36,9 40,9 43,13 40,15 39,13 38,21 35,21', F.m, F); g.p('32,8 36,9 34,11', F.d); g.l('33,14 33,20', F.d, F); g.p('30,17 32,17 32,20 30,20', P.blue.l); g.p('44,8 48,7 48,14 51,16 50,18 45,17', R.m); g.l('44,10 47,10|44,13 47,13', F.l, R); g.p('29,6 31,6 31,10 29,10', P.wood.l); g.p('39,7 41,7 41,11 39,11', P.wood.l); g.p('45,5 47,5 47,9 45,9', P.wood.l); return [F, R, S, P.wood]; } });

/* Ember salamander: a kettle. Well, it's there */
const ENA = pal('#e6f1e4', '#a9cbb6', '#6f9f94', '#4a7270', '#1f3a3e');
give('fire_salamander', { front: g => { const F = ENA; g.p('29,14 31,8 37,4 45,4 51,8 53,14 50,14 48,10 44,7 38,7 34,10 32,14', P.wood.m); g.p('29,14 31,8 37,4 41,4 41,6 36,8 32,14', P.wood.l, P.wood); g.p('31,21 25,19 22,13 20,12 21,10 26,12 28,16 33,17', F.m); g.p('21,10 26,12 28,16 31,16 28,14 22,12', F.l, F);
  g.p('31,14 37,11 45,11 51,14 54,20 54,26 50,31 32,31 28,26 28,20', F.m); g.p('31,14 37,11 41,11 36,17 34,24 35,31 32,31 28,26 28,20', F.l, F); g.p('51,14 54,20 54,26 50,31 44,31 49,25 50,18', F.d, F); g.p('36,11 38,9 44,9 46,11 45,13 37,13', F.l); g.p('39,7 43,7 43,9 39,9', '#4e3b36'); g.l('33,15 41,16 50,15', F.x, F); g.p('41,22 45,21 46,24 43,26', F.x, F); g.p('30,29 52,29 50,31 32,31', F.x, F); return [F, P.wood]; } });

/* Nimbus grazer: four wellingtons. It rains wherever it stands */
give('nimbusgrazer', { front: g => { const F = P.yellow, boot = (x, near) => { const C = near ? F.m : F.d; g.p([[x, 48], [x + 7, 48], [x + 7, 55], [x + 11, 58], [x + 11, 62], [x - 1, 62], [x, 56]], C); if (near) g.p([[x, 48], [x + 3, 48], [x + 3, 57], [x + 2, 60], [x - 1, 60], [x, 56]], F.l, F); g.p([[x - 1, 60], [x + 11, 60], [x + 11, 62], [x - 1, 62]], '#54402c'); g.p([[x - .5, 47], [x + 7.5, 47], [x + 7.5, 50], [x - .5, 50]], near ? F.l : F.m); }; boot(15, false); boot(38, false); boot(6, true); boot(29, true); return [F]; } });

/* Kirin: a daisy chain, not one petal bent */
give('kirin', { front: g => { const F = pal('#ffffff', '#f7f0de', '#d8cdb6', '#a89c86', '#4d4a3c'), D = P.yellow; g.l('18,24 20,31 26,38 33,42 40,41 46,36 49,29', P.green.d); for (const [x, y] of [[18, 25], [20, 32], [25.5, 38], [32.5, 42], [40, 41.5], [46, 36.5], [49, 30]]) { g.p([[x - 1, y - 3], [x + 2, y - 3], [x + 2, y - 1], [x + 4, y - 1], [x + 4, y + 2], [x + 2, y + 2], [x + 2, y + 4], [x - 1, y + 4], [x - 1, y + 2], [x - 3, y + 2], [x - 3, y - 1], [x - 1, y - 1]], F.l); g.l(`${x + 3},${y + 1} ${x + 1},${y + 3}`, F.m, F); g.p([[x - 1, y - 1], [x + 2, y - 1], [x + 2, y + 2], [x - 1, y + 2]], D.m); } return [F, D, P.green]; } });

/* Basilisk hatchling: the hat with a brim. You were told to wear it; this seemed fairer */
const STRAW = pal('#f9e8b0', '#e8c878', '#c59b50', '#8f6b38', '#483322');
give('cinder_basilisk', { cut: ['18,0 48,0 48,14 18,14'], front: g => { const F = STRAW, R = P.blue; g.p('19,16 20,7 25,2 33,1 41,2 46,7 47,16', F.m); g.p('19,16 20,7 25,2 33,1 28,7 27,16', F.l, F); g.p('41,2 46,7 47,16 41,16', F.d, F); g.l('24,8 30,5|33,9 40,6|29,11 35,9', F.d, F); g.p('19,12 28,14 38,14 47,12 48,17 38,18 28,18 18,17', R.m); g.p('19,12 28,14 28,18 18,17', R.l, R); g.p('41,13 47,12 48,17 41,18', R.d, R);
  g.p('4,20 16,16 32,17.4 49,16 61,20 59,24 46,21 33,22 20,21 7,24', F.m); g.p('4,20 16,16 30,17 22,19 7,24', F.l, F); g.p('49,16 61,20 59,24 46,21', F.d, F); g.l('10,20 18,18|24,20 32,20|37,20 44,19|51,19 57,21', F.d, F); g.l('3,21 1,23|6,24 5,26|60,24 62,26', F.m); return [F, R]; } });

/* Firebird: a fire bucket, kept full, kept near */
give('firebird', { front: g => { const F = P.leather, W2 = P.water; g.l('46,44 48,37 54,34 60,37 62,44|47,44 49,38 54,35 59,38 61,44', P.rope.m); g.p('45,44 63,44 60,61 48,61', F.m); g.p('45,44 51,44 52,61 48,61', F.l, F); g.p('59,44 63,44 60,61 56,61', F.d, F); g.e(54, 44.6, 9, 2.6, F.x); g.e(54, 45, 7.6, 1.7, W2.m); g.l('48,45 52,45', W2.l); g.l('51,47 52,60', '#e2d5b8', F); g.l('46,51 62,51|47,57 61,57', F.x, F); return [F, P.rope, W2]; } });

/* Unicorn: an apple. It hasn't worked out how to get it off, and you're not to laugh */
give('twilight_unicorn', { front: g => { const F = P.red; g.oy = 2; g.p('32,19 34,15 38,15 40,16 43,14 47,16 48,21 46,26 42,28 39,27 36,28 33,25', F.m); g.p('32,19 34,15 38,15 36,20 36,28 33,25', F.l, F); g.p('48,21 46,26 42,28 40,27 44,22', F.d, F); g.p('48,16 45,18 46,20 44,22 47,24 49,22', '#f4e6c4'); g.p('40,15 43,10 48,10 46,14', P.green.m); g.l('41,14 46,11', P.green.l); g.l('34,18 33,21', F.h, F); return [F, P.green]; }, over: ['36,10 42,10 42,18 37,18'] });

/* Griffin: a scarf for two. The other end is for whoever is watching from the ridge */
give('griffin', { front: g => { const F = P.teal, L = P.wool; g.ox = -1.5; const str = (q, n = 5) => { for (const l of q) { g.l(l, L.l, F); } }; g.band('50,38 57,41 61,35 58,29 53,31 52,36', [6, 6, 5.6, 5.6, 5.4, 5], F.d); str(['55,37 54,43', '58,38 63,40', '58,34 63,33', '56,27 57,32']);
  g.p('28,43 37,45 36,59 26,57', F.m); g.p('28,43 32,44 31,58 26,57', F.l, F); str(['28,47 36,49', '28,48 36,50', '27,53 36,55']); g.l('27,58 27,60|30,58 30,61|33,59 33,61|35,59 35,61', L.m); g.p('24,35 33,40 43,40 51,33 54,39 45,46 33,47 23,42', F.m); g.p('24,35 33,40 36,40 33,44 23,40', F.l, F); g.p('43,40 51,33 54,39 45,46', F.d, F); str(['28,37 27,44', '29,38 28,45', '37,40 37,47', '38,40 38,47', '46,38 48,44', '47,37 49,43']); return [F, L]; } });

/* Phoenix chick: a jumper. This is the fifth */
give('phoenix_hen', { front: g => { const F = P.blue, S = '#5a3a2c'; g.p('22,33 28,35 41,34 48,31 50,37 49,47 44,54 33,57 24,55 18,47 18,38', F.m); g.p('22,33 28,35 25,42 25,55 24,55 18,47 18,38', F.l, F); g.p('48,31 50,37 49,47 44,54 38,56 43,46 45,34', F.d, F); for (const [x, y] of [[27, 40], [32, 39], [37, 40], [42, 38], [29, 45], [34, 44], [39, 45], [27, 50], [32, 50], [37, 50]]) g.l(`${x},${y} ${x + 1},${y + 1} ${x + 2},${y}`, F.d, F);
  g.p('21,31 29,34 41,33 48,29 50,34 41,38 29,39 20,36', F.l); g.p('41,33 48,29 50,34 41,38', F.m, F); g.l('24,33 23,37|28,35 28,38|33,35 33,38|38,34 38,38|43,33 44,36', F.d, F); g.p('19,48 25,54 33,56 43,53 48,47 50,49 45,57 33,60 23,58 17,51', F.l); g.p('38,55 43,53 48,47 50,49 45,57 38,59', F.m, F); g.l('22,52 20,54|27,56 26,58|33,57 33,59|39,55 40,58', F.d, F);
  g.p('19,41 23,40 25,43 23,46 20,46', S); g.p('20,42 22,41 24,43 22,45 21,45', null); g.p('38,46 42,45 44,49 41,52 37,50', S); g.p('39,47 42,46 42,49 40,51 38,49', null); return [F]; } });

/* Sphinx cub: a slate to work it out on */
give('sphinx_cub', { front: g => { const F = P.wood, S = '#3c4450', C = '#ece6d8'; g.l('10,42 20,36 30,38|24,41 30,38', P.rope.m); g.p('6,43 25,39 29,57 10,61', F.m); g.p('6,43 25,39 26,41 9,45 12,60 10,61', F.l, F); g.p('9,45 24,42 27,56 12,59', S); g.l('13,49 15,46 17,48 20,47 21,45 23,48 22,52 18,54 14,52 13,49', C, [S]); g.t('16,50 20,49 18,51', C, [S]); g.l('15,56 18,55|20,55 23,54', '#a9a89f', [S]); g.p('25,55 28,54 28,56 25,57', C); return [F, P.rope]; } });

/* Thunderbird: a sheep on wheels, for between sheep */
give('thunderbird', { front: g => { const F = P.wool, D = P.wood; g.l('44,59 40,57 37,60', P.rope.m); g.p('44,55 62,55 62,58 44,58', D.m); g.l('44,55 61,55', D.l, D); g.p('48,51 50,51 50,55 48,55', K); g.p('57,51 59,51 59,55 57,55', K); g.p('44,48 45,44 48,42 51,40 55,42 58,41 61,45 61,50 58,53 54,52 50,53 46,52', F.l); g.p('61,45 61,50 58,53 54,52 50,53 47,52 55,49', F.m, F); g.l('49,45 51,47 53,45|54,48 56,46', F.d, F); g.p('56,41 60,40 63,43 63,47 60,49 57,46', '#3b3438'); g.p('55,41 58,41 57,44 54,44', '#574c50'); g.t('60,43', W); g.e(48, 60, 2.6, 2.6, D.m); g.e(58, 60, 2.6, 2.6, D.m); g.t('48,60 58,60', D.x); return [F, D, P.rope]; } });

/* Star stag: saddlebags and a bedroll; it goes the long way round, by the dark side of the hill */
give('star_stag', { front: g => { const F = P.hide, R = P.maple, S = P.leather; g.p('8,20 25,18 28,21 28,25 25,28 9,29 6,26 6,22', R.m); g.p('8,20 25,18 27,20 9,23 6,25 6,22', R.l, R); g.p('9,29 25,28 28,25 28,23 10,26', R.d, R); g.e(8, 24.5, 3, 4.2, R.d); g.l('8,23 9,25 7,26 6,23 9,21', R.x, R); g.p('13,19 15,19 15,29 13,29', S.d); g.p('22,18 24,18 24,29 22,29', S.d);
  g.p('10,30 26,29 27,43 23,46 12,46 9,43', F.m); g.p('10,30 16,30 15,46 12,46 9,43', F.l, F); g.p('23,29 26,29 27,43 23,46 21,46 23,40', F.d, F); g.p('9,29 27,28 27,35 19,39 9,36', S.m); g.p('9,29 18,28.5 16,37 9,36', S.l, S); g.p('17,37 20,37 20,42 17,42', S.x); g.p('17,38 20,38 20,40 17,40', P.iron.l); return [F, R, S, P.iron]; } });

/* Kraken calf: a boat of its own, the size boats look to it */
give('kraken_calf', { big: true, front: g => { const F = P.wood, L = P.linen; g.ox = 1; g.p('9,9 11,9 11,28 9,28', F.d); g.p('8,10 8,24 0,24 2,16', L.m); g.p('12,10 21,17 22,24 12,24', L.l); g.p('17,14 21,17 22,24 17,24', L.m, L); g.p('14,17 17,17 17,21 14,21', P.blue.m); g.l('13,16 18,16', L.d, L); g.p('0,26 22,26 19,32 15,34 4,34 1,31', F.m); g.p('0,26 22,26 21,28 1,28', F.l, F); g.p('13,30 20,30 18,33 15,34 12,34', F.d, F); g.p('9,6 9,9 15,8 13,7 15,5', P.red.m); return [F, L, P.red, P.blue]; } });

/* Sun phoenix: a party hat. It is its birthday again */
give('sun_phoenix', { flies: true, cut: ['28,0 47,0 47,8 28,8'], thread: g => g.l('30,13 31,18 33,23|46,12 46,18 44,22', '#8a5a34'), front: g => { const F = P.blue, L = P.linen; g.p('35,4 39,3 48,12 45,14.6 38,16 31,16 28,14', F.m); g.p('35,4 37,3.6 35,16 31,16 28,14', F.l, F); g.p('39,3 48,12 45,14.6 42,15 38,6', F.d, F); g.p('33,7 40,5 43,8 31,11', L.l, F); g.p('29,13 46,10 48,12 45,14.6 38,16 31,16 28,14', L.l, F); g.p('39,11.4 46,10 48,12 45,14.6 39,16', L.m, F); g.p('34,1 39,1 40,4 37,6 33,4', P.red.m); g.p('34,1 36,1 36,4 34,4', P.red.l, P.red); return [F, L, P.red]; } });

/* Celestial unicorn: the rosette from the Saltmere show. It came third */
give('celestial_unicorn', { front: g => { const F = P.green, L = P.linen; g.p('38,42 43,43 41,52 38,49 34,51', F.d); g.p('43,43 48,41 51,50 47,49 45,52', F.m); g.p('44,43 46,43 48,49 47,49', F.l, F); for (let i = 0; i < 12; i++) { const f = loc(43, 37, i * 30); g.poly(f([[0, 0], [7, -2.4], [8, 0], [7, 2.4]]), i % 2 ? F.m : i > 5 && i < 11 ? F.h : F.l); }
  g.e(43, 37, 4.6, 4.6, F.d); g.e(43, 37, 3.6, 3.6, L.l); g.p('44,33 47,36 45,41 42,41', L.m, L); g.p('42,35 45,35 45,38 42,38', P.orange.m); return [F, L, P.orange]; } });

/* Eclipse roc: a neckerchief, cut from the mainsail of the Second Best */
give('eclipse_roc', { big: true, front: g => { const F = P.linen, S = P.rope; g.p('54,37 61,31 63,35 58,41', F.m); g.p('56,41 63,42 62,48 56,45', F.d); g.p('5,38 17,42 32,45 46,42 57,36 59,42 48,52 34,61 31,61 17,52 5,44', F.l); g.p('32,45 46,42 57,36 59,42 48,52 34,61 32,61', F.m, F); g.l('5,41 17,45 32,48 46,45 58,39', S.d, F); g.l('54,42 46,47 38,49|54,45 45,51 36,54|11,45 20,50 26,52', F.d, F); g.p('40,46 32,50 25,51 33,57 44,53 53,45 55,40', F.m, F); g.l('54,42 46,47 38,49|54,45 45,51 36,54', F.d, F); g.p('17,46 24,48 23,54 18,51', P.blue.m); g.l('16,46 24,48 23,55', '#f6eeda', F); g.t('9,41 14,44 20,46 27,47', F.x); return [F, S, P.blue]; },
  over: ['3,27 23,28 23,36 3,38', '20,22 29,26 37,37 38,26 52,29 45,35 38,38 34,38 22,42'] });
})();
