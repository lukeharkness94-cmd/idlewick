/* Idlewick: the Wanted board (owner, 7 Dec 2026: "someone wants you to kill a certain number of creatures ... then he'll
   give you a unique piece of loot"; "a tiered thing ... one or two creatures from each fight area"; the pinned warrant).
   Each fight area has two warrants, pinned in order: a townsperson wants a number of one creature defeated. Wins count
   with any weapon, live or away (the count is read from S.beast.kills, so nothing new is hooked into the engine and
   forecasts change nothing; every win counts, so a hero who passed an area by can still finish its warrants). One warrant is pinned at a time; dropping it loses its count and
   costs nothing. Handing one in pays a lot of coins (about three times what the fights drop) and stamps its area.
   The board opens at Combat 5. Saved in S.wanted { cur: { id, base, told }, done: { id: when } }.
   The style-only bounties (js/depth.js) are separate: they live on the Melee, Ranged and Magic pages. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, S = () => DQ.S, { esc, fmt, ico } = DQ;
const GATE = 5;
const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
/* every warrant is Rook's (owner, 7 Dec 2026: "one quest giver ... this elusive character"), in his few words */
const GIVER = 'Rook';
/* on the Meadow Path, at the Smuggler Coves, in the Whispering Wood */
const at = a => (/Path|Shore|Pass|Road|Flats|Crags|Peaks|Causeway|Farmland/.test(a) ? 'on the ' : /Coves|Court/.test(a) ? 'at the ' : 'in the ') + a;
const LINES = [
  (p, n, a) => `There are too many ${p} ${at(a)}, and people need to get through. Could you deal with ${n} of them for me?`,
  (p, n) => `I need ${n} ${p} dealt with. Come back and tell me when you’ve done it, and I’ll pay you.`,
  (p, n, a) => `A woman used to come through the ${a} every week to sell her eggs, and now she can’t. Could you clear out ${n} ${p}, so she can start again?`,
  (p, n) => `Could you get rid of ${n} ${p} for me? I’d do it myself, but they know my face.`,
  (p, n, a) => `Would you start ${at(a)}? I need ${n} ${p} dealt with. Take your time over it.`,
  (p, n) => `I’ve got a job for you, if you want it. It’s ${n} ${p}, and I pay when it’s done.`,
];
/* his story, a piece for each region whose warrants you start serving (the Bell Raids; notes in js/folk.js) */
const BEATS = [
  'I grew up round here, you know. I went to look at our house yesterday, and it’s gone. It’s all nettles.',
  'Has Peg still got the rope from the noon bell on her desk? Good. When I was a boy it was my job to keep the end of it off the floor.',
  'My name’s Harrow, by the way. Rook Harrow. My family rang the bell in Withy Green. Please don’t tell Peg I’m back yet. She taught me to read.',
  'You know what the Bell Raids were? They came with carts and hired swords, one town after another, and the towns fought back. People don’t like talking about it.',
  'My mother and father held the belfry door shut. It was only the two of them, and it wasn’t much of a door. They’re buried in the churchyard, on the left as you go in.',
  'I was hiding under the floor, in the bell pit. I was nine. I heard their captain laughing. I’d know that laugh anywhere.',
  'Every warrant I’ve given you clears a road they used. That’s how I pick them. You’ve been helping me follow them all this time, and I should have told you.',
  'They were working for the King. When this is finished I’m going up that hill after them. Please don’t come with me. I’d only worry about you.',
];
const DRY = ['“Thank you. That’s the lot, and here’s your money. I’ve put another one up, if you want it.”', '“Good, thank you. People can use that road again.”', '“I’ve counted it twice. Go on, take it, you’ve earned it.”', '“Thank you. Buy yourself some better boots.”'];
/* two warrants per fight area: the middle creature, then the strongest; each creature on one warrant only */
const build = () => { const out = [], used = new Set();
  for (const town of D.TOWNS) {
    (D.AREAS[town.id] || []).filter(a => !/:(hunt|farm)$/.test(a.id)).forEach((a, ai) => {
      const ms = a.monsters.map(e => D.MON[e.id]).filter(m => m && !m.boss && !m.mini && !m.tower && !m.hl).sort((x, y) => x.cl - y.cl);
      const free = ms.filter(m => !used.has(m.id)); if (!free.length) return;
      const picks = [free[Math.floor((free.length - 1) / 2)], free[free.length - 1]].filter((m, i, l) => m && l.indexOf(m) === i);
      picks.forEach((m, wi) => { used.add(m.id); const n = Math.min(25, (wi ? 16 : 12) + Math.round(m.cl / 12)), avg = Array.isArray(m.coins) ? (m.coins[0] + m.coins[1]) / 2 : +m.coins || 0;
        const id = `${a.id}:${wi}`;
        out.push({ id, area: a.id, areaName: a.name, town: town.id, tier: wi, mon: m.id, n, giver: GIVER, line: LINES[hash(id) % LINES.length],
          coins: Math.max(200, Math.round(n * (avg * 3 + m.cl * 8) / 10) * 10) }); }); }); }
  return out; };
