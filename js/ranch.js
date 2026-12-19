/* The Beastmastery ranch (Nov 2026). Your beasts live in pens. Pick a food from the shelf and feed a beast: that
   queues a drill (13 Dec 2026: up to three a beast, ten minutes of game time each, one cooked food each; the old
   45-minute nap is gone), shown as the food flying to the bowl and the beast hopping the hurdle; the bond XP comes
   as each drill ends, live or away. The companion with you flies a flag, and so does a second companion. Capturing moves to the Trapper's shed and wooden-trap fieldwork keeps its own page, so the
   ranch is only about owning and caring for your beasts. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, A = Q.pixelArt, { esc, ico, fmt } = Q;
if (!D.BEAST_SPECIES || !A || !A.penBackUrl) return;
const MAX = 10, page0 = UI.V.beastmastery;
const phone = () => innerWidth <= 860, tight = () => /\b(short|lw-1600)\b/.test(document.documentElement.className) && !phone();
const K = () => phone() ? 2 : (innerHeight / (Q.zoom || 1) >= 900 ? 3 : 2), PER = () => phone() ? 1 : 6; /* whole-number pen scale: 3x when the window is tall enough for two rows, else 2x */
UI.beastPenPage = 0; UI.beastFood = null;
/* two tabs since 26 Nov 2026: the ranch, and Capture (beast_capture.js), which replaced the Trapper's expeditions */
const view = () => UI.beastMode === 'field' ? 'field' : (UI.beastMode === 'capture' || UI.beastMode === 'shed') ? (UI.captureView ? 'capture' : 'shed') : 'ranch';
const owned = () => D.PETS.filter(p => S().pets.owned[p.id]);
const foodsHeld = () => (Q.foods ? Q.foods() : []).filter(id => Q.have(id) > 0 && D.ITEMS[id] && D.ITEMS[id].heal > 0);
const chosenFood = () => { const f = foodsHeld(); if (UI.beastFood && f.includes(UI.beastFood) && Q.have(UI.beastFood) >= 2) return UI.beastFood; return f.find(id => Q.have(id) >= 2) || f[0] || null; };
const tabs = v => `<div class="beast-tabs btnrow ranch-tabs" role="tablist">${(UI.captureView ? [['ranch', 'Ranch'], ['capture', 'Capture']] : [['ranch', 'Ranch · beasts and eggs'], ['shed', 'Trapper · send for an egg'], ['field', 'Wooden traps · search a region']]).map(([k, l]) => `<button class="btn ${v === k ? 'on' : ''}" role="tab" aria-selected="${v === k}" data-do="beastmode" data-a="${k}">${l}</button>`).join('')}</div>`;
const GT = () => +S().gameTime || 0;
const stateOf = id => { const t = Q.beastTraining(id, chosenFood()), q = Q.beastDrills ? Q.beastDrills(id) : [];
  if (Q.petLevel(id) >= MAX) return { k: 'max', text: 'Fully bonded', t };
  if (q.length) return { k: 'drill', until: q[0].ends, n: q.length, t };
  return t.ok ? { k: 'ready', text: 'Ready for a drill', t } : { k: 'wait', text: t.reason, t }; };
const penHtml = (p, k, sel) => {
  const id = p.id, st = stateOf(id), lv = Q.petLevel(id), o = S().pets.owned[id], active = S().pets.active === id, food = chosenFood();
  const note = st.k === 'drill' ? `Drilling · <span data-drill-end="${st.until}">${Q.fmtTime(Math.max(0, st.until - GT()))}</span>${st.n > 1 ? ` · ${st.n - 1} more` : ''}` : esc(st.text);
  const second = Q.secondPet && Q.secondPet() === id;
  const base = D.BOND_XP[lv - 1], next = D.BOND_XP[lv] || base, pct = lv >= MAX ? 100 : Math.max(0, Math.min(100, 100 * (o.bondXp - base) / (next - base)));
  return `<div class="pen-cell"><button class="pen ps-${st.k} ${sel ? 'sel' : ''} ${active ? 'active' : ''}" data-id="${id}" data-do="beastselect" data-a="${id}" aria-pressed="${sel}" aria-label="${esc(p.name)}, bond ${lv}. ${active ? 'Companion. ' : second ? 'Second companion. ' : ''}${esc(st.k === 'drill' ? 'Drilling' : st.text)}" style="--k:${k};width:${96 * k}px;height:${64 * k}px">
      <img class="pen-back" src="${A.penBackUrl(id, p.col)}" width="${96 * k}" height="${64 * k}" alt="" draggable="false">
      <span class="pen-beast">${Q.petSprite(p, 32 * k)}</span>
      <img class="pen-front" src="${A.penFrontUrl()}" width="${96 * k}" height="${64 * k}" alt="" draggable="false">
      ${active ? `<span class="pen-flag">★ Companion</span>` : second ? `<span class="pen-flag second">☆ Second</span>` : ''}
      ${st.k === 'ready' && food ? `<span class="pen-bowl" aria-hidden="true">${Q.itemIco(D.ITEMS[food])}</span>` : ''}
      ${st.k === 'ready' ? `<span class="pen-want" aria-hidden="true">♥</span>` : ''}
      <span class="pen-bond"><b>Bond ${lv}</b><span class="bar"><i style="width:${pct}%"></i></span></span></button>
    <div class="pen-name"><b>${esc(o.evolved && Q.beastSpec(id) ? Q.beastSpec(id).evolution : p.name)}</b><small class="ps-${st.k}">${note}</small></div></div>`; };
