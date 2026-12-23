/* Idlewick: houses (owner, 13 Dec 2026: "Buy, then collect rent"). One house is for sale in each of the eight towns,
   bought with coins and building materials matched to the town's tier (as js/build_costs.js prices the cottage). A
   house pays a small rent into its strongbox every hour of game time (S.gameTime, so time away counts by the offline
   rules), and the strongbox holds at most 24 hours of rent; one click collects it. Each house pays back its coin price
   in 30 hours of rent; later towns cost more and pay more. Only towns you have reached can be bought in. Nothing else
   comes with a house: no fittings, no decor, no unlocks.
   Saved in S.houses = { townId: { at: <bought, real time>, last: <last rent tick, game time> } }; rent is worked out
   from elapsed game time, capped and never negative; unknown towns are dropped on load. A purchase or a collection
   spends and saves together or not at all; nothing here runs in a forecast or a simulation.
   Seen in the town scene (js/town_scene.js draws the plot from extras.house, js/pixel_runtime.js keys the scene on it)
   and on the Town page's Houses tab: the town's own side-on interior (144 x 48, like the cottage's rooms) with the hero
   standing in it at their real size and the strongbox showing how full it is. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S;
const esc = Q.esc || (s => String(s)), fmt = Q.fmt || (n => String(n));
const HOUR = 3600000, CAP = 24;
/* price (coins and materials) and rent an hour: rent is a thirtieth of the coin price, so each pays back in 30 hours */
const H = (coins, mats, rent, name, line) => ({ cost: { coins, ...mats }, rent, name, line });
D.HOUSES = {
  willowbrook: H(6000, { log_normal: 40, bar_bronze: 10 }, 200, 'Timber cottage', 'Low beams and a good hearth. The door sticks when it’s wet.'),
  mossbarrow: H(9000, { log_oak: 40, bar_bronze: 20 }, 300, 'Farmhouse', 'It smells of bread and hay, and mostly hay.'),
  saltmere: H(15000, { plank_oak: 30, bar_iron: 15 }, 500, 'Harbour cottage', 'A round window facing the boats, and salt on everything.'),
  ironpeak: H(30000, { plank_willow: 30, bar_steel: 15 }, 1000, 'Hold chamber', 'Cut into the rock. It’s warm and dry, and very quiet.'),
  gloomfen: H(54000, { plank_maple: 40, bar_steel: 25 }, 1800, 'Stilt house', 'It stands over the fen on six legs. You can hear the frogs.'),
  emberfall: H(90000, { plank_yew: 30, bar_mithril: 20 }, 3000, 'Basalt house', 'Black stone. The lava keeps the floors warm, so you can go barefoot.'),
  skyreach: H(135000, { plank_magic: 30, bar_mithril: 30 }, 4500, 'Monastery cell', 'A bed, a shelf and a very big window.'),
  hollow: H(210000, { plank_elder: 30, bar_adamant: 20 }, 7000, 'Castle room', 'High ceilings, one draught and somebody else’s gloves.')
};
D.HOUSE_RENT_CAP = CAP;
/* upgrades (owner, 21 Dec 2026, polish sweep decision 23: "House upgrades", "About 10-20M in all", "Small bonuses +
   visible"): three a house, bought in order, costing 1, 1.2 and 1.5 times the house's own price in coins and materials.
   Each adds half the base rent and 8 hours to the strongbox, so they pay back in about 60, 72 and 90 hours of rent, and
   each shows in the room: a rug, a picture on the wall, a hanging lamp. Saved as S.houses[town].up (0 to 3). */
D.HOUSE_UPS = { mult: [1, 1.2, 1.5], rent: .5, hours: 8, names: {
  willowbrook: ['Rag rug', 'Pressed-flower picture', 'Brass lamp'],
  mossbarrow: ['Woven hay rug', 'Harvest sampler', 'Lantern on a hook'],
  saltmere: ['Sailcloth rug', 'Painting of a boat', 'Ship\u2019s lamp'],
  ironpeak: ['Bearskin rug', 'Carved stone plaque', 'Iron chandelier'],
  gloomfen: ['Reed mat', 'Pressed heron feather', 'Marsh-glass lamp'],
  emberfall: ['Fireproof rug', 'Banner of the forge', 'Ember lamp'],
  skyreach: ['Prayer rug', 'Ink painting of the peaks', 'Paper lantern'],
  hollow: ['Old throne-room rug', 'Portrait of nobody', 'Candle wheel']
} };
const GT = () => (S() && +S().gameTime) || 0;
const off = () => Q.forecasting || (Q.sim && Q.sim.on);

/* ---------- the save ---------- */
const clean = st => { const z = st.houses, out = {}, gt = Math.max(0, +st.gameTime || 0);
  if (z && typeof z === 'object' && !Array.isArray(z)) for (const [t, h] of Object.entries(z)) {
    if (!D.HOUSES[t] || !h || typeof h !== 'object') continue;
    const last = Number.isFinite(+h.last) ? Math.min(gt, Math.max(0, +h.last)) : gt;
    out[t] = { at: Number.isFinite(+h.at) && +h.at > 0 ? +h.at : Date.now(), last };
    const up = Math.floor(+h.up); if (up > 0) out[t].up = Math.min(D.HOUSE_UPS.mult.length, up); }
  st.houses = out; };
(Q.saveChecks = Q.saveChecks || []).push(clean);
const Z = () => { const s = S(); if (!s.houses || typeof s.houses !== 'object' || Array.isArray(s.houses)) s.houses = {}; return s.houses; };

/* ---------- rent ---------- */
Q.houseOwned = town => !!(S() && Z()[town]);
Q.houseUp = town => (S() && Z()[town] && Z()[town].up) | 0;
Q.houseRent = town => Math.round(((D.HOUSES[town] || {}).rent || 0) * (1 + D.HOUSE_UPS.rent * Q.houseUp(town)));
Q.houseCap = town => CAP + D.HOUSE_UPS.hours * Q.houseUp(town);
Q.houseBoxMax = town => Q.houseCap(town) * Q.houseRent(town);
/* whole hours of rent waiting, 0 to 24, from game time; never negative */
Q.houseHours = (town, gt = GT()) => { const h = S() && Z()[town]; if (!h) return 0; return Math.min(Q.houseCap(town), Math.floor(Math.max(0, gt - h.last) / HOUR)); };
Q.houseBox = town => Q.houseHours(town) * Q.houseRent(town);
Q.houseFull = town => Q.houseOwned(town) && Q.houseHours(town) >= Q.houseCap(town);
/* game time to the next coin drop (0 when the strongbox is full) */
Q.houseNextIn = town => { const h = S() && Z()[town]; if (!h || Q.houseFull(town)) return 0; return HOUR - (Math.max(0, GT() - h.last) % HOUR); };
Q.housesOwned = () => D.TOWNS.map(t => t.id).filter(Q.houseOwned);
Q.housesWaiting = () => Q.housesOwned().reduce((n, t) => n + Q.houseBox(t), 0);
Q.housesRentHour = () => Q.housesOwned().reduce((n, t) => n + Q.houseRent(t), 0);