D.WARRANTS = build(); const BY = Object.fromEntries(D.WARRANTS.map(w => [w.id, w]));
DQ.warrant = id => BY[id] || null;
const W = () => { const st = S(); let w = st.wanted; if (!w || typeof w !== 'object') w = st.wanted = { cur: null, done: {} };
  if (!w.done || typeof w.done !== 'object') w.done = {}; for (const k of Object.keys(w.done)) if (!BY[k]) delete w.done[k];
  if (w.cur && !BY[w.cur.id]) w.cur = null; return w; };
/* a loaded save keeps only warrants that exist (fresh-start rule: unknown ids are dropped quietly) */
(DQ.saveChecks = DQ.saveChecks || []).push(st => { const w = st.wanted; if (!w || typeof w !== 'object') { st.wanted = { cur: null, done: {} }; return; }
  const done = {}; for (const [k, v] of Object.entries(w.done || {})) if (BY[k]) done[k] = +v || 1;
  const c = w.cur && BY[w.cur.id] && Number.isFinite(+w.cur.base) ? { id: w.cur.id, base: +w.cur.base, ...(w.cur.told ? { told: 1 } : {}) } : null;
  const pieces = {}; for (const [t, v] of Object.entries(w.pieces || {})) if (D.WANTED_PIECES && D.WANTED_PIECES[t]) pieces[t] = +v || 1;
  st.wanted = { cur: c && !done[c.id] ? c : null, done, pieces }; });
const fair = mon => ((S().beast || {}).kills || {})[mon] || 0;
DQ.wantedOpen = () => DQ.combatLvl() >= GATE;
DQ.warrantDone = id => !!W().done[id];
DQ.warrantAvailable = w => !!w && !W().done[w.id] && DQ.wantedOpen() && DQ.townUnlocked(w.town) && DQ.combatLvl() >= D.MON[w.mon].cl - 3
  && (!w.tier || !!W().done[`${w.area}:${w.tier - 1}`]);
DQ.warrantProgress = () => { const c = W().cur; if (!c) return null; const w = BY[c.id]; return { w, got: Math.min(w.n, Math.max(0, fair(w.mon) - (c.base || 0))) }; };
/* the next warrant to offer: this town's first, then the nearest elsewhere */
DQ.warrantOffer = () => { const av = D.WARRANTS.filter(DQ.warrantAvailable); return av.find(w => w.town === S().town) || av[0] || null; };
DQ.areaStamps = area => D.WARRANTS.filter(w => w.area === area).map(w => !!W().done[w.id]);
const plural = m => DQ.plural ? DQ.plural(m.name.toLowerCase()) : m.name.toLowerCase() + 's';
/* until you have taken one of his warrants he says who he is first */
DQ.warrantLine = w => { const m = D.MON[w.mon], t = w.line(plural(m), w.n, w.areaName); return (DQ.rookMet && !DQ.rookMet() ? 'I’m Rook. I pay for these jobs myself. ' : '') + t.charAt(0).toUpperCase() + t.slice(1); };
const save = (before) => { if (DQ.save && DQ.save() === false) { DQ.S.wanted = before; return false; } return true; };
const snap = () => JSON.parse(JSON.stringify(W()));
DQ.takeWarrant = id => { const w = BY[id]; if (DQ.forecasting || !DQ.warrantAvailable(w) || W().cur) return false; const b = snap();
  W().cur = { id, base: fair(w.mon) }; return save(b); };
DQ.dropWarrant = () => { if (DQ.forecasting || !W().cur) return false; const b = snap(); W().cur = null; return save(b); };
DQ.handInWarrant = () => { const p = DQ.warrantProgress(); if (DQ.forecasting || !p || p.got < p.w.n) return false;
  const beat0 = DQ.rookBeat(), b = snap(), coins0 = S().coins, inv0 = JSON.stringify(S().inv), bank0 = JSON.stringify(S().bank), tp = DQ.uniqueFx && DQ.uniqueFx().wpurse;
  const paid = Math.round(p.w.coins * (tp ? 1 + tp.purse : 1)); W().done[p.w.id] = Date.now(); W().cur = null; S().coins += paid;
  /* every warrant of the region served: its piece, once (js/wanted_pieces.js) */
  const t = p.w.town, piece = D.WANTED_PIECES && D.WANTED_PIECES[t], won = piece && !(W().pieces || {})[t] && DQ.regionWarrantsDone(t);
  if (won) { (W().pieces = W().pieces || {})[t] = Date.now(); DQ.give(piece, 1); }
  if (DQ.save && DQ.save() === false) { DQ.S.wanted = b; S().coins = coins0; S().inv = JSON.parse(inv0); S().bank = JSON.parse(bank0); DQ.invDirty = true; return false; }
  DQ.emit && DQ.emit('warrant', p.w); return Object.assign({}, p.w, { paid, piece: won ? piece : null, beat: DQ.rookBeat() > beat0 ? DQ.rookBeat() : 0 }); };
