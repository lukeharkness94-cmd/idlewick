/* Idlewick: decor (owner, 4 Dec 2026: decorating split in two). The cottage's tiered pieces are its Fittings, each a
   permanent stat bonus (js/data2.js D.ROOMS). Decor is the other half and is only for looks: every room has six spots
   (three on the shelf, three on the floor), a catalogue of 42 pieces (six themed to each room, any piece in any spot)
   is bought once for coins and then placed, moved, swapped and taken down freely. No stats, no XP, no unlocks, never
   an inventory item. Each piece is a 16 x 16 drawing in the house's own style (the fittings' painter and palette).
   Saved in S.decor = { owned: { id: true }, rooms: { roomId: [id | null x 6] } }; a purchase spends and saves together
   or not at all. Nothing here runs in a forecast or a simulation. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui || (DQ.ui = {}), S = () => DQ.S, A = DQ.pixelArt;
const esc = DQ.esc || (s => String(s)), fmt = DQ.fmt || (n => String(n));

/* ---------- the catalogue ---------- */
const P = (id, room, name, price, line) => ({ id, room, name, price, line });
D.DECOR_LIST = [
  P('braided_rug', 'parlour', 'Braided rug', 400, 'Three colours of wool, plaited over a long winter.'),
  P('mantel_clock', 'parlour', 'Mantel clock', 1800, 'It runs four minutes fast.'),
  P('fern_pot', 'parlour', 'Potted fern', 300, 'You water it when you remember. It’s doing well on that.'),
  P('hill_painting', 'parlour', 'Painting of a hill', 900, 'The painter says it’s Withy Green. The church is on the wrong side.'),
  P('reading_lamp', 'parlour', 'Reading lamp', 650, 'Good for reading by. There’s a scorch mark on the shade.'),
  P('footstool', 'parlour', 'Footstool', 500, 'For feet. The cat has other ideas.'),
  P('copper_pans', 'kitchen', 'Copper pan rack', 1200, 'Copper, polished on Saturdays. You use the iron one.'),
  P('bread_bin', 'kitchen', 'Bread bin', 350, 'There’s half a loaf in there from before you moved in.'),
  P('onion_string', 'kitchen', 'String of onions', 250, 'Take from the bottom.'),
  P('teapot', 'kitchen', 'Teapot and cosy', 450, 'The cosy was knitted for a bigger pot.'),
  P('egg_basket', 'kitchen', 'Egg basket', 300, 'Three eggs. One of them’s wooden.'),
  P('cheese_dome', 'kitchen', 'Cheese under glass', 1500, 'The good cheese, under a glass lid.'),
  P('cat_bed', 'bedroom', 'Cat bed', 750, 'It came with a cat in it.'),
  P('washstand', 'bedroom', 'Washstand', 800, 'A jug and a bowl. The jug has a chip you turn to the wall.'),
  P('patch_quilt', 'bedroom', 'Quilt on a rail', 1100, 'Twelve patches and one sock.'),
  P('candlestick', 'bedroom', 'Bedside candle', 250, 'Burned down as far as chapter nine.'),
  P('slippers', 'bedroom', 'Pair of slippers', 300, 'The left one’s been resoled.'),
  P('mirror', 'bedroom', 'Standing mirror', 2200, 'It has one bad corner. Stand to the left.'),
  P('nail_jars', 'workshop', 'Jars of nails', 350, 'Sorted by size, by somebody else.'),
  P('sawhorse', 'workshop', 'Sawhorse', 500, 'A plank goes on it. Usually it’s your coat.'),
  P('plans', 'workshop', 'Plans on an easel', 600, 'A plan for a shed. There aren’t any measurements on it.'),
  P('oil_lantern', 'workshop', 'Oil lantern', 700, 'It’s behind the door, where you’ll kick it.'),
  P('wood_stack', 'workshop', 'Offcut pile', 250, 'Too short to use and too nice to burn.'),
  P('grindstone', 'workshop', 'Grindstone', 1600, 'A good wide wheel. Keep your fingers up.'),
  P('scarecrow', 'garden', 'Little scarecrow', 900, 'Knee-high, with a scarf. The crows sit on it.'),
  P('watering_can', 'garden', 'Watering can', 300, 'It pours from the spout, and since Tuesday from the bottom.'),
  P('bird_bath', 'garden', 'Bird bath', 1400, 'One sparrow has moved in and won’t share.'),
  P('sunflower_pot', 'garden', 'Potted sunflower', 450, 'It leans towards the window, so you turn it on Sundays.'),
  P('wheelbarrow', 'garden', 'Wheelbarrow', 800, 'One wheel. You can hear it from the lane.'),
  P('garden_gnome', 'garden', 'Stone gnome', 2500, 'He’s fishing. There isn’t a pond.'),
  P('boot_rack', 'quarters', 'Boot rack', 400, 'Two and a half pairs.'),
  P('card_table', 'quarters', 'Card table', 1000, 'There are five aces in the pack, and everybody knows which one it is.'),
  P('laundry_basket', 'quarters', 'Laundry basket', 300, 'Always exactly full.'),
  P('kettle_brazier', 'quarters', 'Kettle on a brazier', 950, 'It takes twenty minutes. Put it on before you need it.'),
  P('coat_pegs', 'quarters', 'Coat pegs', 350, 'A hat, a scarf and a coat that’s been there since the housewarming.'),
  P('tin_bath', 'quarters', 'Tin bath', 1300, 'Baths on Fridays, oldest first.'),
  P('suit_armour', 'trophy', 'Suit of armour', 5000, 'You’ve looked inside.'),
  P('globe', 'trophy', 'Globe', 3200, 'Withy Green is very big on it. The man who made it is from there.'),
  P('crossed_swords', 'trophy', 'Crossed swords', 2800, 'Blunt. It’s for parades.'),
  P('velvet_rope', 'trophy', 'Velvet rope', 1200, 'Two brass posts and a red rope, from an auction.'),
  P('gold_cup', 'trophy', 'Participation cup', 4000, 'Engraved: “Took part.”'),
  P('mounted_fish', 'trophy', 'Mounted fish', 2000, 'It was bigger on the day.')
];
D.DECOR = {}; for (const p of D.DECOR_LIST) D.DECOR[p.id] = p;

/* ---------- the rooms' spots: one table, in room-picture pixels (144 x 48). Fittings stand at FIT; no two boxes touch. ---------- */
const RW = 144, RH = 48, BOX = 16, SHELF_Y = 6, FLOOR_Y = 26;
D.DECOR_SLOTS = [
  { x: 16, y: SHELF_Y, name: 'Shelf, left' }, { x: 64, y: SHELF_Y, name: 'Shelf, middle' }, { x: 112, y: SHELF_Y, name: 'Shelf, right' },
  { x: 4, y: FLOOR_Y, name: 'Floor, left' }, { x: 52, y: FLOOR_Y, name: 'Floor, middle' }, { x: 100, y: FLOOR_Y, name: 'Floor, right' }
];
D.DECOR_FIT = [{ x: 28, y: FLOOR_Y }, { x: 76, y: FLOOR_Y }, { x: 124, y: FLOOR_Y }];
D.DECOR_ROOM = { w: RW, h: RH, box: BOX };
const NSLOT = D.DECOR_SLOTS.length;

