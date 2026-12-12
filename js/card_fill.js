/* Idlewick: hunting quarry cards fill their picture (owner, 7 Dec 2026: "Fill the card"). The quarry's drawing keeps
   its real size inside its canvas, so a grouse was a speck in the middle of a 64 px card. On a hunting card the
   drawing is cropped to the animal and shown at the largest whole-number scale that fits the card's 64 px picture,
   drawn at that scale's detail (A.creatureFineUrl), so one art pixel is still one design px. The scene beside the
   hero keeps real sizes (docs/real-scale.md); only the catalogue card changes. Loaded after pixel_runtime.js. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, UI = Q && Q.ui; if (!A || !UI || !A.creatureFineUrl) return;
const BOX = 64, MAXK = 6, cache = new Map(), pending = new Map();
const load = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
/* the drawing's opaque box in logical pixels, read from its plain (1x) picture */
const boxOf = async (id, view) => { const u = A.creatureFineUrl(id, view, 1, true); if (!u) return null; const im = await load(u);
  const lg = (A.logicalOf && A.logicalOf(u)) || [im.naturalWidth, im.naturalHeight], f = im.naturalWidth / lg[0];
  const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
  for (let y = 0; y < c.height; y++) for (let i = 0; i < c.width; i++) if (d[(y * c.width + i) * 4 + 3] > 0) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null; return { x: Math.floor(x0 / f), y: Math.floor(y0 / f), w: Math.ceil((x1 + 1) / f) - Math.floor(x0 / f), h: Math.ceil((y1 + 1) / f) - Math.floor(y0 / f) }; };
/* a data URL of the cropped animal at k times the detail, and its size in design px */
const filled = (id, view) => { const key = id + ':' + view; if (cache.has(key)) return Promise.resolve(cache.get(key)); if (pending.has(key)) return pending.get(key);
  const p = (async () => { const b = await boxOf(id, view); if (!b) return null; const k = Math.max(1, Math.min(MAXK, Math.floor(BOX / Math.max(b.w, b.h))));
    const u = A.creatureFineUrl(id, view, k, true); if (!u) return null; const im = await load(u), lg = (A.logicalOf && A.logicalOf(u)) || [im.naturalWidth, im.naturalHeight], f = im.naturalWidth / lg[0];
    const c = document.createElement('canvas'); c.width = b.w * f; c.height = b.h * f; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.drawImage(im, b.x * f, b.y * f, b.w * f, b.h * f, 0, 0, c.width, c.height);
    const out = { src: c.toDataURL(), w: b.w * k, h: b.h * k }; cache.set(key, out); return out; })().catch(() => null).finally(() => pending.delete(key));
  pending.set(key, p); return p; };
const fill = () => { for (const im of document.querySelectorAll('#view .illustrated-card[data-a="hunt"] .choice-art img[data-cre]')) {
  const id = im.dataset.cre, view = im.dataset.view || 'front';
  filled(id, view).then(r => { if (!r || !im.isConnected) return; const n = document.createElement('img'); n.className = 'card-fill'; n.src = r.src; n.alt = im.alt; n.draggable = false;
    n.style.setProperty('width', r.w + 'px', 'important'); n.style.setProperty('height', r.h + 'px', 'important'); n.style.objectFit = 'none'; im.replaceWith(n); /* beats the catalogue's 80 x 64 picture rule, which stretched it (sweep, 12 Dec 2026) */ }); } };
const r0 = UI.render; if (r0) UI.render = (...a) => { const r = r0(...a); try { fill(); } catch (e) { /* the card keeps its plain drawing */ } return r; };
Q.cardFill = { filled, BOX };
})();
