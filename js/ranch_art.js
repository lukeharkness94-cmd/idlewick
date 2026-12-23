/* The ranch (Nov 2026): the Beastmastery page's pens, drawn by hand (js/hand_places_2.js, A.HANDMADE.PENS). Each owned
   beast lives in a pen: fenced grass with a hut roofed in the beast's own colour, a hay bale, a water trough and a log to
   train over. A pen is two images, 96 x 64 logical pixels each: the back (ground, hut, props, back fence) and the front
   fence, so the beast can stand between them. */
(() => {
const Q = window.DQ, A = Q.pixelArt; if (!A || !A.url) return;
const H = () => A.HANDMADE, PW = 96, PH = 64, mix = A.mix;
/* a roof's tones out of the beast's colour, a little browner than the beast */
const roof = c => { const m = mix(c, '#5a3a22', .28); return { l: mix(m, '#f0dcae', .24), m, d: mix(m, '#2c1c22', .32), x: mix(m, '#1e1216', .62) }; };
const url = (key, k, g) => !H() || !H().PENS ? '' : k > 1 && A.fineUrl ? A.fineUrl(key, A.fineK ? A.fineK(k) : k, () => H().sprOf(g(), PW, PH)) : A.url(key, () => H().sprOf(g(), PW, PH));
A.penBackUrl = (id, col = '#a08060', k = 2) => url('pen:b:' + col, k, () => H().PENS.back(roof(col)));
A.penFrontUrl = (k = 2) => url('pen:f', k, () => H().PENS.front());
A.PEN_W = PW; A.PEN_H = PH;
})();