/* ---------- drawings (16 x 16; light from the top left, each outlined in its material's darkest colour) ---------- */
const ART = A && A.Spr && (() => {
  const { ramp, sphere } = A, rp = (c, o) => ramp(c, o);
  const blob = (s, cx, cy, rx, ry, r, o = {}) => { for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    const nx = (x + .5 - cx) / rx, ny = (y + .5 - cy) / ry; if (nx * nx + ny * ny > 1) continue; o.flat ? s.dot(x, y, r) : s.tone(x, y, r, sphere(nx, ny)); } };
  const W = rp('#9b6a3e'), WL = rp('#c08a52'), WD = rp('#6a4428'), IRON = ramp('#8a929c', { gl: .7 }), STONE = rp('#8a8580'), BRASS = ramp('#e6b84a', { gl: .78 }), LINEN = rp('#efe6d0'),
    LEAF = rp('#6ea846'), LEAF2 = rp('#4e8a3a'), SOIL = rp('#7b5a3c'), POT = rp('#b8603a'), COPPER = ramp('#c8743c', { gl: .75 }), GLASS = rp('#b8d8e4'), BLUE = rp('#3f6fb0'), RED = rp('#a8483a'),
    WICKER = rp('#c8a060'), TIN = ramp('#a8b0b8', { gl: .75 }), INK = '#2a1c1f';
  return {
    braided_rug: s => { blob(s, 8, 12.5, 8, 3.5, BLUE, { flat: true }); blob(s, 8, 12.5, 6.2, 2.6, rp('#e6c86a'), { flat: true }); blob(s, 8, 12.5, 4.4, 1.8, RED, { flat: true }); blob(s, 8, 12.5, 2.2, .9, LINEN, { flat: true }); },
    mantel_clock: s => { s.rect(3, 6, 10, 8, W); s.poly([[3, 6], [5, 3], [11, 3], [13, 6]], WL); s.rect(2, 14, 12, 2, WD); blob(s, 8, 8.5, 3, 3, LINEN); s.fix(8, 8, INK); s.fix(8, 7, INK); s.fix(9, 8, INK); s.fix(8, 12, BRASS.base); s.fix(7, 4, BRASS.gl); },
    fern_pot: s => { for (const [x, y] of [[2, 5], [4, 2], [8, 1], [12, 2], [14, 5]]) s.line(8, 10, x, y, LEAF2); for (const [x, y] of [[3, 6], [5, 4], [8, 3], [11, 4], [13, 6], [6, 7], [10, 7]]) s.dot(x, y, LEAF);
      s.poly([[5, 11], [11, 11], [10, 16], [6, 16]], POT); s.rect(4, 10, 8, 1, POT); },
    hill_painting: s => { s.rect(1, 4, 14, 12, BRASS); s.rect(2, 5, 12, 10, rp('#a8d0e8')); s.poly([[2, 15], [2, 12], [6, 8], [10, 11], [13, 9], [14, 10], [14, 15]], LEAF); s.fix(11, 6, '#ffe08a'); s.fix(12, 6, '#ffe08a'); s.fix(6, 9, '#8ac060'); s.fix(4, 13, '#efe6d0'); },
    reading_lamp: s => { s.rect(5, 14, 6, 2, BRASS); s.line(8, 7, 8, 13, BRASS); s.poly([[4, 7], [6, 2], [10, 2], [12, 7]], rp('#e8c880')); s.fix(7, 7, '#fff2a0'); s.fix(8, 7, '#fff2a0'); s.fix(10, 8, '#c8b890'); s.fix(10, 9, '#c8b890'); },
    footstool: s => { s.rect(2, 8, 12, 4, rp('#5a8a6a')); s.fix(5, 10, '#e6c86a'); s.fix(10, 10, '#e6c86a'); s.rect(2, 12, 12, 1, WD); s.rect(3, 13, 2, 3, WD); s.rect(11, 13, 2, 3, WD); },
    copper_pans: s => { s.rect(0, 1, 1, 15, WD); s.rect(15, 1, 1, 15, WD); s.rect(0, 1, 16, 1, IRON); s.line(3, 2, 3, 4, IRON); s.line(9, 2, 9, 4, IRON); s.line(13, 2, 13, 3, IRON);
      blob(s, 3, 6.5, 1.8, 1.8, COPPER); blob(s, 8.5, 9.5, 2.6, 2.6, COPPER); blob(s, 13, 6, 1.6, 1.6, COPPER); s.line(9, 4, 9, 6, IRON); s.rect(0, 15, 3, 1, WD); s.rect(13, 15, 3, 1, WD); },
    bread_bin: s => { s.rect(2, 8, 12, 8, rp('#d8d0b8')); s.poly([[2, 8], [4, 5], [12, 5], [14, 8]], rp('#e8e0c8')); s.fix(8, 7, BRASS.base); s.fix(7, 7, BRASS.base); s.rect(5, 10, 6, 3, BLUE); s.fix(6, 11, '#efe6d0'); s.fix(8, 11, '#efe6d0'); s.fix(9, 11, '#efe6d0'); },
    onion_string: s => { s.line(8, 0, 8, 14, null, '#c8b890'); const a = rp('#d8a050'), b = rp('#a8507a'); blob(s, 6.8, 3.2, 1.9, 1.9, a); blob(s, 9.6, 5.8, 1.9, 1.9, b); blob(s, 6.6, 8.4, 1.9, 1.9, a); blob(s, 9.6, 11, 1.9, 1.9, a); blob(s, 7.2, 13.8, 1.9, 1.9, b); s.fix(7, 0, '#8ac060'); s.fix(9, 0, '#8ac060'); },
    teapot: s => { const c = rp('#c8584a'), pc = rp('#e8e0d0'); s.rect(1, 10, 1, 3, pc); s.rect(2, 9, 2, 1, pc); s.rect(2, 13, 2, 1, pc); s.poly([[12, 11], [15, 7], [16, 8], [13, 13]], pc); blob(s, 8, 11, 4.6, 4.6, c);
      for (let x = 4; x < 12; x += 2) { s.fix(x, 10, '#efe6d0'); s.fix(x + 1, 13, '#efe6d0'); } blob(s, 8, 5.4, 1.4, 1.4, LINEN); s.rect(4, 15, 8, 1, c); },
    egg_basket: s => { s.line(3, 9, 5, 4, WD); s.line(5, 4, 11, 4, WD); s.line(11, 4, 13, 9, WD); blob(s, 5.5, 9, 1.5, 1.7, LINEN); blob(s, 8, 8.4, 1.5, 1.7, W); blob(s, 10.5, 9, 1.5, 1.7, LINEN);
      s.poly([[2, 10], [14, 10], [12, 16], [4, 16]], WICKER); for (let y = 11; y < 16; y += 2) for (let x = 3 + (y % 4 === 3 ? 1 : 0); x < 13; x += 2) s.tone(x, y, WICKER, 1); },
    cheese_dome: s => { s.ell(8, 10, 6, 6, GLASS, { flat: true }); s.poly([[4, 13], [11, 13], [11, 8]], rp('#f0c840')); s.fix(9, 11, '#c89a20'); s.fix(7, 12, '#c89a20'); s.fix(10, 9, '#c89a20'); s.fix(5, 6, '#ffffff'); s.fix(4, 7, '#ffffff'); s.rect(7, 2, 2, 2, BRASS); s.rect(1, 13, 14, 3, W); },
    cat_bed: s => { const g = rp('#e89a4a'); blob(s, 8, 13, 8, 3, rp('#8a6a9a'), { flat: true }); blob(s, 8, 12.5, 6, 1.8, rp('#c8b8d8'), { flat: true }); blob(s, 8.5, 10.5, 4.6, 2.6, g); blob(s, 4.5, 9.5, 2.2, 2, g);
      s.dot(3, 7, g); s.dot(5, 7, g); s.fix(4, 10, INK); s.fix(3, 10, INK); s.fix(9, 9, '#c87a30'); s.fix(11, 10, '#c87a30'); s.line(10, 12, 13, 11, null, '#c87a30'); },
    washstand: s => { s.rect(4, 6, 6, 2, LINEN); blob(s, 12, 5, 1.8, 2.6, GLASS); s.fix(10, 3, '#e8f6ff'); s.fix(14, 5, '#8ab0c0'); s.rect(2, 8, 12, 2, WL); s.rect(3, 10, 1, 6, W); s.rect(12, 10, 1, 6, W); s.rect(3, 13, 10, 1, W); s.rect(6, 10, 3, 3, BLUE); },
    patch_quilt: s => { s.rect(1, 1, 1, 15, WD); s.rect(14, 1, 1, 15, WD); s.rect(1, 2, 14, 1, W); const c = ['#c8584a', '#3f6fb0', '#e6c86a', '#6ea846', '#8a5aa8', '#e89a4a', '#5aa0a0', '#d87a9a', '#8a6a4a', '#4e8a3a', '#b84a6a', '#6a7ac0'];
      for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) s.rect(2 + q * 4, 3 + r * 3, 4, 3, rp(c[r * 3 + q])); s.rect(10, 15, 2, 1, LINEN); s.fix(10, 14, '#c8483c'); s.fix(11, 14, '#efe6d0'); },
    candlestick: s => { s.rect(7, 6, 2, 6, LINEN); s.fix(9, 8, '#efe6d0'); s.fix(8, 3, '#ffd060'); s.fix(7, 4, '#ff8a3a'); s.fix(8, 4, '#fff2a0'); s.fix(8, 5, INK); s.rect(7, 12, 2, 2, BRASS); s.rect(4, 14, 8, 2, BRASS); s.rect(12, 12, 2, 1, BRASS); s.rect(13, 13, 1, 1, BRASS); },
    slippers: s => { const a = rp('#b0503e'), b = rp('#7e3a30'); s.rect(9, 13, 6, 3, b); s.rect(9, 12, 3, 1, LINEN); s.rect(1, 12, 6, 4, a); s.rect(1, 11, 3, 1, LINEN); s.fix(5, 13, '#e6c86a'); s.fix(13, 14, '#e6c86a'); },
    mirror: s => { s.line(5, 12, 3, 15, W); s.line(11, 12, 13, 15, W); s.ell(8, 7, 4.6, 6.6, BRASS, { flat: true }); s.ell(8, 7, 3.2, 5.2, rp('#a8cce0')); s.fix(6, 4, '#ffffff'); s.fix(7, 3, '#ffffff'); s.fix(6, 5, '#e8f6ff'); },
    nail_jars: s => { s.rect(1, 8, 4, 6, GLASS); s.rect(1, 11, 4, 3, IRON); s.rect(1, 7, 4, 1, WD); s.rect(6, 5, 4, 9, GLASS); s.rect(6, 9, 4, 5, BRASS); s.rect(6, 4, 4, 1, WD); s.rect(11, 9, 4, 5, GLASS); s.rect(11, 12, 4, 2, rp('#a85a3a')); s.rect(11, 8, 4, 1, WD); s.rect(0, 14, 16, 2, W); },
    sawhorse: s => { s.line(4, 8, 1, 15, W); s.line(5, 8, 2, 15, W); s.line(11, 8, 14, 15, W); s.line(10, 8, 13, 15, W); s.rect(3, 12, 10, 1, WD); s.rect(1, 6, 14, 2, WL); s.line(5, 5, 12, 2, IRON); s.rect(3, 4, 2, 2, WD); },
    plans: s => { s.line(4, 12, 2, 15, W); s.line(11, 12, 13, 15, W); s.line(8, 12, 8, 15, W); s.rect(2, 1, 12, 11, rp('#e8e0c8')); const k = '#3a64a8'; s.line(5, 9, 5, 6, null, k); s.line(5, 6, 8, 3, null, k); s.line(8, 3, 11, 6, null, k); s.line(11, 6, 11, 9, null, k); s.line(5, 9, 11, 9, null, k); s.fix(8, 8, k); s.fix(8, 7, k); s.fix(2, 1, '#c8483c'); s.fix(13, 1, '#c8483c'); },
    oil_lantern: s => { s.line(6, 1, 10, 1, IRON); s.dot(5, 2, IRON); s.dot(11, 2, IRON); s.dot(5, 3, IRON); s.dot(11, 3, IRON); s.poly([[4, 6], [8, 3], [12, 6]], IRON); s.rect(5, 6, 6, 6, rp('#ffd880')); s.fix(8, 9, '#ff8a3a'); s.fix(8, 8, '#fff2a0'); s.fix(7, 10, '#ff8a3a');
      s.line(5, 6, 5, 11, IRON); s.line(10, 6, 10, 11, IRON); s.rect(4, 12, 8, 4, IRON); },
    wood_stack: s => { s.rect(5, 7, 5, 2, W); s.rect(3, 9, 7, 3, WL); s.poly([[11, 10], [14, 10], [14, 6]], WD); s.rect(10, 10, 5, 3, WD); s.rect(1, 12, 8, 4, W); s.rect(8, 13, 7, 3, WL); s.fix(2, 13, '#6a4428'); s.fix(2, 14, '#6a4428'); s.fix(13, 14, '#8a5a34'); s.fix(4, 10, '#8a5a34'); },
    grindstone: s => { s.line(4, 9, 2, 15, W); s.line(12, 9, 14, 15, W); s.rect(3, 12, 10, 2, WD); blob(s, 8, 6.5, 5.5, 5.5, STONE); s.fix(8, 6, '#3a3640'); s.fix(7, 6, '#3a3640'); s.line(9, 6, 13, 4, IRON); s.dot(14, 4, W); s.dot(14, 3, W); s.fix(2, 4, '#ffd060'); s.fix(1, 3, '#ff8a3a'); },
    scarecrow: s => { s.rect(7, 7, 2, 9, W); s.rect(2, 7, 12, 1, W); s.rect(5, 6, 6, 5, rp('#c8584a')); s.fix(6, 9, '#3f6fb0'); s.fix(7, 9, '#3f6fb0'); blob(s, 8, 3.6, 2.6, 2.4, rp('#e0c890')); s.fix(7, 3, INK); s.fix(9, 3, INK); s.fix(8, 5, '#c8483c');
      s.poly([[3, 2], [13, 2], [10, 0], [6, 0]], rp('#8a6a3a')); for (const x of [1, 14]) { s.fix(x, 7, '#e6c86a'); s.fix(x, 8, '#e6c86a'); } s.fix(6, 11, '#e6c86a'); s.fix(9, 11, '#e6c86a'); },
    watering_can: s => { s.line(4, 9, 1, 9, TIN); s.line(1, 9, 1, 13, TIN); s.line(1, 13, 4, 13, TIN); s.line(11, 12, 14, 7, TIN); s.line(11, 13, 15, 7, TIN); s.rect(13, 5, 3, 2, TIN); s.rect(4, 8, 7, 8, TIN); s.rect(4, 8, 7, 1, rp('#c8d0d8')); s.line(5, 7, 9, 5, TIN); s.fix(15, 9, '#8ac8e8'); s.fix(14, 11, '#8ac8e8'); s.fix(6, 15, '#8ac8e8'); },
    bird_bath: s => { s.rect(4, 13, 8, 3, STONE); s.rect(7, 8, 2, 5, STONE); s.poly([[1, 5], [15, 5], [12, 8], [4, 8]], STONE); s.rect(3, 5, 10, 1, rp('#4f8fc0')); blob(s, 5.5, 3.4, 1.7, 1.5, rp('#8a6a4a')); s.fix(3, 3, '#e0a040'); s.fix(5, 3, INK); s.fix(7, 2, '#6a4a30'); },
    sunflower_pot: s => { s.line(8, 11, 8, 6, LEAF2); s.dot(6, 9, LEAF); s.dot(7, 9, LEAF); s.dot(9, 8, LEAF); s.dot(10, 8, LEAF); blob(s, 8, 3.5, 3.6, 3.6, rp('#f0c030'), { flat: true }); blob(s, 8, 3.5, 1.7, 1.7, rp('#6a4428'), { flat: true }); s.poly([[5, 12], [11, 12], [10, 16], [6, 16]], POT); s.rect(4, 11, 8, 1, POT); },
    wheelbarrow: s => { blob(s, 9, 5.6, 4, 1.8, SOIL, { flat: true }); s.fix(8, 3, '#8ac060'); s.fix(8, 4, '#4e8a3a'); s.line(12, 11, 12, 15, W); s.line(12, 8, 16, 6, W); s.poly([[3, 6], [15, 6], [13, 11], [6, 11]], rp('#5a8a4a')); blob(s, 3.5, 13, 2.6, 2.6, IRON); s.fix(3, 13, '#3a3640'); },
    garden_gnome: s => { const d = rp('#6e6a66'), l = rp('#b8b4ac'); s.line(11, 10, 15, 3, d); s.line(15, 3, 15, 9, null, '#c8c4bc'); s.rect(5, 10, 6, 5, STONE); s.rect(3, 15, 10, 1, d); blob(s, 8, 7.4, 2.6, 2, l); s.poly([[5, 8], [11, 8], [8, 13]], l); s.poly([[8, 0], [11, 6], [5, 6]], d); s.fix(7, 7, INK); s.fix(9, 7, INK); s.fix(4, 14, '#6ea846'); s.fix(5, 15, '#6ea846'); s.fix(15, 10, '#8a8580'); },
    boot_rack: s => { const boot = (x, y, c) => { s.rect(x, y, 2, 4, c); s.rect(x, y + 3, 4, 1, c); }; s.rect(1, 2, 1, 14, WD); s.rect(14, 2, 1, 14, WD); s.rect(1, 8, 14, 1, W); s.rect(1, 14, 14, 2, W);
      boot(3, 4, rp('#6a4a30')); boot(8, 4, rp('#6a4a30')); boot(2, 10, rp('#3a3640')); boot(6, 10, rp('#3a3640')); boot(10, 10, rp('#5a7a4a')); },
    card_table: s => { s.rect(9, 3, 1, 3, LINEN); s.rect(10, 3, 1, 3, LINEN); s.rect(11, 4, 1, 2, LINEN); s.fix(9, 4, '#c8483c'); s.fix(11, 5, INK); s.rect(3, 5, 3, 1, LINEN); s.fix(4, 5, '#c8483c'); s.rect(1, 6, 14, 2, rp('#3a7a4a')); s.rect(1, 8, 14, 1, W); s.rect(7, 9, 2, 5, W); s.rect(4, 14, 8, 2, WD); },
    laundry_basket: s => { blob(s, 8, 5, 4.6, 2.2, LINEN); s.fix(4, 3, '#c8483c'); s.fix(5, 3, '#c8483c'); s.fix(4, 4, '#c8483c'); s.rect(3, 7, 10, 9, WICKER); for (let y = 8; y < 16; y += 2) for (let x = 3 + (y % 4 === 0 ? 1 : 0); x < 13; x += 2) s.tone(x, y, WICKER, 1); s.rect(2, 6, 12, 1, rp('#a88048')); s.rect(11, 5, 3, 5, BLUE); },
    kettle_brazier: s => { const k = rp('#4a4650'); s.line(5, 12, 3, 15, IRON); s.line(11, 12, 13, 15, IRON); s.line(8, 12, 8, 15, IRON); s.poly([[3, 9], [13, 9], [11, 12], [5, 12]], IRON); for (const [x, c] of [[4, '#ff8a3a'], [6, '#ffd060'], [10, '#ff8a3a'], [12, '#c84a2a']]) s.fix(x, 9, c);
      blob(s, 8, 6.4, 3.2, 2.6, k); s.line(11, 6, 13, 4, k); s.line(6, 3, 10, 3, k); s.dot(5, 4, k); s.dot(11, 4, k); s.fix(14, 2, '#e8eef4'); s.fix(13, 1, '#e8eef4'); s.fix(15, 0, '#e8eef4'); },
    coat_pegs: s => { s.rect(0, 2, 16, 2, W); for (const x of [3, 8, 13]) s.fix(x, 3, BRASS.base); s.rect(1, 6, 5, 1, rp('#6a4a30')); s.rect(2, 4, 3, 2, rp('#6a4a30')); s.fix(2, 5, '#c8483c'); s.fix(3, 5, '#c8483c'); s.fix(4, 5, '#c8483c');
      const sc = rp('#c8a030'); s.rect(7, 4, 2, 10, sc); for (let y = 5; y < 14; y += 3) { s.fix(7, y, '#efe6d0'); s.fix(8, y, '#efe6d0'); } s.fix(7, 14, '#c8a030'); s.poly([[11, 4], [16, 4], [16, 16], [11, 16]], rp('#4a5a7a')); s.line(13, 5, 13, 15, null, '#2e3a52'); s.fix(14, 8, BRASS.base); s.fix(14, 11, BRASS.base); },
    tin_bath: s => { blob(s, 5, 6.4, 2, 1.3, LINEN, { flat: true }); blob(s, 11.5, 6.4, 2.4, 1.4, LINEN, { flat: true }); blob(s, 8, 5.2, 1.6, 1.3, rp('#f0c030')); s.fix(10, 5, '#e07a30'); s.fix(8, 5, INK); s.poly([[1, 8], [15, 8], [13, 16], [3, 16]], TIN); s.rect(0, 7, 16, 1, rp('#c8d0d8')); s.line(4, 10, 5, 14, null, '#8a929c'); s.line(11, 10, 10, 14, null, '#8a929c'); },
    suit_armour: s => { s.line(14, 1, 14, 15, W); s.rect(13, 1, 3, 2, IRON); s.fix(8, 0, '#c8483c'); s.fix(9, 0, '#c8483c'); blob(s, 8, 2.8, 2.6, 2.4, IRON); s.fix(7, 3, INK); s.fix(8, 3, INK); s.fix(9, 3, INK); s.rect(2, 5, 2, 5, IRON); s.rect(11, 5, 2, 5, IRON);
      s.poly([[4, 5], [12, 5], [11, 10], [5, 10]], IRON); s.fix(8, 7, BRASS.base); s.rect(5, 10, 2, 5, IRON); s.rect(9, 10, 2, 5, IRON); s.rect(3, 15, 10, 1, WD); },
    globe: s => { s.rect(7, 11, 2, 3, BRASS); s.rect(4, 14, 8, 2, W); blob(s, 8, 6, 5.2, 5.2, rp('#4f8fc0')); for (const [x, y] of [[6, 3], [7, 3], [5, 4], [6, 4], [7, 4], [6, 5], [7, 5], [8, 5], [7, 6], [10, 7], [11, 7], [10, 8], [9, 8], [10, 9]]) s.fix(x, y, (x + y) % 3 ? '#6ea846' : '#8ac060'); s.fix(2, 3, BRASS.base); s.fix(13, 9, BRASS.base); s.fix(8, 0, BRASS.gl); },
    crossed_swords: s => { s.poly([[4, 5], [12, 5], [12, 11], [8, 16], [4, 11]], rp('#8a3a3a')); s.line(2, 13, 14, 1, IRON); s.line(14, 13, 2, 1, IRON); s.fix(2, 1, '#e8eef4'); s.fix(14, 1, '#e8eef4'); s.rect(1, 11, 3, 1, BRASS); s.rect(12, 11, 3, 1, BRASS); s.dot(1, 14, WD); s.dot(15, 14, WD); s.fix(8, 7, BRASS.base); },
    velvet_rope: s => { const v = rp('#a8283a'); for (const [a, b] of [[4, 6], [6, 8], [8, 9], [10, 8], [12, 6]]) s.rect(a, b, 2, 2, v); for (const x of [2, 12]) { s.rect(x, 4, 2, 10, BRASS); blob(s, x + 1, 3, 1.5, 1.5, BRASS); s.rect(x - 1, 14, 4, 2, BRASS); } },
    gold_cup: s => { s.rect(4, 12, 8, 4, W); s.fix(7, 13, BRASS.base); s.fix(8, 13, BRASS.base); s.rect(7, 9, 2, 3, BRASS); s.rect(3, 4, 1, 2, BRASS); s.dot(4, 6, BRASS); s.rect(12, 4, 1, 2, BRASS); s.dot(11, 6, BRASS); s.poly([[4, 3], [12, 3], [10, 9], [6, 9]], BRASS); s.fix(6, 4, '#fff8d0'); },
    mounted_fish: s => { const f = rp('#7ab0d0'); s.rect(5, 14, 6, 2, WD); s.ell(8, 8, 7.4, 5.4, W, { flat: true }); s.poly([[11, 8], [15, 5], [15, 11]], f); blob(s, 7.5, 8, 5, 2.6, f); s.fix(4, 7, INK); s.fix(6, 9, '#d8eef8'); s.fix(8, 9, '#d8eef8'); s.fix(10, 9, '#d8eef8'); s.rect(6, 12, 4, 1, BRASS); }
  };
})();
A.decorSprite = id => { const f = ART && ART[id]; if (!f) return null; const s = A.Spr(16, 16); f(s); return s; };
/* one pixel size (owner, 5 Dec 2026): a piece shown at k page px per pixel (the room 6x or 4x, the catalogue's 64 px
   cards 4x) is drawn at k times the detail (A.fineUrl: the sprite engine rasterises its curves, polygons and lines on
   the fine grid; the fine finish rounds what is painted in whole pixels), keeping its 16 x 16 logical size */