const emptyPen = k => `<div class="pen-cell"><button class="pen empty" data-tip="text:${UI.captureView ? 'Catch or hatch a beast to fill it' : 'Hatch an egg to fill it'}" data-do="beastmode" data-a="${UI.captureView ? 'capture' : 'shed'}" style="--k:${k};width:${96 * k}px;height:${64 * k}px" aria-label="Empty pen. ${UI.captureView ? 'Capture a beast or hatch an egg' : 'Hatch an egg'} to fill it."><img class="pen-back" src="${A.penBackUrl('empty', '#9a9a9a')}" width="${96 * k}" height="${64 * k}" alt="" draggable="false"><img class="pen-front" src="${A.penFrontUrl()}" width="${96 * k}" height="${64 * k}" alt="" draggable="false"><span class="pen-sign">Empty pen</span></button></div>`;
const shelf = () => { const f = foodsHeld(), cur = chosenFood();
  const tiles = f.length ? f.map(id => { const it = D.ITEMS[id]; return `<button class="shelf-food ${id === cur ? 'on' : ''}" data-do="beastfood" data-a="${id}" aria-pressed="${id === cur}" data-tip="item:${id}">${Q.itemIco(it)}<span><b>${esc(it.name)}</b><small>×${fmt(Q.have(id))} · +${it.heal}</small></span></button>`; }).join('')
    : `<span class="shelf-none">The shelf is bare. Cook fish in Cooking, or buy bread at the shop: each drill uses 1 cooked food.</span>`;
  return `<div class="ranch-shelf"><span class="shelf-label">Food shelf</span><div class="shelf-items">${tiles}</div></div>`; };
/* pens produce (owner, 29 Nov 2026: "go with your picks"): a mythical beast kept in its pen, not at your side, makes its
   kind's material every 30 minutes, up to 12 batches stored, collected here; time away counts. Batches grow with tier. */
D.PEN_YIELD = { small: ['down', 1], winged: ['feather', 3], hoofed: ['wool', 1], spirit: ['rune', 3], fierce: ['horn', 1] };
Q.PEN_MS = 30 * 60000; Q.PEN_CAP = 12;
const mythOf = id => { const p = D.PET[id]; return p && p.myth && (D.MYTHS || []).find(m => m.id === p.myth); };
Q.penYieldOf = id => { const m = mythOf(id), y = m && D.PEN_YIELD[m.kind]; return y && D.ITEMS[y[0]] ? { item: y[0], n: y[1] * (1 + Math.floor(m.tier / 2)) } : null; };
Q.penReady = (id, now = Date.now()) => { const o = S().pets.owned[id], y = Q.penYieldOf(id); if (!o || !y || S().pets.active === id || (Q.secondPet && Q.secondPet() === id)) return 0;
  if (!Number.isFinite(o.penAt)) { o.penAt = now; return 0; } return Math.max(0, Math.min(Q.PEN_CAP, Math.floor((now - o.penAt) / Q.PEN_MS))); };
Q.collectPen = id => { const n = Q.penReady(id), y = Q.penYieldOf(id); if (!n || !y) return 0; const o = S().pets.owned[id], before = JSON.parse(JSON.stringify(S()));
  o.penAt = n >= Q.PEN_CAP ? Date.now() : o.penAt + n * Q.PEN_MS; Q.give(y.item, n * y.n); if (Q.save && !Q.save()) { Q.S = before; return 0; } Q.sfx && Q.sfx('gem'); return n * y.n; };
