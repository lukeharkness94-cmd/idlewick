/* Idlewick pixel art: the last word on every hand-drawn picture (owner, 23 Dec 2026). The drawings register as they load
   (js/hand_kit.js); files that load after them still wrap A.itemSprite or fill A.ITEM_BIG with older art, so this file,
   the last of the art, puts the hand-drawn ones back on top: the 64 x 64 for cards, and the same drawing halved for the
   small slots in place of a separate 16 x 16 sprite (32 px is an exact half). It also gives the kinds that have no
   register of their own (H.pic: decor, fittings, plots, eggs, empty pages) and the tall trees their place. */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H || !H.made || !A.itemSprite) return; const M = H.made, pics = M.pic || {};
if (A.ITEM_BIG) for (const id in M.item) A.ITEM_BIG[id] = M.item[id]; if (A.NODE_BIG) for (const k in M.node) A.NODE_BIG[k] = M.node[k];
/* a drawing at a logical size, made once each */
const made = new Map(), at = (key, draw, w = 64, h = 64, lw = w, lh = h) => { const k = key + '@' + lw; let f = made.get(k); if (!f) { f = H.spr(draw, w, h, lw, lh); made.set(k, f); } return f; };
const url = (key, k, f) => (k > 1 && A.fineUrl && (!A.fineK || A.fineK(k) > 1) ? A.fineUrl(key, A.fineK ? A.fineK(k) : k, f) : A.url(key, f));

/* small slots: the 64 x 64 at a logical 16 */
const item0 = A.itemSprite; A.itemSprite = id => { const f = M.item[id]; return f ? at('item:' + id, f.G, 64, 64, 16, 16)() : item0(id); };

/* a creature asked for as one picture (the hearth's baskets, a quest's objective) is its front view */
const one0 = A.creatureSprite, oneUrl0 = A.creatureUrl, frontOf = id => { const f = A.VIEWS && A.VIEWS.front[id]; return f && f.hand ? f : null; };
if (one0) { A.creatureSprite = id => { const f = frontOf(id); return f ? f() : one0(id); }; A.creatureUrl = id => { const f = frontOf(id); return f ? A.url('creature:hand:' + id, f) : oneUrl0(id); }; }

/* the Fishing list and the guide show the catch itself; a combat move is shown as it was drawn */
const fish0 = A.fishPortrait; if (fish0) A.fishPortrait = id => { const f = M.item['raw_' + id] || M.item[id]; return f ? f() : fish0(id); };
const art0 = A.artBigUrl; if (art0) A.artBigUrl = (style, id) => { const f = M.node['art:' + style + ':' + id]; return f ? A.url('artbig:' + style + ':' + id, f) : art0(style, id); };

/* trees as tall as they stand, for the woodcutting scene */
const tall0 = A.treeTallUrl; A.treeTallUrl = id => { const d = H.TALL && H.TALL[id]; return d ? url('treetall:' + id, 3, at('tall:' + id, d, 192, 300, 64, 100)) : tall0 && tall0(id); };

/* the cottage: decor and fittings stand in a 16 x 16 place and are shown at 3x, 4x and 6x */
const decor0 = A.decorSprite, decorUrl0 = A.decorUrl; if (decor0) {
  A.decorSprite = id => { const d = pics['decor:' + id]; return d ? at('decor:' + id, d, 64, 64, 16, 16)() : decor0(id); };
  A.decorUrl = (id, k = 1) => { const d = pics['decor:' + id]; return d ? url('decor:' + id, k, at('decor:' + id, d, 64, 64, 16, 16)) : decorUrl0(id, k); }; }
const furn0 = A.furnSprite; if (furn0) A.furnSprite = (id, ic) => { const d = pics['furn:' + id]; return d ? at('furn:' + id, d, 64, 64, 16, 16)() : furn0(id, ic); };

/* plots: soil, sprout, young, ready */
const plant0 = A.plantBigUrl, plantOf = (st, crop) => pics[!crop ? (st < 0 && pics['plant:spade'] ? 'plant:spade' : 'plant:empty') : st < 1 ? 'plant:soil' : 'plant:' + crop + ':' + Math.min(3, st | 0)];
if (plant0) A.plantBigUrl = (st, crop) => { const d = plantOf(st, crop), key = 'plantbig:' + (crop ? Math.max(0, Math.min(3, st | 0)) + ':' + crop : st < 0 ? 'spade' : 'empty'); return d ? A.url(key, at(key, d)) : plant0(st, crop); };

/* eggs, one each */
const egg0 = Q.eggUrl; if (egg0) Q.eggUrl = (id, k = 1) => { const d = pics['egg:' + id]; return d ? url('egg:' + id, k, at('egg:' + id, d, 64, 64, 16, 16)) : egg0(id, k); };

/* empty pages, 72 px in the panel and 144 on a whole page: 24 logical */
const empty0 = Q.emptyArt; if (empty0) Q.emptyArt = (kind, box = 72, alt = '') => { const d = pics['empty:' + kind]; if (!d) return empty0(kind, box, alt); const k = Math.max(1, Math.floor(box / 24)); return A.img(url('empty:' + kind, k, at('empty:' + kind, d, 64, 64, 24, 24)), 24, 24, box, 'empty-art', alt); };
})();
/* a weapon with an element on it (js/attune.js) shows it in every picture of it: the plain drawing with the element laid
   on (js/hand_magic_1.js H.withElement), kept under a name of its own so a change of element is a change of picture */
(() => {
const Q = window.DQ, A = Q && Q.pixelArt, H = A && A.HANDMADE; if (!H || !H.withElement || !A.itemUrl || !A.ITEM_BIG) return;
const worn = (id, as) => { const els = as || (Q.elementsOn && id ? Q.S && Q.elementsOn(id) : null), f = els && els.length ? A.ITEM_BIG[id] : null; if (!f || !f.G) return id;
  const k = id + '~' + els.join('.'); if (!H.made.item[k]) { const list = els.slice(), b = Q.attuneKey ? Q.attuneKey(id) : id; A.ITEM_BIG[k] = H.made.item[k] = H.spr(() => H.withElement(f.G(), b, list)); } return k; };
for (const [o, n] of [[A, 'itemUrl'], [A, 'itemBigUrl'], [Q, 'itemFineUrl']]) { const f0 = o[n]; if (f0) o[n] = (id, ...a) => f0(worn(id), ...a); }
/* the bench's picture: the weapon as it would look with these on */
A.withElements = (id, els) => worn(id, els);
})();