A.decorUrl = (id, k = 1) => { if (!(ART && ART[id])) return ''; const K = A.fineK ? A.fineK(k) : 1; if (K === 1) return A.url('decor:' + id, () => A.decorSprite(id));
  const t0 = performance.now(), u = A.fineUrl('decor:' + id, K, () => { const sp = A.decorSprite(id); if (sp && sp.big && sp.fine > 1 && A.fineFinish) A.fineFinish(sp.big, sp.fine); return sp; });
  if (A.fineNote && !seenPiece.has(id + K)) { seenPiece.add(id + K); A.fineNote({ what: 'decor', key: id, k: K, ms: +(performance.now() - t0).toFixed(1) }); } return u; };
const seenPiece = new Set();
/* a fitting as the room picture shows it: its own drawing (A.furnSprite, js/pixel_nodes.js) at the scene's detail, so
   the fittings stand one art pixel per design px beside the decor; cards elsewhere keep A.furnUrl */
const fitUrl = (id, ic, k) => { const K = A.fineK ? A.fineK(k) : 1; if (K === 1 || !A.fineUrl) return A.furnUrl(id, ic);
  return A.fineUrl('furn2:' + id, K, () => { const sp = A.furnSprite(id, ic); if (sp && sp.big && sp.fine > 1 && A.fineFinish) A.fineFinish(sp.big, sp.fine); return sp; }); };