UI.DO.pencollect = id => { const got = Q.collectPen(id); if (got) { UI.beastStatus = `Collected ${got} ${D.ITEMS[Q.penYieldOf(id).item].name.toLowerCase()}`; UI.render(false); } };
const plural = (n, name) => n > 1 && !/(wool|down)$/.test(name) ? name + 's' : name;
const penRow = id => { const y = Q.penYieldOf(id); if (!y) return ''; const it = D.ITEMS[y.item], nm = plural(y.n, it.name.toLowerCase());
  if (S().pets.active === id || (Q.secondPet && Q.secondPet() === id)) return `<p class="sm dim rs-pen">In its pen it makes ${y.n} ${esc(nm)} every 30 min.</p>`;
  const n = Q.penReady(id); return `<p class="sm rs-pen">${Q.artImage ? Q.artImage('item', y.item, 20) : ''} Pen: ${y.n} ${esc(nm)} every 30 min · ${n} of ${Q.PEN_CAP} ready <button class="btn sm" data-do="pencollect" data-a="${id}" ${n ? '' : 'disabled'}>Collect ${n ? n * y.n : ''}</button></p>`; };
UI.DO.returnpet = id => {
  if (S().pets.active !== id) return;
  Q.setPet(null);
  if (!Q.save()) Q.setPet(id);
  UI.renderHud();
  UI.render(false);
};
/* the drill queue: three pips (a drill running, queued, or a free place) and the time left on the one running */
const drillRow = id => { const q = Q.beastDrills ? Q.beastDrills(id) : [], max = Q.DRILL ? Q.DRILL.max : 3;
  return `<p class="sm rs-drills" aria-label="${q.length} of ${max} drills queued"><span class="rs-pips" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<i class="${i === 0 && q.length ? 'run' : i < q.length ? 'on' : ''}"></i>`).join('')}</span>${q.length ? `Drill done in <span data-drill-end="${q[0].ends}">${Q.fmtTime(Math.max(0, q[0].ends - GT()))}</span>` : 'No drills queued'}</p>`; };
const sheet = id => { const p = D.PET[id], o = S().pets.owned[id], lv = Q.petLevel(id), st = stateOf(id), t = st.t, job = Q.beastJob && Q.beastJob(id), active = S().pets.active === id, food = chosenFood();
  const next = D.BOND_XP[lv] || D.BOND_XP[MAX - 1], base = D.BOND_XP[lv - 1], pct = lv >= MAX ? 100 : Math.min(100, 100 * (o.bondXp - base) / (next - base));
  const passive = Q.beastPassiveText(id);
  const trick = p.trick;
  const remaining = trick ? passive.replace(trick.name + ': ' + trick.text + ' · ', '') : passive;
  const foodName = food ? D.ITEMS[food].name.toLowerCase() : 'cooked food';
  return `<section class="panel ranch-sheet"><div class="rs-head"><button class="rs-art hearth-spot lw-poke" data-poke="beast" data-do="poke" data-a="beast" data-b="${id}" aria-label="Pat ${esc(p.name)}" data-tip="text:${esc('Pat ' + p.name + (p.lore ? ' · ' + p.lore : ''))}">${Q.petSprite(p, 96)}</button><div><span class="k">${active ? 'Companion' : Q.secondPet && Q.secondPet() === id ? 'Second companion' : 'In its pen'}${job ? ' · ' + esc(job.role) : ''} · Bond ${lv}/${MAX}</span><h2>${esc(o.evolved && Q.beastSpec(id) ? Q.beastSpec(id).evolution : p.name)}</h2></div></div>
    ${UI.beastJourney ? UI.beastJourney(id) : ''}
    <p class="rs-passive">${trick ? '<strong>' + esc(trick.name) + '</strong> · ' + esc(trick.text) + '<br>' : ''}${esc(remaining)}</p>
    <div class="bar" role="progressbar" aria-label="Bond progress" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
    <small class="rs-xp">${lv >= MAX ? 'Bond complete' : `${fmt(o.bondXp)} / ${fmt(next)} bond XP`}</small>
    <div class="beast-milestones">${D.BOND_MILESTONES.map(n => `<span class="tag ${lv >= n ? 'ok' : ''}" data-tip="text:Bond ${n}: ${n === 10 ? 'evolves · its bonus grows' : 'its bonus grows'}">${lv >= n ? '✓' : '◇'} ${n}</span>`).join('')}</div>
    ${penRow(id)}
    <p class="sm dim rs-cost">${lv >= MAX ? 'This bond is complete.' : `1 ${esc(foodName)} a drill → +${t.xp} bond XP · 10 min each`}</p>
    ${lv >= MAX ? '' : drillRow(id)}
    <div class="btnrow wrap"><button class="btn primary" data-do="beastfeed" data-a="${id}" ${t.ok ? '' : 'disabled'}>${t.ok ? `Queue a drill · +${t.xp} bond XP` : esc(t.reason)}</button>${active ? `<button class="btn" data-do="returnpet" data-a="${id}">Return to pen</button>` : `<button class="btn" data-do="setpet" data-a="${id}">Work alongside me</button>`}${!active && Q.secondSlotOpen && Q.secondSlotOpen() ? (Q.secondPet() === id ? `<span class="rs-with">☆ Second companion</span>` : `<button class="btn" data-do="setpet2" data-a="${id}" title="From Beastmastery ${Q.SECOND_SLOT_LVL}: a second companion's bonus counts too">Second companion</button>`) : ''}</div></section>`; };
const shedTeaser = () => { const j = S().pets.expedition;
  /* captures replaced the Trapper (26 Nov 2026); an expedition sent before then still comes back by itself */
  /* the Capture tab and the empty pens already offer Capture; the card keeps only what is out and the eggs (Keep it short, 6 Dec 2026) */
  if (UI.captureView) return `<section class="panel ranch-shedcard"><span class="k">Eggs</span>${j && D.PET[j.species] ? `<p><b>An old trap is out:</b> ${esc(D.PET[j.species].name)} · <span data-beast-due="${j.due}">${Q.fmtTime(Math.max(0, j.due - Date.now()))}</span> left</p>` : ''}<button class="linkish ranch-eggs-link" data-do="eggways">Where do eggs come from?</button></section>`;
  return `<section class="panel ranch-shedcard"><span class="k">Trapper</span><p>${j ? `<b>Trap out:</b> ${esc(D.PET[j.species].name)} · <span data-beast-due="${j.due}">${Q.fmtTime(Math.max(0, j.due - Date.now()))}</span> left` : 'No trap is out. Send one and it brings back an egg.'}</p><button class="btn" data-do="beastmode" data-a="shed">Open the shed</button><button class="linkish ranch-eggs-link" data-do="eggways">Where do eggs come from?</button></section>`; };
const ranch = () => {
  /* a beast that arrived without its bond record (a hatch outside the usual path) gets one before it is drawn, never NaN */
  if (Q.migrateBeasts && Object.values(S().pets.owned).some(o => !Number.isFinite(o.bondXp))) Q.migrateBeasts(S());
  const list = owned(), k = K(), per = PER(), pages = Math.max(1, Math.ceil(list.length / per)); UI.beastPenPage = Math.min(UI.beastPenPage, pages - 1);
  const sel = list.find(p => p.id === UI.beastSelected) || list.find(p => p.id === S().pets.active) || list[0];
  const slice = list.slice(UI.beastPenPage * per, UI.beastPenPage * per + per);
  const cells = slice.map(p => penHtml(p, k, sel && p.id === sel.id)).join('') + (phone() ? '' : Array.from({ length: Math.max(0, per - slice.length) }, () => emptyPen(k)).join('') /* the how-to is the pen's tooltip (wrap sweep, 12 Dec 2026) */);
  const nav = pages > 1 ? `<div class="pen-pages" role="group" aria-label="Pens">${Array.from({ length: pages }, (_, i) => `<button class="btn sm ${i === UI.beastPenPage ? 'on' : ''}" data-do="beastpenpage" data-a="${i}">${phone() ? (i + 1) + ' of ' + pages : i + 1}</button>`).join('')}</div>` : '';
  const board = `<section class="ranch-board" style="--k:${k}"><div class="ranch-strip" style="background-image:url(${A.ranchStripUrl()});--k:${k}" role="img" aria-label="Your ranch"><h2 class="ranch-sign">Your ranch</h2></div>
    ${list.length ? `<div class="pen-grid">${cells}</div>${nav}` : UI.captureView ? `<div class="ranch-empty"><p><b>The pens are empty.</b> Catch a mythical beast in Capture, or find an egg while you work and fight.</p><span class="btnrow"><button class="btn primary" data-do="beastmode" data-a="capture">Capture a beast</button><button class="btn" data-do="eggways">Where do eggs come from?</button></span></div>${phone() ? '' : `<div class="pen-grid">${cells}</div>`}` : `<div class="ranch-empty"><p><b>The pens are empty.</b> Every beast starts as an egg. Send a trap from the shed to bring home your first.</p><button class="btn primary" data-do="beastmode" data-a="shed">Open the Trapper's shed</button></div>`}${list.length ? shelf() : ''}</section>`;
  /* with no beast to show, the empty pens fill the page and the eggs question sits under the message (owner, 12 Dec 2026) */
  const side = sel ? sheet(sel.id) + shedTeaser() : (UI.captureView && !S().pets.expedition ? '' : shedTeaser());
  return `<div class="ranch-layout ${side ? '' : 'no-side'}"><div class="ranch-main">${board}</div>${side ? `<div class="ranch-side">${side}</div>` : ''}</div>`; };
/* left to right on desktop (owner, 11 Dec 2026: Hunting's left-to-right ethos on every skill; 13 Dec 2026): your beasts in
   their pens on the left (a pen pixel is still a hero pixel, at 2x), the picked beast's care in the middle (a drill, going
   along as a companion or the second one, its pen's yield), and on the right the picked one with its needs and its one
   button. Phones keep the ranch board above the sheet. */
const itemArt = id => A.hasItemBig && A.hasItemBig(id) ? Q.artImage('item', id, 64) : `<span class="activity-item-art" style="--art-size:64px">${Q.itemIco(D.ITEMS[id])}</span>`;
UI.ranchChoice = null; let ranchFix = null;
const careOf = id => { const p = D.PET[id], lv = Q.petLevel(id), st = stateOf(id), t = st.t, food = chosenFood(), q = Q.beastDrills ? Q.beastDrills(id) : [], max = Q.DRILL ? Q.DRILL.max : 3;
  const active = S().pets.active === id, second = !!(Q.secondPet && Q.secondPet() === id), y = Q.penYieldOf(id), out = [];
  out.push({ key: 'drill', name: 'Drill', art: food ? itemArt(food) : Q.artImage('skill', 'cooking', 64), cap: lv >= MAX ? 'Fully bonded' : `+${t.xp} bond XP`,
    state: lv >= MAX ? 'Done' : q.length ? `${q.length} of ${max} queued` : '', st: lv >= MAX ? 'done' : t.ok ? 'open' : 'missing' });
  out.push({ key: 'companion', name: active ? 'Companion' : 'Work alongside me', art: Q.petSprite(p, 64), cap: p.trick ? p.trick.name : 'Its bonus counts', state: active ? 'With you' : '', st: active ? 'done' : 'open' });
  if (!active && Q.secondSlotOpen && Q.secondSlotOpen()) out.push({ key: 'second', name: 'Second companion', art: Q.artImage('skill', 'beastmastery', 64), cap: 'Its bonus counts too', state: second ? 'With you' : '', st: second ? 'done' : 'open' });
  if (y) { const n = Q.penReady(id), out2 = active || second, nm = plural(y.n, D.ITEMS[y.item].name.toLowerCase());
    out.push({ key: 'pen', name: 'Pen yield', art: itemArt(y.item), cap: `${y.n} ${nm} · 30 min`, state: out2 ? 'Not while out' : `${n} of ${Q.PEN_CAP} ready`, st: !out2 && n ? 'open' : 'missing' }); }
  return out; };
const careDetail = (id, c) => { const p = D.PET[id], lv = Q.petLevel(id), t = stateOf(id).t, food = chosenFood(), active = S().pets.active === id, second = !!(Q.secondPet && Q.secondPet() === id);
  let btn = '', body = '';
  if (c.key === 'drill') { const foodName = food ? D.ITEMS[food].name.toLowerCase() : 'cooked food';
    btn = lv >= MAX ? `<button class="btn primary task-primary" disabled>Fully bonded</button>` : `<button class="btn primary task-primary" data-do="beastfeed" data-a="${id}" ${t.ok ? '' : 'disabled'}>${t.ok ? `Queue a drill · +${t.xp} bond XP` : esc(t.reason)}</button>`;
    body = lv >= MAX ? '<p>This bond is complete.</p>' : `<p class="sm rs-cost">1 ${esc(foodName)} a drill → +${t.xp} bond XP · 10 min each</p>${drillRow(id)}${shelf()}`; }
  else if (c.key === 'companion') { btn = active ? `<button class="btn primary task-primary" data-do="returnpet" data-a="${id}">Return to pen</button>` : `<button class="btn primary task-primary" data-do="setpet" data-a="${id}">Work alongside me</button>`;
    body = active ? '<p>It goes where you go, and its bonus counts.</p>' : `<p>${Q.beastCompare ? Q.beastCompare(id) : ''}</p>`; }
  else if (c.key === 'second') { btn = `<button class="btn primary task-primary" data-do="setpet2" data-a="${id}" ${second ? 'disabled' : ''}>${second ? '☆ Second companion' : 'Make second companion'}</button>`;
    body = `<p>From Beastmastery ${Q.SECOND_SLOT_LVL || 75} a second companion's bonus counts too.</p>`; }
  else { const y = Q.penYieldOf(id), n = Q.penReady(id), nm = plural(y.n, D.ITEMS[y.item].name.toLowerCase()), out2 = active || second;
    btn = `<button class="btn primary task-primary" data-do="pencollect" data-a="${id}" ${!out2 && n ? '' : 'disabled'}>${n && !out2 ? `Collect ${n * y.n}` : 'Nothing to collect'}</button>`;
    body = `<p class="rs-pen">${out2 ? `In its pen it makes ${y.n} ${esc(nm)} every 30 min. Not while it is out with you.` : `${y.n} ${esc(nm)} every 30 min, up to ${Q.PEN_CAP} batches · ${n} of ${Q.PEN_CAP} ready`}</p>`; }
  return { btn, body }; };