/* ---------- buying and collecting: spend (or pay) and save together, or not at all ---------- */
const commit = (before, msg) => { if (Q.save && Q.save() === false) { Q.S = before; if (Q.xpAliases) Q.xpAliases(Q.S); if (Q.fxDirty) Q.fxDirty(); Q.invDirty = true; if (Q.toast) Q.toast(msg, true); return false; } return true; };
Q.houseWhy = town => { const h = D.HOUSES[town]; if (off()) return 'Not in a forecast.'; if (!h) return 'There is no house there.';
  if (Q.houseOwned(town)) return 'You own it already.';
  if (!(Q.townUnlocked ? Q.townUnlocked(town) : (S().towns || {})[town])) return `Reach ${D.TOWN[town].name} first.`;
  return Q.buildReason ? Q.buildReason(h.cost) : (S().coins < h.cost.coins ? `You need ${fmt(h.cost.coins - S().coins)} more coins.` : ''); };
Q.houseBuy = town => { const why = Q.houseWhy(town); if (why) { if (!off() && Q.toast) Q.toast(why, true); return false; }
  const before = JSON.parse(JSON.stringify(S())), cost = D.HOUSES[town].cost;
  for (const [k, n] of Object.entries(cost)) { if (!n) continue; if (k === 'coins') S().coins -= n; else Q.take(k, n); }
  Z()[town] = { at: Date.now(), last: GT() };
  if (!commit(before, 'The purchase could not be saved, so nothing was spent.')) return false;
  if (Q.sfx) Q.sfx('quest'); if (Q.log) Q.log(`You buy the ${D.HOUSES[town].name.toLowerCase()} in ${D.TOWN[town].name}. Rent starts now.`, 'good');
  Q.invDirty = true; if (Q.sceneDirty) Q.sceneDirty(); if (Q.emit) Q.emit('house'); return true; };
/* pays what the strongbox holds; a part hour carries on, unless the box was full (then the clock starts again now) */
Q.houseCollect = town => { if (off() || !Q.houseOwned(town)) return 0; const n = Q.houseHours(town), coins = n * Q.houseRent(town); if (!coins) return 0;
  const before = JSON.parse(JSON.stringify(S())), h = Z()[town];
  h.last = n >= Q.houseCap(town) ? GT() : h.last + n * HOUR; if (Q.addCoins) Q.addCoins(coins); else S().coins += coins;
  if (!commit(before, 'That could not be saved, so the rent stays in the strongbox.')) return 0;
  if (Q.sfx) Q.sfx('coin'); if (Q.emit) Q.emit('house'); return coins; };

/* ---------- upgrades: the rent waiting is paid out first, then the upgrade is spent and saved together ---------- */
Q.houseUpNext = town => { const n = Q.houseUp(town); return n < D.HOUSE_UPS.mult.length ? n : -1; };
Q.houseUpName = (town, i) => ((D.HOUSE_UPS.names[town] || [])[i]) || `Upgrade ${i + 1}`;
Q.houseUpCost = (town, i = Q.houseUpNext(town)) => { const h = D.HOUSES[town]; if (!h || i < 0) return null; const m = D.HOUSE_UPS.mult[i], out = {};
  for (const [k, n] of Object.entries(h.cost)) out[k] = Math.round(n * m); return out; };
Q.houseUpWhy = town => { if (off()) return 'Not in a forecast.'; if (!Q.houseOwned(town)) return 'Buy the house first.'; const i = Q.houseUpNext(town); if (i < 0) return 'Every upgrade is done.';
  const cost = Q.houseUpCost(town, i); return Q.buildReason ? Q.buildReason(cost) : (S().coins < cost.coins ? `You need ${fmt(cost.coins - S().coins)} more coins.` : ''); };
Q.houseUpgrade = town => { const why = Q.houseUpWhy(town); if (why) { if (!off() && Q.toast) Q.toast(why, true); return false; }
  const before = JSON.parse(JSON.stringify(S())), h = Z()[town], n = Q.houseHours(town), i = Q.houseUpNext(town), cost = Q.houseUpCost(town, i);
  if (n) { const paid = n * Q.houseRent(town); h.last = n >= Q.houseCap(town) ? GT() : h.last + n * HOUR; if (Q.addCoins) Q.addCoins(paid); else S().coins += paid; }
  for (const [k, c] of Object.entries(cost)) { if (!c) continue; if (k === 'coins') S().coins -= c; else Q.take(k, c); }
  h.up = i + 1;
  if (!commit(before, 'The upgrade could not be saved, so nothing was spent.')) return false;
  if (Q.sfx) Q.sfx('quest'); if (Q.log) Q.log(`${Q.houseUpName(town, i)} for the ${D.HOUSES[town].name.toLowerCase()} in ${D.TOWN[town].name}. Rent is now ${fmt(Q.houseRent(town))} an hour.`, 'good');
  Q.invDirty = true; if (Q.emit) Q.emit('house'); return true; };

/* ---------- the Town menu's dot: a strongbox that is full is something to do now ---------- */
const targets0 = Q.actionTargets;
if (targets0) Q.actionTargets = page => page === 'houses' ? (S() ? Q.housesOwned().filter(Q.houseFull).map(id => ({ page, id, kind: 'rent' })) : []) : targets0(page);