/* ---------- the room pictures (144 x 48, side-on like the hearth): wall, shelf, floor; painted dark so the pieces read ---------- */
const ROOM_LOOK = {
  parlour: { wall: '#6a4238', floor: '#6a4630', pat: 'stripe', win: 2 }, kitchen: { wall: '#8a7a5e', floor: '#5e564e', pat: 'tile', win: 2 }, bedroom: { wall: '#48557a', floor: '#6a4630', pat: 'stripe', win: 2 },
  workshop: { wall: '#5a4e42', floor: '#4e443a', pat: 'plank', win: 1 }, garden: { wall: '#7a5a38', floor: '#4a7a34', pat: 'fence', win: 0 }, quarters: { wall: '#6e6248', floor: '#6a4630', pat: 'plank', win: 1 }, trophy: { wall: '#3e3050', floor: '#4e4034', pat: 'panel', win: 0 }
};
const rooms = {};
/* the room picture at k times the detail it is shown at (6x, 4x, 2x on phones): one art pixel per design px. The same
   layout in room pixels; on the fine grid the outlines are one fine pixel, the wall and floor carry their grain (cloth,
   tile, plank, grass), the windows show a few stars and the shelf board its edge light */
A.decorRoomUrl = (id, k = 1) => { const L = ROOM_LOOK[id]; if (!L || !A.mix) return ''; const K = A.fineK ? A.fineK(k) : 1, ck = id + '@' + K; if (rooms[ck]) return rooms[ck]; const t0 = performance.now();
  const c = K > 1 ? A.fineCanvas(RW, RH, K) : document.createElement('canvas'); if (K === 1) { c.width = RW; c.height = RH; }
  const x = c.getContext('2d'), mix = A.mix, q = 1 / K, f = (col, X, Y, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };
  let seed = 0; for (const ch of id) seed = (seed * 31 + ch.charCodeAt(0)) | 0; const rnd = () => { seed = (Math.imul(seed ^ (seed >>> 15), 2246822507) + 0x6d2b79f5) | 0; return ((seed ^ (seed >>> 13)) >>> 0) / 4294967296; };
  const grain = (X, Y, w, h, col, n, o = {}) => { if (K === 1) return; const lt = mix(col, '#fff2c8', o.lt || .12), dk = mix(col, '#1a1838', o.dk || .2); for (let i = 0; i < w * h * n; i++) { const a = X + rnd() * w, b = Y + rnd() * h, len = o.len ? 1 + rnd() * o.len : q * (1 + (rnd() * 2 | 0));
    f(rnd() < .5 ? lt : dk, Math.round(a * K) / K, Math.round(b * K) / K, o.v ? q : len, o.v ? len : q); } };
  const lo = mix(L.wall, '#1a1838', .3), hi = mix(L.wall, '#fff2c8', .12), ink = '#1a1014';
  if (L.pat === 'fence') { f('#2a3458', 0, 0, RW, 12); f('#3a4468', 0, 12, RW, 6); f('#4a4a6e', 0, 18, RW, 4); for (const [sx, sy] of [[20, 4], [51, 9], [88, 3], [121, 7], [137, 12]]) f('#e8e0c0', sx, sy);
    f('#f0e6b8', 101, 5, 3, 3); f(L.wall, 0, 24, RW, 14); for (let X = 0; X < RW; X += 6) { f(lo, X, 24, 1, 14); f(hi, X + 1, 24, 1, 14); }
    if (K > 1) { /* the evening sky dithered between its bands, a lit moon rim, more stars; the palings grained, pointed and outlined */
      for (const [Y, a, b] of [[12, '#2a3458', '#3a4468'], [18, '#3a4468', '#4a4a6e']]) for (let X = 0; X < RW; X += 2 * q) { f(a, X + (Math.round(X * K) % 4 ? 0 : q), Y, q, q); f(b, X, Y - q, q, q); }
      f('#fffbe0', 101, 5, 3, q); f('#fffbe0', 101, 5, q, 3); f('#c8bc90', 103 + q, 6, 2 * q, 2 * q);
      for (let i = 0; i < 26; i++) f(i % 4 ? '#a8a8c8' : '#f0ecd8', Math.round(rnd() * RW * K) / K, Math.round(rnd() * 16 * K) / K, q, q);
      grain(0, 24, RW, 14, L.wall, 1.4, { v: 1, len: 4 });
      for (let X = 0; X < RW; X += 6) { f(ink, X, 24, q, 14); f('#1a1838', X + 1 + q, 23, 5 - 2 * q, 1); f(L.wall, X + 1 + 2 * q, 23 + q, 5 - 4 * q, 1 - q); f(mix(L.wall, '#fff2c8', .3), X + 1 + 2 * q, 23 + q, q, 1 - q); f(mix(L.wall, '#1a1838', .4), X + 2, 30, q, q); }
      f(mix(L.wall, '#1a1838', .35), 0, 28, RW, q); f(mix(L.wall, '#1a1838', .35), 0, 34, RW, q); } }
  else { f(L.wall, 0, 0, RW, 38); grain(0, 2, RW, 34, L.wall, .9, L.pat === 'plank' ? { v: 1, len: 5 } : {});
    if (L.pat === 'stripe') for (let X = 3; X < RW; X += 8) { f(lo, X, 2, 2, 35); if (K > 1) { f(mix(L.wall, '#1a1838', .45), X, 2, q, 35); f(hi, X + 2, 2, q, 35); for (let Y = 4; Y < 36; Y += 4) f(hi, X + .5, Y, q, q); } }
    if (L.pat === 'tile') for (let Y = 2; Y < 37; Y += 5) { f(lo, 0, Y, RW, K > 1 ? 2 * q : 1); if (K > 1) f(hi, 0, Y + 2 * q, RW, q); for (let X = (Y % 2) * 3; X < RW; X += 7) { f(lo, X, Y, K > 1 ? 2 * q : 1, 5); if (K > 1) f(hi, X + 2 * q, Y + 2 * q, q, 5 - 2 * q); } }
    if (L.pat === 'plank') for (let X = 5; X < RW; X += 9) { f(lo, X, 2, 1, 35); f(hi, X + 1, 2, 1, 35); }
    if (L.pat === 'panel') { f('#8a6a2a', 0, 3, RW, 1); for (let X = 2; X < RW; X += 20) { f(lo, X, 26, 16, 10); f(hi, X, 26, 16, 1); } }
    /* dusk windows between the shelf spots */
    const wins = L.win === 2 ? [40, 88] : L.win === 1 ? [88] : [];
    for (const wx of wins) { f(ink, wx - q, 5 - q, 16 + 2 * q, 13 + 2 * q); if (K === 1) f(ink, wx - 1, 4, 18, 15); f('#6a4428', wx, 5, 16, 13); f('#2e3a62', wx + 1, 6, 14, 11); f('#4a4a72', wx + 1, 12, 14, 5); f('#e8e0c0', wx + 4, 8); f('#e8e0c0', wx + 11, 7); f('#6a4428', wx + 7, 6, 2, 11); f('#6a4428', wx + 1, 11, 14, 1); f('#9b6a3e', wx, 18, 16, 1);
      if (K > 1) { for (let i = 0; i < 10; i++) f(i % 3 ? '#c8c0a8' : '#ffffff', wx + 1.5 + rnd() * 12, 6.5 + rnd() * 4, q, q); f('#8a6038', wx + 7, 6, q, 11); f('#3a2818', wx + 9 - q, 6, q, 11); f('#c89a62', wx, 18, 16, q); f('rgba(200,220,255,.14)', wx + 2, 6, 2 * q, 10); } }
    f(ink, 0, 0, RW, 2); f(mix(L.wall, '#1a1838', .5), 0, 36, RW, 2); }
  /* the shelf: one long board on three brackets */
  if (K > 1) { f(ink, 10 - q, 22 - q, 124 + 2 * q, 2 + 2 * q); f('#c08a52', 10, 22, 124, 1); f('#e8b880', 10, 22, 124, q); f('#6a4428', 10, 23, 124, 1); f('#4a2c18', 10, 24 - q, 124, q); grain(10, 22.3, 124, 1.4, '#a8784a', 1.2, { len: 4 });
    for (const bx of [12, 71, 130]) { f(ink, bx - q, 24, 2 + 2 * q, 2 + q); f('#5a3e2a', bx, 24, 2, 2); f('#7a563a', bx, 24, q, 2); } }
  else { f(ink, 9, 21, 126, 1); f('#c08a52', 10, 22, 124, 1); f('#6a4428', 10, 23, 124, 1); f(ink, 9, 22, 1, 2); f(ink, 134, 22, 1, 2); for (const bx of [12, 71, 130]) { f('#3a2a20', bx, 24, 2, 2); } }
  /* the floor */
  f(L.floor, 0, 38, RW, 10); grain(0, 39, RW, 8, L.floor, 1.1, L.pat === 'fence' ? { v: 1, len: 2 } : { len: 5 }); f(mix(L.floor, '#fff2c8', .14), 0, 38, RW, 1); if (K > 1) f(mix(L.floor, '#fff2c8', .3), 0, 38, RW, q);
  if (L.pat === 'fence') { for (let X = 2; X < RW; X += 5) f(mix(L.floor, '#1a1838', .3), X, 40 + (X * 7) % 7, 1, 2); }
  else for (let X = 7; X < RW; X += 12) { f(mix(L.floor, '#1a1838', .35), X, 39, 1, 9); } f(mix(L.floor, '#1a1838', .4), 0, 47, RW, 1);
  const u = c.toDataURL(); if (K > 1) { if (A.setLogical) A.setLogical(u, RW, RH); if (A.fineNote) A.fineNote({ what: 'decor-room', key: id, k: K, w: c.width, h: c.height, ms: +(performance.now() - t0).toFixed(1) }, c); }
  return (rooms[ck] = u); };