/* Rook: met once a warrant has been taken; one piece of his story for each region with a warrant served */
DQ.rookBeat = () => Math.min(BEATS.length, new Set(Object.keys(W().done).map(id => BY[id] && BY[id].town).filter(Boolean)).size);
DQ.rookMet = () => !!(S() && S().wanted && (S().wanted.cur || Object.keys(S().wanted.done || {}).length));
DQ.rookBeatLine = n => BEATS[n - 1] || '';
DQ.regionWarrantsDone = town => { const ws = D.WARRANTS.filter(w => w.town === town); return ws.length > 0 && ws.every(w => W().done[w.id]); };
DQ.regionWarrants = town => { const ws = D.WARRANTS.filter(w => w.town === town); return { n: ws.length, done: ws.filter(w => W().done[w.id]).length, piece: D.WANTED_PIECES && D.WANTED_PIECES[town], got: !!(W().pieces || {})[town] }; };
/* a toast once, when the count is reached */
DQ.on && DQ.on('kill', () => { if (DQ.forecasting || (DQ.sim && DQ.sim.on)) return; const p = DQ.warrantProgress(); if (!p || p.got < p.w.n || W().cur.told) return; W().cur.told = 1;
  DQ.notify && DQ.notify({ kind: 'quest', key: 'warrant:' + p.w.id, icon: 'sword', col: '#b5453a', title: 'Warrant filled', text: `${p.w.giver || 'Your warrant'} is ready to pay.` }); });

/* ---------- drawing ---------- */
const tally = (got, n, cls = '') => { let h = ''; for (let g = 0; g * 5 < n; g++) { const left = Math.min(5, n - g * 5); let s = '';
    for (let j = 0; j < Math.min(4, left); j++) s += `<i class="${g * 5 + j < got ? 'd' : ''}"></i>`;
    if (left === 5) s += `<i class="slash ${g * 5 + 4 < got ? 'd' : ''}"></i>`; h += `<span class="wt-five">${s}</span>`; }
  return `<span class="wt-tally ${cls}" aria-hidden="true">${h}</span>`; };
UI.wantedStrip = () => { if (!DQ.wantedOpen()) return ''; const p = DQ.warrantProgress(), w = p ? p.w : DQ.warrantOffer(); if (!w) return '';
  const m = D.MON[w.mon], got = p ? p.got : 0, ready = p && got >= w.n, here = w.town === S().town, f = w.giver && DQ.folkOf ? DQ.folkOf(w.giver) : null;
  const who = `${f && DQ.folkPortrait ? DQ.folkPortrait(w.giver, 32, 'wt-face') : ''}<span class="wt-who"><b class="wt-title">Wanted</b><small>${esc(w.giver || D.TOWN[w.town].name)}, ${esc(D.TOWN[w.town].name)}</small></span>`;
  const btn = ready ? `<button type="button" class="btn primary" data-do="wantedhand">Hand in</button>`
    : !p ? `<button type="button" class="btn primary" data-do="wantedtake" data-a="${w.id}">Take warrant</button>`
    : here ? `<button type="button" class="btn" data-do="hunttrack" data-a="${m.id}" data-b="${w.area}">${ico('paw')}Track</button>` : `<button type="button" class="btn" data-do="go" data-a="map">${ico('map')}${esc(D.TOWN[w.town].name)}</button>`;
  const drop = p && !ready ? `<button type="button" class="btn sm" data-do="wanteddrop" data-tip="text:Take the warrant down and lose its count. You can take the same warrant again later.">Drop</button>` : '';
  return `<section class="wanted-strip ${ready ? 'ready' : ''} ${p ? '' : 'offer'}" aria-label="Wanted: ${w.n} ${esc(plural(m))}"><span class="wt-pin" aria-hidden="true"></span>
    <div class="wt-giver">${who}</div>
    <div class="wt-mid"><p class="wt-line">“${esc(DQ.warrantLine(w))}”</p>${p ? tally(got, w.n) : ''}</div>
    <div class="wt-count"><span class="wt-mon">${DQ.monSprite(m, 40)}</span><span class="wt-num"><b>${got} / ${w.n}</b><small>${esc(plural(m))}</small></span></div>
    <div class="wt-pay" data-tip="text:${esc(payTip(w))}"><span class="wt-coins">${UI.money ? UI.money(w.coins) : fmt(w.coins) + ' coins'}</span><small>Warrant ${w.tier + 1} of ${DQ.areaStamps(w.area).length}</small></div>
    <div class="wt-acts">${btn}${drop}</div></section>`; };