const A = Q.pixelArt; if (!A || !UI.V || typeof document === 'undefined' || !document.createElement('canvas').getContext) return;
/* ================= the pictures ================= */
const RW = 144, RH = 48, HERO_X = 54, FEET = 45, BOX = { x: 98, y: 30 };
const rooms = {};
/* each town's interior, side-on like the cottage's rooms (js/decor.js), painted at k times the detail it is shown at */
const LOOK = {
  willowbrook: { wall: '#8a7452', floor: '#6a4630', pat: 'timber', win: 'dusk', winX: 84 },
  mossbarrow: { wall: '#8e8466', floor: '#5e5a52', pat: 'dado', win: 'fields', winX: 84 },
  saltmere: { wall: '#3e5a70', floor: '#6e5a40', pat: 'boards', win: 'porthole', winX: 84 },
  ironpeak: { wall: '#4e525e', floor: '#46464e', pat: 'rock', win: 'niche', winX: 84 },
  gloomfen: { wall: '#54492e', floor: '#5e5038', pat: 'wattle', win: 'fen', winX: 84, slats: true },
  emberfall: { wall: '#3a2a2a', floor: '#2a2024', pat: 'basalt', win: 'lava', winX: 84 },
  skyreach: { wall: '#8e8a82', floor: '#7a4234', pat: 'plaster', win: 'arch', winX: 80 },
  hollow: { wall: '#433e52', floor: '#38323f', pat: 'blocks', win: 'gothic', winX: 84 }
};
A.houseRoomUrl = (town, k = 1, up = Q.houseUp(town)) => { const L = LOOK[town]; if (!L || !A.mix) return ''; const K = A.fineK ? A.fineK(k) : 1, ck = town + '@' + K + ':' + up; if (rooms[ck]) return rooms[ck];
  const c = K > 1 ? A.fineCanvas(RW, RH, K) : document.createElement('canvas'); if (K === 1) { c.width = RW; c.height = RH; }
  const x = c.getContext('2d'), mix = A.mix, q = 1 / K, f = (col, X, Y, w = 1, h = 1) => { x.fillStyle = col; x.fillRect(X, Y, w, h); };
  let seed = 7; for (const ch of town) seed = (seed * 31 + ch.charCodeAt(0)) | 0; const rnd = () => { seed = (Math.imul(seed ^ (seed >>> 15), 2246822507) + 0x6d2b79f5) | 0; return ((seed ^ (seed >>> 13)) >>> 0) / 4294967296; };
  const grain = (X, Y, w, h, col, n, o = {}) => { if (K === 1) return; const lt = mix(col, '#fff2c8', o.lt || .12), dk = mix(col, '#1a1838', o.dk || .2); for (let i = 0; i < w * h * n; i++) { const a = X + rnd() * w, b = Y + rnd() * h, len = o.len ? 1 + rnd() * o.len : q * (1 + (rnd() * 2 | 0));
    f(rnd() < .5 ? lt : dk, Math.round(a * K) / K, Math.round(b * K) / K, o.v ? q : len, o.v ? len : q); } };
  const ink = '#1a1014', lo = mix(L.wall, '#1a1838', .32), hi = mix(L.wall, '#fff2c8', .14), lt = c2 => mix(c2, '#fff2c8', .22), dk = c2 => mix(c2, '#1a1838', .35);
  /* ---- the wall and its own pattern ---- */
  f(L.wall, 0, 0, RW, 38); grain(0, 2, RW, 34, L.wall, .9, L.pat === 'boards' || L.pat === 'timber' ? { v: 1, len: 5 } : {});
  if (L.pat === 'timber') { for (const X of [0, 46, 120]) { f(ink, X, 0, 4, 38); f('#4a3020', X + q, 0, 4 - 2 * q, 38); f('#6a4a30', X + q, 0, 1, 38); } f(ink, 0, 2, RW, 4); f('#4a3020', 0, 2 + q, RW, 4 - 2 * q); f('#6a4a30', 0, 2 + q, RW, 1);
    for (const [a, b] of [[4, 6], [50, 6]]) for (let i = 0; i < 9; i++) f('#4a3020', a + i, b + i, 2, 1); }
  if (L.pat === 'dado') { f(dk(L.wall), 0, 25, RW, 1); f('#5a4028', 0, 26, RW, 12); for (let X = 3; X < RW; X += 7) { f(dk('#5a4028'), X, 26, 1, 12); f(lt('#5a4028'), X + 1, 26, q, 12); } f('#7a5a38', 0, 25, RW, 1); f(ink, 0, 2, RW, 3); f('#4a3424', 0, 2 + q, RW, 2); }
  if (L.pat === 'boards') for (let X = 2; X < RW; X += 6) { f(lo, X, 2, 1, 35); f(hi, X + 1, 2, K > 1 ? q : 1, 35); if (K > 1) for (let Y = 6 + (X % 4); Y < 36; Y += 11) f(dk(L.wall), X + 3, Y, q, q); }
  if (L.pat === 'rock') { for (let k2 = 0; k2 < 7; k2++) { const y0 = 4 + k2 * 5; for (let X = 0; X < RW; X += K > 1 ? q : 1) { const y = y0 + Math.round(Math.sin(X / 9 + k2) * 1.3); f(lo, X, y, K > 1 ? q : 1, K > 1 ? q * 2 : 1); if (rnd() > .9) f(hi, X, y - 1, K > 1 ? q : 1, K > 1 ? q : 1); } }
    for (let i = 0; i < 30; i++) { const a = rnd() * RW, b = 4 + rnd() * 30; f(dk(L.wall), a, b, 2, K > 1 ? q : 1); f(hi, a, b - (K > 1 ? q : 1), 1, K > 1 ? q : 1); } }
  if (L.pat === 'wattle') { for (let Y = 3; Y < 37; Y += 3) for (let X = (Y % 2) * 3; X < RW; X += 6) { f(lo, X, Y, 3, K > 1 ? q * 2 : 1); f(hi, X + 3, Y + 1, 3, K > 1 ? q : 1); } for (const X of [0, 46, 118]) { f(ink, X, 0, 4, 38); f('#5e4a2c', X + q, 0, 4 - 2 * q, 38); f('#7a6040', X + q, 0, 1, 38); } }
  if (L.pat === 'basalt' || L.pat === 'blocks') { const bh = L.pat === 'basalt' ? 6 : 7, bw = L.pat === 'basalt' ? 13 : 16;
    for (let Y = 2; Y < 38; Y += bh) { f(lo, 0, Y, RW, K > 1 ? 2 * q : 1); if (K > 1) f(hi, 0, Y + 2 * q, RW, q); for (let X = ((Y / bh) | 0) % 2 ? bw / 2 : 0; X < RW; X += bw) { f(lo, X, Y, K > 1 ? 2 * q : 1, bh); if (K > 1) f(hi, X + 2 * q, Y + 2 * q, q, bh - 2 * q); } }
    if (L.pat === 'basalt') for (let i = 0; i < 9; i++) { let a = 4 + rnd() * 136, b = 6 + rnd() * 26; for (let s = 0; s < 6; s++) { f(s % 2 ? '#ff8a3a' : '#c84a1e', a, b, K > 1 ? q : 1, K > 1 ? q * 2 : 1); a += rnd() < .5 ? -.5 : .5; b += 1; } } }
  if (L.pat === 'plaster') { for (let i = 0; i < 40; i++) f(rnd() < .5 ? hi : lo, rnd() * RW, 4 + rnd() * 30, 2, K > 1 ? q : 1); f(ink, 0, 2, RW, 2); f('#6a5040', 0, 2 + q, RW, 2 - 2 * q); }
  f(ink, 0, 0, RW, 2); f(mix(L.wall, '#1a1838', .5), 0, 36, RW, 2);
  /* ---- the window, in the town's character ---- */
  const wx = L.winX, frameW = (X, Y, w, h, col = '#6a4428') => { f(ink, X - q, Y - q, w + 2 * q, h + 2 * q); if (K === 1) f(ink, X - 1, Y - 1, w + 2, h + 2); f(col, X, Y, w, h); };
  const stars = (X, Y, w, h, n) => { for (let i = 0; i < n; i++) f(i % 3 ? '#c8c0a8' : '#ffffff', X + rnd() * w, Y + rnd() * h, K > 1 ? q : 1, K > 1 ? q : 1); };
  if (L.win === 'dusk' || L.win === 'fields' || L.win === 'lava' || L.win === 'fen') { frameW(wx, 6, 16, 14); const sky = L.win === 'lava' ? '#4a1a1a' : L.win === 'fen' ? '#1e3a34' : '#2e3a62';
    f(sky, wx + 1, 7, 14, 12); f(L.win === 'lava' ? '#8a2a14' : L.win === 'fen' ? '#2a4a3a' : '#4a4a72', wx + 1, 13, 14, 6);
    if (L.win === 'fields') { f('#8a6a2a', wx + 1, 15, 14, 4); f('#b08a3a', wx + 1, 15, 14, 1); stars(wx + 2, 8, 12, 4, 5); }
    else if (L.win === 'lava') { x.fillStyle = '#1a1214'; x.beginPath(); x.moveTo(wx + 1, 17); x.lineTo(wx + 7, 9); x.lineTo(wx + 10, 9); x.lineTo(wx + 15, 17); x.fill(); f('#ff8a3a', wx + 7, 9, 3, 1); f('#ffd070', wx + 8, 9, 1, K > 1 ? q : 1); f('#ff6a2a', wx + 1, 17, 14, 2); }
    else if (L.win === 'fen') { for (const [a, b] of [[wx + 3, 10], [wx + 9, 8], [wx + 12, 12], [wx + 5, 15]]) f('#c8f070', a, b, K > 1 ? q * 2 : 1, K > 1 ? q * 2 : 1); f('#2e5048', wx + 1, 17, 14, 2); for (let i = 0; i < 4; i++) f('#3a5a2a', wx + 2 + i * 3, 14, 1, 5); }
    else stars(wx + 2, 8, 12, 5, 6);
    f('#6a4428', wx + 7, 7, 2, 12); f('#6a4428', wx + 1, 12, 14, 1); f('#9b6a3e', wx, 20, 16, 1); if (K > 1) { f('#8a6038', wx + 7, 7, q, 12); f('rgba(200,220,255,.14)', wx + 2, 7, 2 * q, 10); } }
  if (L.win === 'porthole') { const cx = wx + 8, cy = 13; x.fillStyle = ink; x.beginPath(); x.ellipse(cx, cy, 8.5, 8.5, 0, 0, 7); x.fill(); x.fillStyle = '#9a7a3a'; x.beginPath(); x.ellipse(cx, cy, 7.5, 7.5, 0, 0, 7); x.fill(); x.fillStyle = '#d8b050'; x.beginPath(); x.ellipse(cx - .5, cy - .5, 7, 7, 0, Math.PI, Math.PI * 1.5); x.lineTo(cx, cy); x.fill();
    x.fillStyle = '#22325a'; x.beginPath(); x.ellipse(cx, cy, 5.5, 5.5, 0, 0, 7); x.fill(); x.fillStyle = '#1e4a6a'; x.fillRect(cx - 5.5, cy + 1, 11, 4.5); f('#e8e0c0', cx + 2, cy - 3, 2, 2); f('#c8d8e8', cx + 2, cy + 2, 2, K > 1 ? q : 1); f('#7aa8c8', cx - 3, cy + 3, 3, K > 1 ? q : 1);
    for (const [a, b] of [[cx - 7, cy], [cx + 6.5, cy], [cx, cy - 7], [cx, cy + 6.5]]) f('#5a4418', a, b, 1, 1); }
  if (L.win === 'niche') { f(ink, wx - 1, 6, 18, 18); f('#2a2228', wx, 8, 16, 16); x.fillStyle = '#2a2228'; x.beginPath(); x.ellipse(wx + 8, 8, 8, 4, 0, Math.PI, 0); x.fill(); f('#3a2a20', wx + 2, 22, 12, 2);
    f('#2a1c14', wx + 6, 13, 4, 8); f('#ffb040', wx + 7, 15, 2, 4); f('#fff0b0', wx + 7, 16, 1, 2); for (let r = 9; r > 2; r -= 2) { x.fillStyle = 'rgba(255,170,70,.07)'; x.beginPath(); x.ellipse(wx + 8, 17, r, r * .8, 0, 0, 7); x.fill(); } }
  if (L.win === 'arch') { const w = 22; f(ink, wx - 1, 6, w + 2, 22); x.fillStyle = ink; x.beginPath(); x.ellipse(wx + w / 2, 7, w / 2 + 1, 6, 0, Math.PI, 0); x.fill();
    const sky = (Y, h, col) => f(col, wx, Y, w, h); x.fillStyle = '#4a3a6a'; x.beginPath(); x.ellipse(wx + w / 2, 7, w / 2, 5, 0, Math.PI, 0); x.fill(); sky(7, 6, '#4a3a6a'); sky(13, 5, '#8a5a7a'); sky(18, 9, '#c8806a');
    x.fillStyle = '#5a6070'; x.beginPath(); x.moveTo(wx, 22); x.lineTo(wx + 7, 14); x.lineTo(wx + 12, 19); x.lineTo(wx + 16, 15); x.lineTo(wx + w, 21); x.lineTo(wx + w, 27); x.lineTo(wx, 27); x.fill(); f('#dfe6f2', wx + 6, 14, 3, 1);
    for (const [a, b, r] of [[wx + 4, 24, 4], [wx + 15, 25, 5]]) { x.fillStyle = '#c8c2d6'; x.beginPath(); x.ellipse(a, b, r, 1.8, 0, 0, 7); x.fill(); } f('#9b8a6e', wx - 1, 27, w + 2, 1); stars(wx + 3, 4, 16, 5, 4); }
  if (L.win === 'gothic') { const w = 16; f(ink, wx - 1, 8, w + 2, 22); x.fillStyle = ink; x.beginPath(); x.moveTo(wx - 1, 9); x.lineTo(wx + w / 2, 1); x.lineTo(wx + w + 1, 9); x.fill();
    x.fillStyle = '#1e1a34'; x.beginPath(); x.moveTo(wx, 9); x.lineTo(wx + w / 2, 2.5); x.lineTo(wx + w, 9); x.fill(); f('#1e1a34', wx, 9, w, 20); f('#2a2448', wx, 20, w, 9);
    x.fillStyle = '#e8e4d0'; x.beginPath(); x.ellipse(wx + 11, 10, 2.6, 2.6, 0, 0, 7); x.fill(); x.fillStyle = '#1e1a34'; x.beginPath(); x.ellipse(wx + 12.2, 9.4, 2.2, 2.2, 0, 0, 7); x.fill();
    f('#3a3448', wx + 7, 3, 2, 26); f('#3a3448', wx, 16, w, 1); stars(wx + 1, 5, 6, 10, 4); }
  /* ---- the props, each in the town's character, clear of the hero and the strongbox ---- */
  const P = {
    willowbrook: () => { /* the hearth, and a jug on a little table */ f(ink, 9, 13, 32, 25); f('#6a6a74', 10, 14, 30, 24); for (let Y = 15; Y < 38; Y += 4) for (let X = 10 + (Y % 8 ? 2 : 0); X < 40; X += 6) { f('#4a4a54', X, Y, 1, 3); f('#8a8a94', X + 1, Y, 4, K > 1 ? q : 1); }
      f('#7a5232', 7, 12, 36, 2); f('#a67a48', 7, 12, 36, K > 1 ? q : 1); f(ink, 15, 22, 20, 16); f('#1a1010', 16, 23, 18, 15); f('#5a3a22', 17, 35, 16, 2);
      for (const [a, h, col] of [[18, 9, '#c84a1e'], [21, 12, '#ff8a3a'], [24, 10, '#ffb040'], [27, 13, '#ff8a3a'], [30, 8, '#c84a1e']]) f(col, a, 35 - h, 3, h); f('#fff0a0', 24, 29, 2, 6); f('#ffd070', 27, 26, 1, 4);
      f('#e8dcc0', 33, 8, 2, 4); f('#ffd060', 33, 7, 1, 1);
      f(ink, 121, 29, 20, 2); f('#8a6038', 122, 29, 18, 1); f('#5a3e26', 123, 31, 2, 7); f('#5a3e26', 137, 31, 2, 7); f(ink, 127, 22, 7, 7); f('#b8603a', 128, 23, 5, 6); f('#d8885a', 128, 23, 1, 4); f('#b8603a', 133, 24, 2, 1); },
    mossbarrow: () => { /* the dresser with plates, bunches drying on the beam, a butter churn */ f(ink, 7, 9, 34, 29); f('#6e4a2c', 8, 10, 32, 28); f('#8a6038', 8, 10, 32, 1); for (const Y of [18, 26]) { f('#4a3020', 8, Y, 32, 1); f('#a67a48', 8, Y + 1, 32, K > 1 ? q : 1); }
      for (const [a, b, col] of [[11, 12, '#d8d0c0'], [19, 12, '#3f6fb0'], [27, 12, '#d8d0c0'], [35, 12, '#3f6fb0'], [13, 20, '#c8584a'], [23, 20, '#d8d0c0'], [33, 20, '#c8584a']]) { x.fillStyle = col; x.beginPath(); x.ellipse(a, b + 2.5, 3, 3, 0, 0, 7); x.fill(); f('#f0eadc', a - 1, b + 1, 1, 1); }
      f('#3a2818', 10, 28, 28, 9); f('#5a3e26', 24, 28, 1, 9); f('#e8b84a', 22, 32, 1, 1); f('#e8b84a', 26, 32, 1, 1);
      for (const a of [48, 60, 124, 136]) { f('#6a5a2a', a, 5, 1, 2); for (let i = 0; i < 5; i++) f(i % 2 ? '#c8a848' : '#a8884a', a - 2 + i, 7, 1, 6 + (i % 3)); f('#4a7a3a', a - 1, 6, 3, 1); }
      f(ink, 125, 24, 10, 14); f('#8a6a46', 126, 25, 8, 13); f('#a8845a', 126, 25, 1, 13); f('#5a4a3a', 126, 28, 8, 1); f('#5a4a3a', 126, 34, 8, 1); f('#6a4a2c', 129, 18, 2, 7); f('#8a6038', 127, 18, 6, 1); },
    saltmere: () => { /* a net drying on the wall, a coil of rope, a ship's lantern, a sea chest */ for (let X = 4; X < 44; X += 3) { const sag = Math.round(Math.sin((X - 4) / 40 * Math.PI) * 7); f('#9a8a6a', X, 4, K > 1 ? q : 1, 10 + sag); }
      for (let Y = 5; Y < 20; Y += 3) for (let X = 4; X < 44; X += K > 1 ? q : 1) { const sag = Math.round(Math.sin((X - 4) / 40 * Math.PI) * 7); if (Y < 14 + sag) f('#9a8a6a', X, Y + (X % 3 === 0 ? 0 : 0), K > 1 ? q : 1, K > 1 ? q : 1); }
      for (const [a, b] of [[4, 4], [43, 4], [24, 4]]) f('#6a4428', a - 1, b - 1, 3, 2); f('#c8b070', 22, 12, 3, 3);
      for (let r = 7; r > 1; r -= 1.5) { x.strokeStyle = r % 3 < 1.5 ? '#a8885a' : '#8a6a42'; x.lineWidth = K > 1 ? 1 : 1; x.beginPath(); x.ellipse(18, 35, r * 1.6, r * .5, 0, 0, 7); x.stroke(); }
      f('#3a2a1a', 130, 2, 1, 4); f(ink, 126, 6, 9, 11); f('#3a3640', 127, 7, 7, 9); f('#ffd070', 128, 9, 5, 5); f('#fff2a0', 129, 10, 2, 2); f('#3a3640', 128, 11, 5, 1); for (let r = 12; r > 3; r -= 3) { x.fillStyle = 'rgba(255,200,100,.06)'; x.beginPath(); x.ellipse(130, 12, r, r, 0, 0, 7); x.fill(); }
      f(ink, 119, 27, 22, 11); f('#5a6a7a', 120, 28, 20, 10); f('#7a8a9a', 120, 28, 20, 1); f('#3a4a5a', 120, 32, 20, 1); f('#c8a040', 129, 30, 2, 3); },
    ironpeak: () => { /* a hearth cut in the rock, an iron sconce, a stone bench with a fur on it */ f(ink, 8, 16, 30, 22); f('#3a3a44', 9, 17, 28, 21); x.fillStyle = '#1a1010'; x.beginPath(); x.ellipse(23, 26, 10, 7, 0, Math.PI, 0); x.fill(); f('#1a1010', 13, 26, 20, 12);
      for (const [a, h, col] of [[15, 6, '#8a2a14'], [18, 9, '#c84a1e'], [21, 7, '#ff8a3a'], [25, 10, '#ffb040'], [29, 6, '#c84a1e']]) f(col, a, 37 - h, 3, h); f('#fff0a0', 25, 31, 2, 5); f('#2a1c14', 15, 36, 16, 2);
      f('#5a5e6a', 46, 10, 2, 8); f('#5a5e6a', 44, 17, 6, 2); f('#e8dcc0', 46, 13, 2, 4); f('#ffd060', 46, 12, 1, 1);
      f(ink, 117, 30, 24, 8); f('#6a6a74', 118, 31, 22, 7); f('#8a8a94', 118, 31, 22, 1); f(ink, 119, 26, 18, 5); f('#8a6a4a', 120, 27, 16, 4); f('#b08a62', 120, 27, 16, 1); for (let X = 121; X < 136; X += 3) f('#6a4a32', X, 29, 1, 2); },
    gloomfen: () => { /* eels drying, a shelf of jars, a green lantern, an oar against the wall */ f('#4a3a26', 6, 4, 36, 1); for (const a of [9, 16, 23]) { f('#2a3a2a', a, 5, 1, 2); f('#5a6a4a', a - 1, 7, 3, 10); f('#7a8a5a', a - 1, 7, 1, 10); f('#3a4a2a', a, 17, 1, 2); }
      f(ink, 8, 22, 34, 2); f('#6a5a3a', 8, 22, 34, 1); for (const [a, col] of [[10, '#7aa040'], [17, '#c89a30'], [24, '#a0506a'], [31, '#7aa040'], [37, '#5a8aa0']]) { f(ink, a - 1, 15, 6, 7); f(col, a, 16, 4, 6); f('#e8dcb8', a, 15, 4, 1); f(mix(col, '#fff2c8', .4), a, 17, 1, 3); }
      f('#3a2a1a', 34, 2, 1, 6); f(ink, 31, 8, 8, 9); f('#3a3a2a', 32, 9, 6, 7); f('#b8f088', 33, 10, 4, 5); f('#f0ffd0', 34, 11, 1, 2); for (let r = 12; r > 3; r -= 3) { x.fillStyle = 'rgba(180,240,130,.06)'; x.beginPath(); x.ellipse(35, 13, r, r, 0, 0, 7); x.fill(); }
      x.strokeStyle = ink; x.lineWidth = 3; x.beginPath(); x.moveTo(124, 37); x.lineTo(138, 6); x.stroke(); x.strokeStyle = '#8a6a42'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(124, 37); x.lineTo(138, 6); x.stroke(); f(ink, 121, 30, 7, 8); f('#8a6a42', 122, 31, 5, 7); },
    emberfall: () => { /* a brazier, a rack of tongs and an obsidian jar */ f(ink, 17, 30, 20, 3); f('#4e3436', 18, 30, 18, 2); f(ink, 21, 32, 12, 6); f('#4e3436', 22, 33, 10, 5); f('#6e5456', 22, 33, 1, 5);
      for (const [a, h, col] of [[19, 6, '#c84a1e'], [22, 10, '#ff8a3a'], [26, 12, '#ffb040'], [30, 8, '#ff8a3a'], [33, 5, '#c84a1e']]) f(col, a, 30 - h, 3, h); f('#fff0a0', 26, 23, 2, 5); for (let r = 16; r > 4; r -= 4) { x.fillStyle = 'rgba(255,120,40,.06)'; x.beginPath(); x.ellipse(27, 24, r, r * .8, 0, 0, 7); x.fill(); }
      f('#2a1c1c', 44, 8, 2, 14); for (const a of [41, 46]) f('#7a7e8a', a, 10, 1, 12); f(ink, 118, 26, 14, 12); x.fillStyle = '#1a1420'; x.beginPath(); x.ellipse(125, 32, 6, 6, 0, 0, 7); x.fill(); f('#1a1420', 123, 24, 4, 4); f('#8a7aa8', 122, 29, 1, 3); f('#c8b8e8', 122, 29, 1, 1);
      f(ink, 133, 30, 8, 8); f('#5a3a32', 134, 31, 6, 7); f('#7a5248', 134, 31, 1, 7); },
    skyreach: () => { /* prayer flags across the wall, a small shrine shelf, a cushion, rolled mats */ for (let X = 4; X < 72; X += K > 1 ? q : 1) { const y = 4 + Math.round(Math.sin((X - 4) / 68 * Math.PI) * 6 * K) / K; f('#5a4a3a', X, y, K > 1 ? q : 1, K > 1 ? q : 1); }
      ['#c8402e', '#e8c040', '#3a8a4a', '#3a6ab0', '#e8e0d0', '#c8402e', '#e8c040', '#3a8a4a'].forEach((col, i) => { const X = 7 + i * 8, y = 4 + Math.round(Math.sin((X - 4) / 68 * Math.PI) * 6); f(ink, X - q, y, 5 + 2 * q, 5 + q); f(col, X, y + q, 5, 5 - q); f(mix(col, '#fff2c8', .3), X, y + q, 1, 4); });
      f(ink, 9, 21, 30, 2); f('#8a6a4a', 10, 21, 28, 1); f(ink, 14, 15, 6, 6); f('#d8a840', 15, 16, 4, 5); f('#fff0b0', 15, 16, 1, 2); f('#4a4040', 28, 18, 3, 3); f('#e8e8f0', 29, 13, K > 1 ? q : 1, 5);
      f(ink, 13, 33, 24, 5); f('#a8402e', 14, 34, 22, 4); f('#c8603e', 14, 34, 22, 1); f('#e8c040', 24, 35, 2, 1);
      for (const [a, col] of [[120, '#c8a878'], [128, '#a88858'], [136, '#c8a878']]) { f(ink, a - 1, 24, 8, 14); f(col, a, 25, 6, 13); f(mix(col, '#fff2c8', .3), a, 25, 1, 13); f(mix(col, '#1a1838', .3), a, 29, 6, 1); f(mix(col, '#1a1838', .3), a, 34, 6, 1); } },
    hollow: () => { /* cobwebs, a candelabra, a tattered banner */ for (const [cx, dir] of [[0, 1], [RW, -1]]) { for (let i = 0; i < 10; i += K > 1 ? q : 1) { f('#a8a0b8', cx + dir * i, 2 + i * .9, K > 1 ? q : 1, K > 1 ? q : 1); f('#a8a0b8', cx + dir * i * .5, 2 + i * 1.4, K > 1 ? q : 1, K > 1 ? q : 1); }
        for (const r of [4, 8]) for (let t = 0; t <= 1; t += .05) f('#8a8098', cx + dir * r * Math.cos(t * 1.2), 2 + r * Math.sin(t * 1.2) * 1.1, K > 1 ? q : 1, K > 1 ? q : 1); }
      f(ink, 25, 18, 3, 20); f('#8a8090', 26, 18, 1, 20); f(ink, 19, 36, 15, 2); f('#6a6078', 20, 36, 13, 1); f(ink, 18, 17, 17, 2); f('#8a8090', 19, 17, 15, 1);
      for (const a of [19, 26, 33]) { f('#e8e0d0', a, 11, 2, 6); f('#ffd060', a, 9, 1, 2); f('#fff0a0', a + 1, 10, 1, 1); for (let r = 6; r > 2; r -= 2) { x.fillStyle = 'rgba(255,210,120,.06)'; x.beginPath(); x.ellipse(a + 1, 10, r, r, 0, 0, 7); x.fill(); } }
      f('#2a2234', 121, 2, 1, 3); f(ink, 119, 4, 16, 22); f('#5a2a3a', 120, 5, 14, 19); f('#7a3a4a', 120, 5, 1, 19); f('#c8a040', 125, 10, 4, 4); f('#5a2a3a', 120, 24, 4, 3); f('#5a2a3a', 127, 24, 3, 2); f('#5a2a3a', 132, 24, 2, 4); f('#2a1a24', 124, 20, 2, 2); }
  };
  P[town] && P[town]();
  /* ---- the floor ---- */
  f(L.floor, 0, 38, RW, 10); grain(0, 39, RW, 8, L.floor, 1.1, { len: 5 }); f(mix(L.floor, '#fff2c8', .14), 0, 38, RW, 1); if (K > 1) f(mix(L.floor, '#fff2c8', .3), 0, 38, RW, q);
  if (L.slats) for (let X = 4; X < RW; X += 6) { f('#1e3a34', X, 39, 1, 9); if (K > 1) f('#2e5048', X, 44, q, 2); }
  else if (/rock|basalt|blocks|dado/.test(L.pat)) { for (let X = 9; X < RW; X += 18) f(mix(L.floor, '#1a1838', .4), X, 39, 1, 9); f(mix(L.floor, '#1a1838', .35), 0, 43, RW, K > 1 ? q : 1); if (L.pat === 'basalt') for (let i = 0; i < 10; i++) f('#8a7aa8', rnd() * RW, 40 + rnd() * 6, K > 1 ? q : 1, K > 1 ? q : 1); }
  else if (town === 'skyreach') { for (let X = 0; X < RW; X += 8) f(mix(L.floor, '#1a1838', .35), X, 39, K > 1 ? q : 1, 9); f(mix(L.floor, '#1a1838', .35), 0, 43, RW, K > 1 ? q : 1); }
  else for (let X = 7; X < RW; X += 12) f(mix(L.floor, '#1a1838', .35), X, 39, 1, 9);
  f(mix(L.floor, '#1a1838', .4), 0, 47, RW, 1);
  /* ---- the upgrades: a rug on the floor, a picture over the hero, a lamp hung by the strongbox ---- */
  const tint = mix(L.wall, '#c84a3a', .55);
  if (up >= 1) { f(ink, 44, 41, 74, 5); f(tint, 45, 41, 72, 4); f(lt(tint), 45, 41, 72, K > 1 ? q : 1); for (let X = 48; X < 116; X += 6) f(dk(tint), X, 42.5, 3, 1); f(mix(tint, '#e8d8a0', .5), 47, 43.5, 68, K > 1 ? q : 1);
    for (const X of [44, 117]) for (let Y = 41; Y < 46; Y += 1.5) f('#e8d8a0', X - (X > 100 ? 0 : 1), Y, 1, K > 1 ? q : 1); }
  if (up >= 2) { const px = 62; f(ink, px, 3, 18, 10); f('#8a6038', px + 1, 4, 16, 8); f('#c8a060', px + 1, 4, 16, K > 1 ? q : 1); f(mix(L.wall, '#3a5a8a', .5), px + 3, 6, 12, 4); f('#6a8a4a', px + 3, 8, 12, 2); f('#e8d8a0', px + 10, 6, 2, 1); }
  if (up >= 3) { const lx = L.win === 'arch' ? 3 : 0; x.save(); x.translate(lx, 0); for (let r = 16; r > 3; r -= 3) { x.fillStyle = 'rgba(255,200,110,.07)'; x.beginPath(); x.ellipse(111.5, 12, r, r * .9, 0, 0, 7); x.fill(); }
    f('#2a2228', 111, 2, 1, 5); f(ink, 107, 6, 9, 2); f('#c8963a', 108, 6.5, 7, 1); f(ink, 107, 8, 9, 9); f('#8a6a2a', 108, 8, 7, 8); f('#ffd070', 109, 9, 5, 6); f('#fff2a0', 110, 10, 3, 3);
    f('#8a6a2a', 111, 8, 1, 8); f(ink, 107, 17, 9, 2); f('#c8963a', 108, 17, 7, 1); f('#e8b850', 108, 6.5, 2, K > 1 ? q : 1); x.restore(); }
  /* a soft shadow where the hero stands and under the strongbox */
  x.fillStyle = 'rgba(6,8,14,.35)'; x.beginPath(); x.ellipse(HERO_X + 12, FEET - .5, 9, 1.6, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(BOX.x + 8, 45, 8, 1.4, 0, 0, 7); x.fill();
  if (A.dusk) A.dusk(c);
  const u = c.toDataURL(); if (K > 1) { if (A.setLogical) A.setLogical(u, RW, RH); if (A.fineNote) A.fineNote({ what: 'house-room', key: town, k: K, w: c.width, h: c.height }, c); }
  return (rooms[ck] = u); };

/* the strongbox: an oak box with iron bands, its lid thrown back, coins up to the brim and over it as it fills (0 to 4) */
const boxSprite = lvl => { const s = A.Spr(16, 16), rp = c => A.ramp(c), OAK = rp('#8a5a34'), OAKD = rp('#5e3a22'), IRON = A.ramp('#7a828c', { gl: .7 }), BRASS = A.ramp('#e6b84a', { gl: .78 }), GOLD = A.ramp('#f0c040', { gl: .85 }), DARK = rp('#2a1810');
  s.poly([[2, 9], [3, 3], [13, 3], [14, 9]], OAKD); s.rect(3, 4, 10, 1, IRON); s.rect(7, 3, 2, 6, IRON);
  s.rect(3, 8, 10, 2, DARK);
  if (lvl >= 1) for (const X of [4, 8, 11]) s.dot(X, 9, GOLD);
  if (lvl >= 2) { s.rect(3, 9, 10, 1, GOLD); s.rect(4, 8, 8, 1, GOLD); }
  if (lvl >= 3) { s.rect(3, 8, 10, 2, GOLD); s.rect(4, 7, 8, 1, GOLD); s.fix(6, 8, '#fff4b0'); s.fix(10, 7, '#fff4b0'); }
  if (lvl >= 4) { s.ell(8, 7, 6, 2.6, GOLD); s.rect(6, 4, 4, 2, GOLD); s.fix(7, 4, '#fff8d0'); s.fix(5, 6, '#fff4b0'); s.fix(11, 6, '#fff4b0'); s.dot(1, 15, GOLD); s.dot(14, 15, GOLD); }
  s.rect(2, 10, 12, 6, OAK); s.rect(2, 10, 1, 6, IRON); s.rect(13, 10, 1, 6, IRON); s.rect(2, 12, 12, 1, IRON); s.rect(7, 11, 2, 3, BRASS); s.fix(8, 13, '#2a1c10');
  return s; };
A.houseBoxUrl = (lvl, k = 1) => { const K = A.fineK ? A.fineK(k) : 1; return K > 1 && A.fineUrl ? A.fineUrl('housebox:' + lvl, K, () => boxSprite(lvl)) : A.url('housebox:' + lvl, () => boxSprite(lvl)); };
/* how full the strongbox looks: 0 empty, then a quarter at a time */
Q.houseBoxLevel = town => { const n = Q.houseHours(town); return n <= 0 ? 0 : Math.min(4, Math.ceil(n / Q.houseCap(town) * 4)); };
/* the house from the street, for its 64 px card: the same drawing as the town scene's plot (js/town_scene.js) */
const fronts = {};
A.houseFrontUrl = (town, owned) => { const key = town + (owned ? ':own' : ':sale'); if (fronts[key]) return fronts[key]; if (!A.townBuilding || !A.houseLook || !A.townAt) return '';
  const b = A.townAt(1, () => A.townBuilding(A.houseLook(town, owned))), c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  const w = b.c.lw || b.c.width, h = b.c.lh || b.c.height; x.drawImage(b.c, Math.round((64 - w) / 2), Math.max(0, 62 - h), w, h);
  return (fronts[key] = c.toDataURL()); };

/* ================= the Houses tab (Town) ================= */
const reached = t => !!(Q.townUnlocked ? Q.townUnlocked(t) : (S().towns || {})[t]);
const pickTown = () => { const ids = D.TOWNS.map(t => t.id); if (!ids.includes(UI.tab.houseTown)) UI.tab.houseTown = ids.find(Q.houseFull) || (ids.includes(S().town) ? S().town : ids[0]); return UI.tab.houseTown; };
/* the room's scale: 6 (one hand-drawn 72 x 96 hero art pixel every 2 page px), 3 on short or narrower windows */
const sceneK = () => { const m = window.matchMedia, h = document.documentElement.classList; return h.contains('short') || h.contains('lw-1600') ? 3 : 6; };
Q.houseSceneK = sceneK;
const look = () => (S() && S().look) || {};
UI.houseScene = town => { const rk = sceneK(), f = rk / 3, M = A.fineK ? A.fineK(f) : 1, owned = Q.houseOwned(town), lvl = owned ? Q.houseBoxLevel(town) : 0;
  const hero = Q.heroFineUrl ? Q.heroFineUrl(look(), 'front', 0, null, M) : ''; const h = D.HOUSES[town];
  return `<div class="house-scene" style="--hk:${rk}" role="img" aria-label="Inside the ${esc(h.name.toLowerCase())}${owned ? `: the strongbox is ${['empty', 'a quarter full', 'half full', 'nearly full', 'full'][lvl]}` : ''}">
    <img class="pxa hs-bg" src="${A.houseRoomUrl(town, rk)}" width="${RW}" height="${RH}" alt="" draggable="false">
    ${hero ? `<img class="pxa hs-hero" src="${hero}" style="--x:${HERO_X};--y:${FEET - 32}" alt="" draggable="false">` : ''}
    ${owned ? `<img class="pxa hs-box" data-lvl="${lvl}" src="${A.houseBoxUrl(lvl, rk)}" style="--x:${BOX.x};--y:${BOX.y}" alt="" draggable="false">` : ''}</div>`; };
const rowState = t => { if (!reached(t)) return `Reach ${esc(D.TOWN[t].name)}`; if (!Q.houseOwned(t)) return `For sale at ${fmt(D.HOUSES[t].cost.coins)} coins`;
  return Q.houseFull(t) ? 'Strongbox full' : `${fmt(Q.houseRent(t))} coins an hour`; };
/* the upgrades under the rent: each one done, then the next with its needs and one button */
const upHtml = t => { const n = Q.houseUp(t), i = Q.houseUpNext(t), all = D.HOUSE_UPS.mult.length, base = (D.HOUSES[t] || {}).rent || 0;
  const done = Array.from({ length: n }, (_, k) => `<li class="hu-done">${esc(Q.houseUpName(t, k))}</li>`).join('');
  if (i < 0) return `<div class="house-ups"><small class="k">Upgrades ${n} / ${all}</small><ul class="hu-list">${done}</ul></div>`;
  const cost = Q.houseUpCost(t, i), why = Q.houseUpWhy(t), add = Math.round(base * D.HOUSE_UPS.rent);
  return `<div class="house-ups"><small class="k">Upgrades ${n} / ${all}</small>${done ? `<ul class="hu-list">${done}</ul>` : ''}
    <p class="hu-next"><b>${esc(Q.houseUpName(t, i))}</b>: rent +${fmt(add)} an hour, strongbox +${D.HOUSE_UPS.hours} hours.</p>
    ${UI.buildMats ? `<div class="build-needs">${UI.buildMats(cost)}</div>` : ''}
    <div class="btnrow">${why ? `<small class="hc-why">${esc(why)}</small>` : ''}<button class="btn" data-do="houseup" data-a="${t}" ${why ? 'disabled' : ''}>Add ${esc(Q.houseUpName(t, i).toLowerCase())} for ${UI.money ? UI.money(cost.coins) : fmt(cost.coins)}</button></div></div>`; };
UI.V.houses = () => { const cur = pickTown();
  const rows = D.TOWNS.map(T => { const t = T.id, on = t === cur, own = Q.houseOwned(t), ok = reached(t);
    return `<button class="hroom houses-row ${on ? 'on' : ''} ${own ? 'owned' : ''} ${Q.houseFull(t) ? 'full' : ''}" data-do="housepick" data-a="${t}" aria-pressed="${on}"><span class="hr-art"><img class="pxa ${ok ? '' : 'sil'}" src="${A.houseFrontUrl(t, own)}" width="64" height="64" alt="" draggable="false"></span><b>${esc(T.name)}</b><small>${rowState(t)}</small></button>`; }).join('');
  const h = D.HOUSES[cur], own = Q.houseOwned(cur), ok = reached(cur), why = own ? '' : Q.houseWhy(cur);
  const tip = `text:The strongbox holds ${Q.houseCap(cur)} hours of rent. Rent comes in by the hour, also while you are away.`;
  const body = own ? `<div class="hc-rent"><span class="hc-fig" data-tip="${esc(tip)}">${Q.ico ? Q.ico('coin') : ''}<b>${fmt(Q.houseRent(cur))}</b> coins an hour</span>
      <span class="hc-fig" data-tip="${esc(tip)}">Strongbox <b class="mono" data-b="housebox:${cur}">${fmt(Q.houseBox(cur))} / ${fmt(Q.houseBoxMax(cur))}</b></span>
      <button class="btn primary" data-do="houserent" data-a="${cur}" data-b="houseget:${cur}" ${Q.houseBox(cur) ? '' : 'disabled'}>Collect</button></div>${upHtml(cur)}`
    : `<div class="hc-rent"><span class="hc-fig" data-tip="${esc(tip)}">${Q.ico ? Q.ico('coin') : ''}Rent <b>${fmt(h.rent)}</b> coins an hour</span></div>
      ${UI.buildMats ? `<div class="build-needs">${UI.buildMats(h.cost)}</div>` : ''}
      <div class="btnrow"><button class="btn" data-do="housebuy" data-a="${cur}" ${why ? 'disabled' : ''}>Buy for ${UI.money ? UI.money(h.cost.coins) : fmt(h.cost.coins)}</button>${why ? `<small class="hc-why">${esc(why)}</small>` : ''}</div>`;
  return `<div class="houses-layout"><nav class="panel houses-list" aria-label="Houses"><div class="phead"><h2>Houses</h2></div><div class="houses-rows">${rows}</div></nav>
    <section class="panel house-card ${own ? 'owned' : ''}"><div class="phead"><div><small class="k">${esc(D.TOWN[cur].name)}${own ? ', yours' : ok ? ', for sale' : ''}</small><h2>${esc(h.name)}</h2></div></div>
      <p class="hc-line">${esc(h.line)}</p>${UI.houseScene(cur)}${body}</section></div>`; };
/* the strongbox's figure and Collect follow the game clock without a redraw */
UI.B = UI.B || {};
UI.B.housebox = (e, t) => { if (S()) UI.set ? UI.set(e, `${fmt(Q.houseBox(t))} / ${fmt(Q.houseBoxMax(t))}`) : (e.textContent = `${fmt(Q.houseBox(t))} / ${fmt(Q.houseBoxMax(t))}`);
  const img = e.closest('.house-card') && e.closest('.house-card').querySelector('.hs-box'), lvl = Q.houseBoxLevel(t); if (img && +img.dataset.lvl !== lvl) { img.dataset.lvl = lvl; img.src = A.houseBoxUrl(lvl, sceneK()); } };
UI.B.houseget = (e, t) => { const on = Q.houseBox(t) > 0; if (e.disabled === on) e.disabled = !on; };
UI.DO = UI.DO || {};
UI.DO.housepick = t => { if (!D.HOUSES[t]) return; UI.tab.houseTown = t; if (Q.sfx) Q.sfx('page'); if (UI.view === 'houses') UI.render(false); else Q.go('houses'); };
UI.DO.housebuy = t => { if (Q.houseBuy(t)) { if (UI.renderHud) UI.renderHud(); UI.render(false); } };
UI.DO.houseup = t => { if (Q.houseUpgrade(t)) { if (UI.renderHud) UI.renderHud(); UI.render(false); } };
UI.DO.houserent = t => { const n = Q.houseCollect(t); if (n) { if (Q.log) Q.log(`You collect ${fmt(n)} coins of rent in ${D.TOWN[t].name}.`, 'good'); if (UI.renderHud) UI.renderHud(); UI.render(false); } };
/* a menu dot opens the house whose strongbox is full */
const open0 = UI.openMenuAction; if (open0) UI.openMenuAction = target => { if (target && target.page === 'houses' && D.HOUSES[target.id]) UI.tab.houseTown = target.id; return open0(target); };

/* ================= the hotspot on the Village's town scene ================= */
const panel0 = UI.projectsPanel;
if (panel0) UI.projectsPanel = (...a) => { const html = panel0(...a), town = S().town, at = html.indexOf('<div class="village-scene">'); if (at < 0 || !D.HOUSES[town] || !A.housePlot) return html;
  const W = A.SCENE_W || 640, Hh = A.SCENE_H || 360, b = A.housePlot(town), own = Q.houseOwned(town), h = D.HOUSES[town], full = Q.houseFull(town);
  const label = own ? `Your ${h.name.toLowerCase()}${Q.houseBox(town) ? `: ${fmt(Q.houseBox(town))} coins of rent waiting` : ''}` : `${h.name} for sale`;
  const spot = `<button class="site-spot house-spot ${own ? 'owned' : ''} ${full ? 'full' : ''}" style="left:${(b.x / W * 100).toFixed(3)}%;top:${(b.y / Hh * 100).toFixed(3)}%;width:${(b.w / W * 100).toFixed(3)}%;height:${(b.h / Hh * 100).toFixed(3)}%" data-do="housepick" data-a="${town}" aria-label="${esc(label)}" data-tip="text:${esc(label)}"></button>`;
  /* after the scene picture, so the walkers' canvas (put right after the picture) stays under it like the site signs */
  let end = at + '<div class="village-scene">'.length; const im = html.indexOf('<img', end); if (im >= 0 && im < html.indexOf('</div>', end)) end = html.indexOf('>', im) + 1;
  return html.slice(0, end) + spot + html.slice(end); };

/* ================= Welcome back: one line when rent is waiting ================= */
const wb0 = UI.welcomeBody;
if (wb0) UI.welcomeBody = (...a) => { const html = wb0(...a), n = Q.housesWaiting(); if (!n) return html; const k = Q.housesOwned().filter(t => Q.houseBox(t) > 0).length;
  const line = `<p class="wb-status wb-rent">${fmt(n)} coins of rent waiting in ${k === 1 ? 'your strongbox' : `${k} strongboxes`}.</p>`;
  const i = html.lastIndexOf('</div>'); return i < 0 ? html + line : html.slice(0, i) + line + html.slice(i); };
})();