const ranchLR = () => {
  if (Q.migrateBeasts && Object.values(S().pets.owned).some(o => !Number.isFinite(o.bondXp))) Q.migrateBeasts(S());
  const list = owned(), sel = list.find(p => p.id === UI.beastSelected) || list.find(p => p.id === S().pets.active) || list[0];
  const j = S().pets.expedition, hatch = UI.hatcheryHtml ? UI.hatcheryHtml() : '';
  const eggs = `<div class="ranch-eggs">${j && D.PET[j.species] ? `<p class="sm"><b>An old trap is out:</b> ${esc(D.PET[j.species].name)} · <span data-beast-due="${j.due}">${Q.fmtTime(Math.max(0, j.due - Date.now()))}</span> left</p>` : ''}<button class="linkish ranch-eggs-link" data-do="eggways">Where eggs come from</button></div>`;
  const nav = `<nav class="lr-cats panel ranch-pens" aria-label="Your beasts"><div class="phead"><h2>Your beasts</h2></div><div class="pen-grid">${list.map(p => penHtml(p, 2, sel && p.id === sel.id)).join('')}${emptyPen(2)}</div>${hatch}${eggs}</nav>`;
  if (!sel) return `<div class="activity-workspace task-panel lr-flow lr-recipes lr-ranch ranch-first">${nav}<section class="panel activity-choices ranch-first-panel"><div class="phead"><h2>Your first companion</h2></div><div class="ranch-first-content"><div class="ranch-first-art" aria-hidden="true">${Q.artImage('skill', 'beastmastery', 64)}</div><div class="ranch-first-copy"><h3>The pens are ready. Find their first resident.</h3><p>Choose a mythical beast in Capture, then check the crafted tool and bait it needs. A successful capture brings it straight to your pens.</p><div class="btnrow"><button class="btn primary" data-do="beastmode" data-a="capture">Explore captures</button></div><p class="dim sm">Already found an egg? It stays warm in the hatchery beside your pens.</p></div></div></section></div>`;
  const id = sel.id, p = D.PET[id], o = S().pets.owned[id], lv = Q.petLevel(id), job = Q.beastJob && Q.beastJob(id), active = S().pets.active === id, second = !!(Q.secondPet && Q.secondPet() === id);
  const care = careOf(id), pick = care.find(c => c.key === UI.ranchChoice) || care.find(c => c.key === (lv >= MAX ? 'pen' : 'drill')) || care[0];
  const name = o.evolved && Q.beastSpec(id) ? Q.beastSpec(id).evolution : p.name;
  const card = c => { const on = c.key === pick.key; return `<button class="illustrated-card ranch-card ${on ? 'selected' : ''} ${c.st === 'missing' ? 'missing' : ''}" data-task-id="${id}:${c.key}" data-page="beastmastery" data-do="ranchpick" data-a="${c.key}" aria-pressed="${on}"><span class="choice-art">${c.art}</span><b>${esc(c.name)}</b><small>${esc(c.cap)}</small><span class="choice-state">${c.st === 'done' ? ico('check') + ' ' : ''}${esc(c.state)}</span></button>`; };
  const cards = `<section class="panel activity-choices"><div class="phead"><h2>Care</h2></div><div class="illustrated-choices ranch-list">${care.map(card).join('')}</div></section>`;
  const next = D.BOND_XP[lv] || D.BOND_XP[MAX - 1], base = D.BOND_XP[lv - 1], pct = lv >= MAX ? 100 : Math.max(0, Math.min(100, 100 * (o.bondXp - base) / (next - base)));
  const passive = Q.beastPassiveText(id), trick = p.trick, remaining = trick ? passive.replace(trick.name + ': ' + trick.text + ' · ', '') : passive;
  const d = careDetail(id, pick);
  const detail = `<section class="panel activity-stage ranch-stage ranch-sheet"><div class="activity-caption"><div class="activity-controls"><div class="phead lr-named"><button class="lr-portrait rs-art hearth-spot lw-poke" data-poke="beast" data-do="poke" data-a="beast" data-b="${id}" aria-label="Pat ${esc(p.name)}" data-tip="text:${esc('Pat ' + p.name + (p.lore ? ' · ' + p.lore : ''))}">${Q.petSprite(p, 64)}</button><div class="rs-title"><h2>${esc(name)}</h2><span class="k">${active ? 'Companion' : second ? 'Second companion' : 'In its pen'}${job ? ' · ' + esc(job.role) : ''} · Bond ${lv}/${MAX}</span></div></div>
    <div class="activity-actions">${d.btn}</div></div>
    <div class="activity-detail"><div class="task-summary">${d.body}</div>
    <div class="ranch-info">${UI.beastJourney ? UI.beastJourney(id) : ''}<p class="rs-passive">${trick ? '<strong>' + esc(trick.name) + '</strong> · ' + esc(trick.text) + '<br>' : ''}${esc(remaining)}</p>
    <div class="bar" role="progressbar" aria-label="Bond progress" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>
    <small class="rs-xp">${lv >= MAX ? 'Bond complete' : `${fmt(o.bondXp)} / ${fmt(next)} bond XP`}</small>
    <div class="beast-milestones">${D.BOND_MILESTONES.map(n => `<span class="tag ${lv >= n ? 'ok' : ''}" data-tip="text:Bond ${n}: ${n === 10 ? 'evolves · its bonus grows' : 'its bonus grows'}">${lv >= n ? '✓' : '◇'} ${n}</span>`).join('')}</div></div></div></div></section>`;
  /* the list keeps its place across redraws (the page is rebuilt), and is brought round once to a newly picked beast (from a quest's Continue, say), never the page */
  const was = document.querySelector('#view .ranch-pens .pen-grid'), pend = ranchFix;
  ranchFix = { keep: was ? was.scrollTop : pend ? pend.keep : 0, reveal: (pend && pend.reveal) || UI.ranchShown !== id ? id : null }; UI.ranchShown = id;
  if (!pend) requestAnimationFrame(() => { const f = ranchFix; ranchFix = null; const g = document.querySelector('#view .ranch-pens .pen-grid'); if (!g || !f) return; g.scrollTop = f.keep;
    const e = f.reveal && g.querySelector(`.pen-cell:has(.pen[data-id="${CSS.escape(f.reveal)}"])`); if (!e) return; const r = e.getBoundingClientRect(), a = g.getBoundingClientRect(), z = Q.zoom || 1;
    if (r.bottom > a.bottom) g.scrollTop += (r.bottom - a.bottom) / z + 6; else if (r.top < a.top) g.scrollTop -= (a.top - r.top) / z + 6; });
  return `<div class="activity-workspace task-panel lr-flow lr-recipes lr-ranch">${nav}${detail}${cards}</div>`; };