/* the scale the room picture is shown at (css/hearthside.css .room-scene --rk): 2 on phones, 4 on the Fittings tab and on
   short or narrower windows, else 6 */
const sceneK = decorTab => { const m = window.matchMedia; const h = document.documentElement.classList; return !decorTab || h.contains('short') || h.contains('lw-1600') ? 4 : 6; };
DQ.decorSceneK = sceneK;

/* ---------- the save ---------- */
const row = () => Array.from({ length: NSLOT }, () => null);
const clean = z => { if (!z || typeof z !== 'object' || Array.isArray(z)) z = {};
  const owned = {}; if (z.owned && typeof z.owned === 'object' && !Array.isArray(z.owned)) for (const k of Object.keys(z.owned)) if (D.DECOR[k] && z.owned[k]) owned[k] = true;
  const out = {}, seen = {}, src = z.rooms && typeof z.rooms === 'object' && !Array.isArray(z.rooms) ? z.rooms : {};
  for (const r of D.ROOMS) { const a = Array.isArray(src[r.id]) ? src[r.id] : [], b = row();
    for (let i = 0; i < NSLOT; i++) { const id = a[i]; if (typeof id === 'string' && owned[id] && !seen[id]) { b[i] = id; seen[id] = true; } }
    if (b.some(Boolean)) out[r.id] = b; }
  return { owned, rooms: out }; };