const payTip = w => { const r = DQ.regionWarrants(w.town), it = r.piece && D.ITEMS[r.piece], town = (D.TOWN[w.town] || {}).name || w.town;
  return `Paid on hand-in, and the ${w.areaName} gets a stamp.${it && !r.got ? ` Serve every ${town} warrant (${r.done} of ${r.n}) for ${it.name}: ${it.unique.text}.` : ''}`; };
/* an area's warrants, in words, and the way to where they are taken and handed in (owner, 1 Jan 2027, in place of two dots) */
UI.wantedStamp = area => { const s = DQ.areaStamps(area); if (!s.length || !DQ.wantedOpen()) return '';
  const n = s.filter(Boolean).length; return `<button type="button" class="btn sm wt-stamps ${n === s.length ? 'all' : ''}" data-do="wantedboard" data-tip="text:Rook’s warrants are taken and handed in on the Notice board">${ico('quest')}<span>${n}/${s.length} warrants completed here</span></button>`; };
UI.DO.wantedboard = () => { if (UI.placeName) UI.returnTo = { page: 'combat', label: UI.placeName('combat') }; UI.DO.noticeopen('wanted'); };
UI.wantedTag = mon => { const p = DQ.warrantProgress(); return p && p.w.mon === mon ? '<span class="wt-tag" aria-hidden="true">Wanted</span>' : ''; };
UI.wantedFoeRow = mon => { const p = DQ.warrantProgress(); if (!p || p.w.mon !== mon) return '';
  return `<div class="cw-ft-row wt-foe"><span class="cw-chip-k">Warrant</span><b>${p.got} / ${p.w.n}</b>${tally(p.got, p.w.n, 'sm')}</div>`; };
UI.wantedSig = () => { const p = DQ.warrantProgress(); return p ? p.w.id + '/' + p.got : ''; };

UI.DO.wantedtake = id => { if (DQ.takeWarrant(id)) { DQ.sfx && DQ.sfx('quill'); UI.render(false); } };
UI.DO.wanteddrop = () => { if (DQ.dropWarrant()) UI.render(false); };
UI.DO.wantedhand = () => { const w = DQ.handInWarrant(); if (!w) return; UI.render(false); UI.renderHud && UI.renderHud();
  const m = D.MON[w.mon], next = BY[`${w.area}:${w.tier + 1}`];
  /* every warrant of the region served: the town thanks you with its piece, and turns out to cheer (js/town_walkers.js) */
  if (w.piece) { const it = D.ITEMS[w.piece], town = (D.TOWN[w.town] || {}).name || w.town;
    if (!DQ.forecasting && !(DQ.sim && DQ.sim.on)) DQ.townCheer = { town: w.town, id: 'wanted:' + w.town, at: performance.now() };
    const po = { key: 'wantedpiece:' + w.piece, kind: 'item', ribbon: `${town} thanks you`, title: it.name, col: it.col || '#b5453a', art: { kind: 'item', id: w.piece },
      text: `The whole town turned out, and they’ve had this made for you. ${it.unique.text}.` };
    if (!(DQ.unlockMoment && DQ.unlockMoment(po, null))) DQ.notify && DQ.notify({ ...po, icon: 'coin', title: it.name, text: po.text }); return; }
  /* a piece of Rook's story with the first warrant served in a region; otherwise a few dry words */
  const said = w.beat ? `“${DQ.rookBeatLine(w.beat)}”` : DRY[hash(w.id) % DRY.length];
  const o = { key: 'warrant:' + w.id, kind: 'quest', ribbon: w.beat ? 'Rook says' : 'Warrant paid', title: `${fmt(w.paid)} coins`, col: '#b5453a', icon: 'coin',
    text: `${said}${next ? ' Another warrant is pinned for the ' + w.areaName + '.' : ''}` };
  if (!(DQ.unlockMoment && DQ.unlockMoment(o, null))) DQ.notify && DQ.notify({ ...o, title: 'Warrant paid', text: `${fmt(w.paid)} coins. ${o.text}` }); };
})();