UI.DO.ranchpick = a => { UI.ranchChoice = a; Q.sfx && Q.sfx('tab'); UI.render(false); };
UI.V.beastmastery = () => {
  if (!Q.skillUnlocked('beastmastery')) return page0();
  const v = view(); let h;
  if (v === 'ranch') h = phone() ? ranch() : ranchLR();
  /* the capture workspace sits directly in the view, like Hunting's, so only its list of animals scrolls */
  else if (v === 'capture') h = UI.captureView();
  else { const keep = UI.beastMode; UI.beastMode = v === 'shed' ? 'beasts' : 'field'; try { h = page0(); } finally { UI.beastMode = keep; } h = `<div class="beast-subpage mode-${v}">${h.replace(/<div class="beast-tabs[^>]*>[\s\S]*?<\/div>/, '')}</div>`; }
  return tabs(v) + h; };
UI.DO.beastfood = id => { UI.beastFood = id; UI.render(false); };
UI.DO.beastpenpage = i => { UI.beastPenPage = Math.max(0, +i || 0); UI.render(false); };
const mode0 = UI.DO.beastmode; UI.DO.beastmode = a => { if (a === 'shed' && UI.captureView) a = 'capture'; UI.beastMode = a === 'ranch' ? 'beasts' : a; if (mode0 && !['ranch', 'shed', 'field'].includes(a)) return mode0(a); UI.render(false); };
const sel0 = UI.DO.beastselect; UI.DO.beastselect = a => { UI.beastSelected = a; const i = owned().findIndex(p => p.id === a); if (i >= 0) UI.beastPenPage = Math.floor(i / PER()); UI.beastMode = view() === 'ranch' ? UI.beastMode : 'beasts'; UI.render(false); };
/* feeding: the food flies from the shelf to the bowl, the beast hops the hurdle, hearts and the bond XP rise */
const calm = () => !!(S().settings.reduceFx || document.documentElement.classList.contains('calm') || (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches));
const page = v => v / (Q.zoom || 1);
const float = (x, y, text, cls = '') => { const e = document.createElement('div'); e.className = 'ranch-float ' + cls; e.textContent = text; e.style.cssText = `position:fixed;left:${page(x)}px;top:${page(y)}px;z-index:430;pointer-events:none`; document.body.appendChild(e); const a = e.animate([{ transform: 'translate(-50%,0)', opacity: 0 }, { transform: 'translate(-50%,-14px)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-64px)', opacity: 0 }], { duration: 1600, easing: 'ease-out' }); a.onfinish = () => e.remove(); };
UI.DO.beastfeed = id => {
  const food = chosenFood(), t = Q.beastTraining(id, food); if (!t.ok) { Q.toast && Q.toast(t.reason, true); return; }
  const chip = document.querySelector(`.shelf-food[data-a="${t.food}"]`), c = chip && chip.getBoundingClientRect(), icon = chip && chip.querySelector('.item-art');
  const ok = Q.trainBeast(id, food); UI.beastStatus = ok ? 'Drill queued' : t.reason; UI.render(false);
  if (!ok || calm()) return;
  requestAnimationFrame(() => {
    const pen = document.querySelector(`.pen[data-id="${id}"]`); if (!pen) return; const r = pen.getBoundingClientRect(), tx = r.left + r.width / 2, ty = r.top + r.height * .78;
    if (c && icon) { const g = icon.cloneNode(true); g.removeAttribute('data-snapped'); g.style.cssText = `position:fixed;left:${page(c.left + 8)}px;top:${page(c.top)}px;width:32px;height:32px;z-index:430;pointer-events:none`; document.body.appendChild(g);
      const a = g.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${page(tx - c.left) * .5}px,${page(ty - c.top) * .5 - 50}px) scale(1.25)`, opacity: 1, offset: .5 }, { transform: `translate(${page(tx - c.left - 8)}px,${page(ty - c.top)}px) scale(.5)`, opacity: .2 }], { duration: 700, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'forwards' }); a.onfinish = () => g.remove(); }
    pen.classList.add('training'); setTimeout(() => pen.classList.remove('training'), 2200);
    setTimeout(() => { float(tx, r.top + r.height * .45, 'Drill queued', 'xp'); for (let i = 0; i < 4; i++) setTimeout(() => float(tx + (i - 1.5) * 26, r.top + r.height * .5, '♥', 'heart'), i * 140); }, 650);
  });
};
addEventListener('resize', () => { if (UI.view === 'beastmastery') UI.render(false); });
/* drills count down on game time; the page redraws when one ends (beastmastery.js settles it) */
let n = 0; Q.on('ui', () => { if (UI.view !== 'beastmastery' || ++n % 4 || view() !== 'ranch') return; const now = GT(); document.querySelectorAll('[data-drill-end]').forEach(e => { e.textContent = Q.fmtTime(Math.max(0, +e.dataset.drillEnd - now)); }); });
})();