(DQ.saveChecks = DQ.saveChecks || []).push(st => { st.decor = clean(st.decor); });
const Z = () => { const s = S(); if (!s.decor || typeof s.decor !== 'object' || !s.decor.owned || !s.decor.rooms) s.decor = clean(s.decor); return s.decor; };
DQ.decorOwned = id => !!(S() && Z().owned[id]);
DQ.decorRoom = room => { const a = S() && Z().rooms[room]; return a ? a.slice() : row(); };
DQ.decorWhere = id => { if (!S()) return null; const z = Z(); for (const r of Object.keys(z.rooms)) { const i = z.rooms[r].indexOf(id); if (i >= 0) return { room: r, slot: i }; } return null; };
const off = () => DQ.forecasting || (DQ.sim && DQ.sim.on);
const commit = (before, msg) => { if (DQ.save && DQ.save() === false) { DQ.S = before; if (DQ.xpAliases) DQ.xpAliases(DQ.S); if (DQ.fxDirty) DQ.fxDirty(); if (DQ.toast) DQ.toast(msg, true); return false; } return true; };
DQ.decorBuyWhy = id => { const p = D.DECOR[id]; if (off()) return 'Not in a forecast.'; if (!p) return 'No such piece.'; if (!S().house || !S().house.owned) return 'Buy the cottage first.';
  if (Z().owned[id]) return 'You already own it.'; if (S().coins < p.price) return `You need ${fmt(p.price - S().coins)} more coins.`; return ''; };
