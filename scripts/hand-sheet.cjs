/* A contact sheet of hand-drawn art without a browser: node scripts/hand-sheet.cjs out.png [scale=4] [per row=8] id ...
   (or @creature, @item, @node, @icon, @emblem for every one of a kind, emblem:<skill>, tall:<tree>, a pic's key; js/hand_*.js only). Each cell shows the drawing at the
   scale on the page's near-white card and, beside it, at 1x and at half size on the dark board. */
const fs = require('fs'), path = require('path'), zlib = require('zlib'), root = path.join(__dirname, '..'), args = process.argv.slice(2), out = args.shift();
const nums = []; while (args.length && /^\d+$/.test(args[0])) nums.push(+args.shift()); const S = nums[0] || 4, per = nums[1] || 8;
const mix = (a, b, t) => { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), p = h(a), q = h(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const reg = () => ({ front: {}, side: {} }), A = { Spr() {}, mix, SKIN: [], WORK_POSTURE: null, VIEWS: reg(), BIG_VIEWS: reg(), ITEM_BIG: {}, NODE_BIG: {}, ICONS2: {}, EMBLEM2: {} };
global.window = { DQ: { pixelArt: A, data: { ITEMS: {}, MON: {} } } }; const bad = [];
for (const f of fs.readdirSync(path.join(root, 'js')).filter(f => /^hand_.*\.js$/.test(f)).sort((a, b) => (a === 'hand_kit.js' ? -1 : b === 'hand_kit.js' ? 1 : a < b ? -1 : 1))) try { new Function('window', fs.readFileSync(path.join(root, 'js', f), 'utf8'))(global.window); } catch (e) { bad.push(f + ': ' + e.message); }
if (bad.length) console.error('did not load: ' + bad.join('; ')); const H = A.HANDMADE, list = [];
const pics = H.made && H.made.pic || {}; for (const k in pics) pics[k].G = pics[k];
const add = (id, kind) => { const got = []; if (pics[id]) got.push([id, pics[id]]); if (/^tall:/.test(id) && H.TALL && H.TALL[id.slice(5)]) got.push([id, { G: H.TALL[id.slice(5)] }]); if ((!kind || kind === 'emblem') && A.EMBLEM2[id] && kind === 'emblem' || (/^emblem:/.test(id) && A.EMBLEM2[id.slice(7)])) got.push([id, A.EMBLEM2[id.replace('emblem:', '')]]); if (!kind || kind === 'creature') for (const v of ['front', 'side']) if (A.VIEWS[v][id]) got.push([id + ' ' + v, A.VIEWS[v][id]]); if ((!kind || kind === 'item') && A.ITEM_BIG[id]) got.push([id, A.ITEM_BIG[id]]); if ((!kind || kind === 'node') && A.NODE_BIG[id]) got.push([id, A.NODE_BIG[id]]); if ((!kind || kind === 'icon') && A.ICONS2[id]) got.push([id, A.ICONS2[id]]); if (!got.length) console.error('not drawn by hand: ' + id); list.push(...got); };
for (const a of args) if (a[0] === '@') { const k = a.slice(1); for (const id of H.drawn[k] || []) add(id, k); } else add(a);
if (!list.length) process.exit(1);
const hex = c => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
/* a drawing wider than 64 (a tall tree, 192 x 300) goes at the biggest whole scale that fits the cell, at least 1x; a row is as high as its tallest */
const made = list.map(([name, f]) => { try { return f.G(); } catch (e) { console.error(name + ': ' + e.message); return null; } }), side = Math.max(64 * S, ...made.map(g => g ? g.w : 0)), fit = g => Math.max(1, Math.floor(side / g.w)), rows = Math.ceil(list.length / per);
const high = [...Array(rows)].map((_, r) => Math.max(64 * S, ...made.slice(r * per, r * per + per).map(g => g ? g.h * fit(g) : 0))), top = high.map((_, r) => high.slice(0, r).reduce((a, h) => a + h + 12, 0));
const cw = side + 76, W = cw * Math.min(per, list.length), Hh = high.reduce((a, h) => a + h + 12, 0), px = Buffer.alloc(W * Hh * 3);
const box = (x, y, w, h, c) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < W && j < Hh) { const o = (j * W + i) * 3; px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; } };
box(0, 0, W, Hh, [207, 211, 212]);
list.forEach(([name], n) => { const r = Math.floor(n / per), x0 = (n % per) * cw, y0 = top[r], ch = high[r], g = made[n]; if (!g) return;
  box(x0 + 3, y0 + 3, side + 4, ch + 4, [251, 251, 249]); box(x0 + side + 8, y0 + 3, 66, ch + 4, [70, 76, 84]); const k = fit(g), sm = g.w > 64 ? 64 / g.w : 1, lw = Math.round(g.w * sm), lh = Math.round(g.h * sm), put = (d, w, h, ox, oy, z) => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[y * w + x]) box(ox + x * z, oy + y * z, z, z, hex(d[y * w + x])); };
  for (const c of new Set(g.d)) if (c && !/^#[0-9a-f]{6}$/.test(c)) { console.error(name + ': not a #rrggbb colour: ' + c); return; }
  put(g.d, g.w, g.h, x0 + 5, y0 + 5, k); put(sm === 1 ? g.d : H.enlarge(g.d, g.w, g.h, lw, lh), lw, lh, x0 + side + 9, y0 + 5, 1); put(H.enlarge(g.d, g.w, g.h, lw / 2, lh / 2), lw / 2, lh / 2, x0 + side + 9, y0 + Math.max(74, lh + 10), 1); });
const crc = (() => { const t = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return b => { let c = ~0; for (const v of b) c = t[(c ^ v) & 255] ^ (c >>> 8); return ~c >>> 0; }; })();
const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); };
const head = Buffer.alloc(13); head.writeUInt32BE(W, 0); head.writeUInt32BE(Hh, 4); head[8] = 8; head[9] = 2; const raw = Buffer.alloc((W * 3 + 1) * Hh); for (let y = 0; y < Hh; y++) px.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3);
fs.writeFileSync(out, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))])); console.log(list.map((l, i) => (i % per === 0 ? '\n' : '') + l[0]).join(', ').trim() + '\n' + out + ' ' + W + ' x ' + Hh);