DQ.decorBuy = id => { const why = DQ.decorBuyWhy(id); if (why) { if (!off() && DQ.toast) DQ.toast(why, true); return false; }
  const p = D.DECOR[id], before = JSON.parse(JSON.stringify(S())); S().coins -= p.price; Z().owned[id] = true;
  if (!commit(before, 'The purchase could not be saved, so nothing was spent.')) return false;
  if (DQ.sfx) DQ.sfx('buy'); if (DQ.log) DQ.log(`You buy the ${p.name.toLowerCase()}. It’s only for looks.`); if (DQ.emit) DQ.emit('house'); return true; };
DQ.decorPlaceWhy = (room, slot, id) => { if (off()) return 'Not in a forecast.'; const H = S().house || {};
  if (!D.ROOMS.some(r => r.id === room) || !Number.isInteger(slot) || slot < 0 || slot >= NSLOT) return 'No such spot.'; if (!H.owned || !(H.rooms || {})[room]) return 'Build the room first.';
  if (id != null && !D.DECOR[id]) return 'No such piece.'; if (id != null && !Z().owned[id]) return 'Buy it first.'; return ''; };
/* put a piece in a spot (null takes down what is there). A piece standing elsewhere moves; if the spot was taken the
   two change places. Free, and nothing but S.decor.rooms changes. */
DQ.decorPlace = (room, slot, id = null) => { if (DQ.decorPlaceWhy(room, slot, id)) return false;
  const before = JSON.parse(JSON.stringify(S())), z = Z(), a = z.rooms[room] || (z.rooms[room] = row()), was = a[slot];
  if (was === id) return true;
  if (id != null) { const from = DQ.decorWhere(id); if (from) z.rooms[from.room][from.slot] = was || null; }
  a[slot] = id;
  for (const r of Object.keys(z.rooms)) if (!z.rooms[r].some(Boolean)) delete z.rooms[r];
  if (!commit(before, 'That could not be saved, so the room stays as it was.')) return false;
  if (DQ.sfx) DQ.sfx(id ? 'equip' : 'page'); if (DQ.emit) DQ.emit('house'); return true; };

/* ---------- on the House page: the room's picture with its six spots, then Fittings or Decor ---------- */
const roomName = id => (D.ROOMS.find(r => r.id === id) || {}).name || id;
const pieceImg = (id, cls = '') => `<img class="pxa ${cls}" src="${A.decorUrl(id, 4)}" width="64" height="64" alt="" draggable="false">`; /* a 64 px card: 4x */
UI.decorScene = room => { const H = S().house, a = DQ.decorRoom(room.id), sel = UI.tab.houseView === 'decor' ? (UI.tab.decorSlot | 0) : -1, at = p => `--x:${p.x};--y:${p.y}`, rk = sceneK(sel >= 0);
  const fits = room.furn.map((fu, i) => (H.furn[fu.id] || 0) > 0 ? `<img class="pxa rs-piece rs-fit" style="${at(D.DECOR_FIT[i])}" src="${fitUrl(fu.id, fu.ic, rk)}" alt="${esc(fu.name)}" draggable="false">` : '').join('');
  const spots = D.DECOR_SLOTS.map((p, i) => { const id = a[i], d = id && D.DECOR[id];
    return `${d ? `<img class="pxa rs-piece" style="${at(p)}" src="${A.decorUrl(id, rk)}" alt="" draggable="false">` : ''}<button type="button" class="hearth-spot decor-spot ${d ? '' : 'empty'} ${i === sel ? 'sel' : ''}" style="${at(p)}" data-do="decorslot" data-a="${i}" aria-pressed="${i === sel}" aria-label="${esc(p.name)}: ${d ? esc(d.name) : 'empty'}" data-tip="text:${esc(p.name)}: ${d ? esc(d.name) : 'Empty'}"></button>`; }).join('');
  return `<div class="room-scene ${sel < 0 ? 'rs-fittings' : ''}" role="group" aria-label="${esc(room.name)}: six spots for decor"><img class="pxa rs-bg" src="${A.decorRoomUrl(room.id, rk)}" data-rk="${rk}" width="${RW}" height="${RH}" alt="" draggable="false">${fits}${spots}</div>`; };
const card = (p, room, slot, here) => { const owned = DQ.decorOwned(p.id), where = owned && DQ.decorWhere(p.id), isHere = here === p.id, why = owned ? '' : DQ.decorBuyWhy(p.id);
  const state = !owned ? (why && why !== 'You already own it.' ? `<small class="hf-next">${esc(why)}</small>` : '') : isHere ? '<small class="ok">In this spot</small>' : where ? `<small class="hf-next">In the ${esc(roomName(where.room).toLowerCase())}, ${esc(D.DECOR_SLOTS[where.slot].name.toLowerCase())}</small>` : '<small class="hf-next">In the cupboard</small>';
  const btn = !owned ? `<button class="btn sm ${why ? '' : 'primary'}" data-do="decorbuy" data-a="${p.id}" ${why ? 'disabled' : ''}>Buy for ${UI.money(p.price)}</button>`
    : isHere ? `<button class="btn sm" data-do="decorput" data-a="">Take down</button>` : `<button class="btn sm primary" data-do="decorput" data-a="${p.id}">${where ? (here ? 'Swap to here' : 'Move here') : 'Place here'}</button>`;
  return `<div class="hfurn decor-card ${owned ? 'placed' : ''} ${isHere ? 'here' : ''}" data-decor="${p.id}"><span class="hf-art">${pieceImg(p.id)}</span><b>${esc(p.name)}</b><small class="hf-now">${esc(p.line)}</small>${state}${btn}</div>`; };
UI.decorPanel = room => { const slot = Math.max(0, Math.min(NSLOT - 1, UI.tab.decorSlot | 0)), here = DQ.decorRoom(room.id)[slot], z = Z(), n = Object.keys(z.owned).length;
  const list = [...D.DECOR_LIST].sort((a, b) => (z.owned[b.id] ? 1 : 0) - (z.owned[a.id] ? 1 : 0));
  const spots = D.DECOR_SLOTS.map((p, i) => `<button class="btn sm ${i === slot ? 'on' : ''}" data-do="decorslot" data-a="${i}" aria-pressed="${i === slot}">${esc(p.name)}</button>`).join('');
  const empty = `<div class="hfurn decor-card decor-none ${here ? '' : 'here'}"><span class="hf-art"><i class="decor-gap" aria-hidden="true"></i></span><b>Empty</b><small class="hf-now">Nothing here.</small>${here ? '' : '<small class="ok">In this spot</small>'}<button class="btn sm" data-do="decorput" data-a="" ${here ? '' : 'disabled'}>Leave empty</button></div>`;
  return `<div class="decor-bar"><div class="decor-spots" role="group" aria-label="Spot">${spots}</div><small class="dim">Decor is only for looks: no bonuses. You own ${n} of ${D.DECOR_LIST.length} pieces; moving them is free.</small></div>
    <div class="hfurn-grid decor-grid" aria-label="Decor for ${esc(D.DECOR_SLOTS[slot].name.toLowerCase())}">${empty}${list.map(p => card(p, room, slot, here)).join('')}</div>`; };
/* the room panel's body (js/ui_extra.js hands over the fittings grid) */
UI.houseRoomBody = (room, built, fittings) => { if (!ART) return fittings; const view = UI.tab.houseView === 'decor' ? 'decor' : 'fittings';
  const tabs = `<div class="tabs house-tabs">${[['fittings', 'Fittings'], ['decor', 'Decor']].map(([k, n]) => `<button class="tab ${view === k ? 'on' : ''}" data-do="tab" data-a="houseView" data-b="${k}" aria-pressed="${view === k}">${n}</button>`).join('')}</div>`;
  if (!built) return `${tabs}${view === 'decor' ? `<p class="dim sm decor-note">Build the room first. Then it has six spots for decor.</p>` : `<p class="dim sm decor-note">Fittings give permanent bonuses.</p>${fittings}`}`;
  return `${UI.decorScene(room)}${tabs}${view === 'decor' ? UI.decorPanel(room) : `<p class="dim sm decor-note">Fittings give permanent bonuses.</p>${fittings}`}`; };
const redraw = focusSel => { const g = document.querySelector('#view .decor-grid'), top = g ? g.scrollTop : 0; UI.render(false);
  const g2 = document.querySelector('#view .decor-grid'); if (g2) g2.scrollTop = top; const el = focusSel && document.querySelector(focusSel); if (el && el.focus) el.focus({ preventScroll: true }); };
UI.DO = UI.DO || {};
UI.DO.decorslot = a => { UI.tab.houseView = 'decor'; UI.tab.decorSlot = Math.max(0, Math.min(NSLOT - 1, +a || 0)); if (DQ.sfx) DQ.sfx('page'); redraw(`#view .decor-spot[data-a="${UI.tab.decorSlot}"]`); };
UI.DO.decorbuy = id => { if (DQ.decorBuy(id)) { if (UI.renderHud) UI.renderHud(); redraw(`#view .decor-card[data-decor="${id}"] button`); } };
UI.DO.decorput = id => { const room = (D.ROOMS.find(r => r.id === UI.tab.houseRoom) || D.ROOMS[0]).id, slot = UI.tab.decorSlot | 0, why = DQ.decorPlaceWhy(room, slot, id || null);
  if (why) { if (DQ.toast) DQ.toast(why, true); return; } if (DQ.decorPlace(room, slot, id || null)) redraw(`#view .decor-spot[data-a="${slot}"]`); };
})();
