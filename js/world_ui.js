/* World Life pages (Dec 2026): the Museum (Guide → Museum) and the Trial tower (Combat → Trial tower). Rules live in
   js/museum.js and js/towers.js; this file only draws them. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, ico, fmt } = Q;
/* ---------- Museum: wings as rows of picture tiles; a finished wing shows its bonus as earned ---------- */
const art = (e, known) => { try { if (e.mon) return Q.monSprite(D.MON[e.mon], 48, known ? '' : 'sil'); if (e.pet) return known ? (e.evolved && Q.pixelArt && Q.pixelArt.hasCreature('evolved:' + e.pet) ? Q.artImage('creature', 'evolved:' + e.pet, 48, '', e.name) : Q.petSprite(D.PET[e.pet], 48)) : `<span class="col-unk">${Q.eggImg ? Q.eggImg(e.pet, 48) : ''}</span>`; if (e.item) return `<span class="activity-item-art ${known ? '' : 'blackout'}" style="--art-size:32px">${Q.itemIco(D.ITEMS[e.item])}</span>`; } catch (x) {} return `<span class="mu-ic ${known ? '' : 'unk'}">${ico(e.ic || 'star')}</span>`; };
UI.museumSel = null;
/* what you could add next and how (check-in plan item 5, 7 Dec 2026): read from the save, never naming a creature you
   have not met; d is how far off it is, so the nearest three lead. Curiosities come only from events, so they never do. */
const nextHow = (e, w) => { try {
  const cl = Q.combatLvl(), m = e.mon && D.MON[e.mon];
  if (w.id === 'creatures' && m) { if (m.hl) { const L = Q.huntLevel ? Q.huntLevel() : Q.lvl('hunting'); return Q.skillUnlocked('hunting') && L >= m.hl ? { how: `Catch one on the hunting ground · Lv ${m.hl}`, d: L - m.hl } : null; }
    return Q.townUnlocked(m.town) && m.cl <= cl + 5 ? { how: `Defeat one near ${D.TOWN[m.town].name} · Lv ${m.cl}`, d: Math.abs(m.cl - cl) } : null; }
  if (w.id === 'trophies' && m) return Q.townUnlocked(m.town) && !m.tower ? { how: `Beat ${m.name} · Lv ${m.cl}`, d: Math.max(0, m.cl - cl) + 2 } : null;
  if (w.id === 'beasts' && e.pet) { if (e.evolved) { const own = S().pets.owned[e.pet]; return own ? { how: `Raise ${D.PET[e.pet].name} to Bond 10`, d: 6 } : null; }
    const o = Q.petOdds ? Q.petOdds(e.pet) : null; if (!o || o.where === 'Unknown') return null;
    return o.price ? { how: `Buy at ${o.where.replace('Shop · ', '')} · ${fmt(o.price)} coins`, d: S().coins >= o.price ? 1 : 8 } : o.trap ? { how: `${o.where} · ${o.tracks}/5 tracks`, d: 5 - o.tracks } : o.p ? { how: `${o.where} · ${Q.chancePct(o.p)} chance per ${o.per}`, d: 12 } : null; }
  if (w.id === 'relics' && e.item) { const pr = Object.values(D.PROJECTS || {}).find(p => p.relic === e.item); return Q.have(e.item) > 0 && pr ? { how: `Use it: ${pr.name}`, d: 0 } : null; }
  if (w.id === 'rarefinds' && e.item) { const r = D.DEPTH_RARE[e.item]; return Q.have(e.item) > 0 && r ? { how: `Donate it from the ${D.SK[r.skill].name} page`, d: 0 } : null; }
} catch (x) {} return null; };
const shownName = (e, w, k) => k ? e.name : w.id === 'trophies' || w.id === 'relics' || w.id === 'rarefinds' && Q.have(e.item) > 0 ? e.name : w.id === 'beasts' && Q.eggKind ? Q.eggKind(e.pet).name : '???';
UI.V.museum = () => { if (!Q.museumProgress) return ''; Q.museumScan({ quiet: true });
  const P = Q.museumProgress(), tot = P.reduce((n, p) => n + p.got, 0), all = P.reduce((n, p) => n + p.total, 0);
  const cand = []; for (const p of P) for (const e of p.list) if (!Q.museumHas(e.key)) { const h = nextHow(e, p.wing); if (h) cand.push({ e, p, ...h }); }
  const next = cand.sort((a, b) => a.d - b.d).slice(0, 3), nextKey = new Map(next.map(n => [n.e.key, n]));
  const rank = e => Q.museumHas(e.key) ? 0 : nextKey.has(e.key) ? 1 : 2;
  let sel = null; for (const p of P) for (const e of p.list) if (e.key === UI.museumSel) sel = { e, p };
  const wings = P.map(p => `<section class="mu-wing ${p.done ? 'done' : ''}"><div class="mu-head"><h3>${esc(p.wing.name)}</h3><span class="mono">${p.got} / ${p.total}</span><span class="bar"><i style="width:${p.total ? p.got / p.total * 100 : 0}%"></i></span><span class="tag ${p.done ? 'ok' : ''}" data-tip="text:Permanent bonus for completing this wing">${p.done ? '✓ ' : ''}${esc(p.wing.gives)}</span></div>
    <div class="mu-tiles">${p.list.map((e, i) => [e, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(([e]) => { const k = Q.museumHas(e.key), n = nextKey.get(e.key); return `<button class="mu-t ${k ? 'on' : ''} ${n ? 'next' : ''} ${sel && sel.e.key === e.key ? 'sel' : ''}" data-do="museumpick" data-a="${esc(e.key)}" aria-label="${k ? esc(e.name) : n ? esc('Next: ' + n.how) : 'Not found yet'}"${n ? ` data-tip="text:${esc(n.how)}"` : ''}>${art(e, k)}</button>`; }).join('')}</div></section>`).join('');
  const card = sel ? (() => { const k = Q.museumHas(sel.e.key), when = (S().museum.got || {})[sel.e.key], h = !k && nextHow(sel.e, sel.p.wing); return `<aside class="panel mu-card"><span class="mu-big">${art(sel.e, k)}</span><span class="k">${esc(sel.p.wing.name)}</span><h2>${esc(shownName(sel.e, sel.p.wing, k))}</h2><p>${k ? esc(sel.e.text || '') : h ? esc(h.how) : 'Not found yet.'}</p>${k && when > 1e11 ? `<small class="dim">Added ${new Date(when).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</small>` : ''}</aside>`; })()
    : `<aside class="panel mu-card"><span class="k">Museum · ${tot} of ${all}</span><h2>Next to find</h2>${next.length ? `<div class="mu-next">${next.map(n => `<button class="mu-next-row" data-do="museumpick" data-a="${esc(n.e.key)}"><span class="mu-next-art">${art(n.e, false)}</span><span><b>${esc(shownName(n.e, n.p.wing, false))}</b><small>${esc(n.how)}</small></span></button>`).join('')}</div>` : `<p>Keep exploring: new things turn up as you go.</p>`}</aside>`;
  return `<div class="museum"><section class="panel mu-main">${wings}</section>${card}</div>`; };
UI.DO.museumpick = a => { UI.museumSel = UI.museumSel === a ? null : a; UI.render(false); };
/* ---------- Trial tower: the floors as a ladder, the boss and its prize at the top ---------- */
UI.V.tower = () => { const town = S().town, T = (D.TOWERS || {})[town]; if (!T) return `<section class="panel"><h2>No tower here</h2></section>`;
  const cleared = Q.towerFloor(town), next = Q.towerNext(town), boss = D.MON[T.floors[T.floors.length - 1]], prize = D.ITEMS[T.prize], cl = Q.combatLvl(), fighting = Q.act && Q.act.kind === 'fight' && D.MON[Q.act.id] && D.MON[Q.act.id].tower;
  const tone = cl >= T.rec ? 'ok' : cl >= T.rec - 6 ? 'warn' : 'bad';
  const rows = T.floors.map((id, i) => { const m = D.MON[id], done = i < cleared, cur = i === cleared, top = i === T.floors.length - 1;
    return `<li class="tw-floor ${done ? 'done' : cur ? 'next' : 'later'} ${top ? 'top' : ''}"><span class="tw-n">${done ? '✓' : i + 1}</span><span class="tw-art">${Q.monSprite(m, 48, done || cur ? '' : 'sil')}</span><div><b>${done || cur ? esc(m.name) : '???'}</b><small>Lv ${m.cl}${top ? ' · boss' : ''}</small></div>${cur ? `<button class="btn primary" data-do="towerfight" data-a="${id}">${fighting && Q.act.id === id ? 'Fighting…' : top ? 'Challenge' : 'Climb'}</button>` : done ? `<button class="btn sm" data-do="towerfight" data-a="${id}">Again</button>` : ''}</li>`; }).reverse().join('');
  return `<div class="tower-page"><section class="panel tw-main"><div class="phead"><div><span class="k">Trial tower · ${esc(D.TOWN[town].name)}</span><h2>${esc(T.name)}</h2></div><span class="tag ${tone}" data-tip="text:Optional. Recommended Combat ${T.rec}; yours is ${cl}.">${DQ.ico('sword')} ${T.rec} · you ${cl}</span></div><ol class="tw-ladder">${rows}</ol><p class="hint">Optional · progress is kept</p></section>
    <aside class="panel tw-side"><span class="k">At the top</span><span class="tw-boss">${Q.monSprite(boss, 96, cleared >= T.floors.length - 1 ? '' : 'sil')}</span><h3>${cleared >= T.floors.length - 1 ? esc(boss.name) : '???'}</h3>
      <div class="tw-prize ${Q.towerDone(town) ? 'got' : ''}" data-tip="item:${T.prize}"><span class="activity-item-art" style="--art-size:48px">${Q.itemIco(prize)}</span><div><b>${esc(prize.name)}</b><small>${esc(prize.unique.text)}</small><small class="dim">${Q.towerDone(town) ? '✓ Won' : 'First victory'}</small></div></div>
      <div class="tw-all">${Object.values(D.TOWERS).map(x => `<span class="tw-dot ${Q.towerDone(x.town) ? 'on' : Q.towerFloor(x.town) ? 'part' : ''}" data-tip="text:${esc(D.TOWN[x.town].name)}: ${Q.towerFloor(x.town)}/${x.floors.length}"></span>`).join('')}</div></aside></div>`; };
/* ---------- world events (owner, 26 Nov 2026): a new event opens full-screen in the away-encounter scene
   (player_feedback.js, UI.DO.openevent); Decide later or Escape leaves it waiting in Activity. Under #worldcard only
   an event under way (a fight or ore to mine) shows as a pill, then its outcome, and damaged buildings on Village. ---------- */
const WS = () => Q.worldState;
const cardHost = () => { let el = document.getElementById('worldcard'); if (!el) { el = document.createElement('div'); el.id = 'worldcard'; el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); } return el; };
UI.worldCard = () => { if (typeof document === 'undefined' || !Q.S) return; const el = cardHost(), W = WS(), ev = Q.worldActive ? Q.worldActive() : W.active, r = W.result, dm = damageHtml();
  if (!ev && !r) { el.innerHTML = dm; el.className = dm ? 'show' : ''; return; }
  if (r && !ev) { el.className = 'show result'; el.innerHTML = dm + `<div class="wc" style="--c:${r.col}"><span class="wc-ic">${ico(r.ic)}</span><div class="wc-b"><b>${esc(r.title)}</b><p>${esc(r.msg)}</p></div><button class="wc-x" data-do="worldclose" aria-label="Close">×</button></div>`; return; }
  const d = ev.doing || {}; el.className = 'show pill'; el.innerHTML = dm + `<button class="wc-pill" style="--c:${ev.def.col}" data-do="go" data-a="${d.fight ? 'combat' : esc(d.go || 'overview')}">${ico(ev.def.ic)}<b>${esc(ev.title)}</b>${d.need ? `<span class="mono">${ev.count}/${d.need}</span>` : '<span>under way</span>'}</button>`; };
/* the scene's picture: the creature you would face, the villager asking, or the thing on offer; all drawn in code */
UI.eventArt = e => { if (!e || e.type !== 'world') return ''; Q.inboxRefresh && Q.inboxRefresh(); const x = e.data || {}, it = id => id && D.ITEMS[id] ? Q.itemIco(D.ITEMS[id]) : '';
  let art = '';
  try { if (x.mon && D.MON[x.mon]) art = Q.monSprite(D.MON[x.mon], 128, 'we-foe');
    else if (e.ev === 'errand') art = (Q.folkPortrait ? Q.folkPortrait(x.giver, 128, 'we-face') : '') + it(x.item);
    else if (e.ev === 'merchant') art = it(x.gem); else if (e.ev === 'shrine') art = it(x.item); else if (e.ev === 'star') art = it('star_shard'); } catch (z) { art = ''; }
  const when = e.how === 'away' ? 'While you were away' : e.how === 'idle' ? 'While you were busy elsewhere' : '';
  return `<span class="we-art">${art || ico(e.ic)}</span>${when ? `<span class="we-when">${when} · it waited for you</span>` : ''}`; };
Q.worldShow = id => { if (UI.DO.openevent) UI.DO.openevent(id); };
UI.DO.worldopen = id => { const L = Q.worldWaiting ? Q.worldWaiting() : []; const e = L.find(x => String(x.id) === String(id)) || L[L.length - 1]; if (e) UI.DO.openevent(e.id); };
UI.DO.worldchoose = a => { Q.worldChoose(a); UI.worldCard(); UI.render && UI.render(false); };
UI.DO.worldclose = () => { WS().result = null; UI.worldCard(); };
Q.on('world', () => UI.worldCard());
/* ---------- damaged buildings: on the Village page only, as a card over the page (it moves nothing), one Repair each ---------- */
const damageHtml = () => { if (UI.view !== 'projects' || !Q.S) return ''; const dmg = Object.keys(S().damaged || {}).filter(id => D.PROJECTS[id] && D.PROJECTS[id].town === S().town); if (!dmg.length) return '';
  return `<div class="wc damaged-row" style="--c:#e5b04a"><span class="wc-ic">${ico('house')}</span><div class="wc-b"><b>Damaged</b><p>No bonus until repaired.</p><div class="wc-ch">${dmg.map(id => `<button class="btn ${S().coins >= Q.repairCost(id) ? 'primary' : ''}" data-do="repair" data-a="${id}">${esc(D.PROJECTS[id].name.replace(/^\w+ the /, '').replace(/^./, c => c.toUpperCase()))}<small>${fmt(Q.repairCost(id))} coins</small></button>`).join('')}</div></div></div>`; };
UI.DO.repair = id => { Q.repair(id); UI.render(false); };
/* a waiting world event shows in its town's scene as a marker over the square (owner, 7 Dec 2026: the place itself is
   the HUD); a click opens the event's scene. One marker per scene, the newest event. */
const marks = () => { if (!Q.S) return; const L = (Q.worldWaiting ? Q.worldWaiting() : []);
  for (const im of document.querySelectorAll('#view img.scene[data-town]')) { const box = im.parentElement; if (!box) continue;
    box.querySelectorAll(':scope > .world-mark').forEach(m => m.remove());
    const e = [...L].reverse().find(x => x.town === im.dataset.town); if (!e) continue;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    const b = document.createElement('button'); b.className = 'world-mark'; b.dataset.do = 'worldopen'; b.dataset.a = e.id; b.style.setProperty('--c', e.col || '#e8b44e');
    b.setAttribute('aria-label', `Something is happening: ${e.title}`); b.dataset.tip = 'text:' + e.title;
    b.innerHTML = ico(e.ic || 'star'); box.appendChild(b);
    /* the first of a few spots round the square that covers no site sign or other hotspot */
    const others = [...box.querySelectorAll('.site-spot,.hearth-spot,.lw-poke')].map(x => x.getBoundingClientRect());
    for (const [fx, fy] of [[.5, .56], [.36, .5], [.64, .5], [.5, .3], [.25, .72], [.75, .72]]) {
      b.style.left = (im.offsetLeft + im.offsetWidth * fx) + 'px'; b.style.top = (im.offsetTop + im.offsetHeight * fy) + 'px';
      const r = b.getBoundingClientRect(); if (!others.some(o => o.left < r.right + 6 && o.right > r.left - 6 && o.top < r.bottom + 6 && o.bottom > r.top - 6)) break; } } };
Q.worldMarks = marks;
const render0 = UI.render; UI.render = f => { render0(f); try { UI.worldCard(); marks(); } catch (e) {} };
Q.on('inbox', () => { try { marks(); } catch (e) {} });
/* ---------- welcome back: new museum entries from the time away, as one line ---------- */
const wb0 = UI.welcomeBody;
if (wb0) UI.welcomeBody = (sum, gap) => { const fresh = Q.museumScan ? Q.museumScan({ quiet: true }) : [], h = wb0(sum, gap); if (!fresh.length) return h;
  const line = `<div class="wb-sec wb-museum"><span class="k">Museum</span><p>${ico('museum')} ${fresh.length} new ${fresh.length === 1 ? 'entry' : 'entries'}: ${fresh.slice(0, 3).map(f => esc(f.entry.name)).join(', ')}${fresh.length > 3 ? '…' : ''}</p></div>`;
  return h.includes('<div class="wb-sec wb-decide') ? h.replace('<div class="wb-sec wb-decide', line + '<div class="wb-sec wb-decide') : h + line; };
/* the Moonlit Hart: its own drawing */
const A = Q.pixelArt;
if (A && A.CREATURE_SPECS) A.CREATURE_SPECS.ev_hart = () => { const s = A.Spr(32, 32), c = A.ramp('#e8f0ff'), dk = A.ramp('#a8b8d8'), ant = A.ramp('#f4e8c0');
  for (const x of [8, 12, 19, 23]) { s.rect(x, 21, 2, 8, x > 15 ? dk : c); s.fix(x, 29, '#6a7890'); s.fix(x + 1, 29, '#6a7890'); }
  s.ell(15, 18, 9, 4.6, c); s.ell(13, 16, 6, 2, A.ramp('#ffffff')); s.poly([[21, 16], [24, 8], [27, 9], [25, 18]], c); s.ell(26, 8, 3.4, 2.6, c); s.poly([[28, 8], [32, 10], [28, 11]], c); s.fix(31, 10, '#3a4a6a'); s.fix(27, 7, '#3a5a9a');
  for (const [a, b, e, f] of [[25, 6, 23, 0], [23, 3, 20, 1], [27, 6, 29, 0], [29, 3, 32, 1], [24, 2, 25, 0]]) s.line(a, b, e, f, null, '#f4e8c0'); s.poly([[6, 16], [3, 13], [5, 18]], c);
  for (const [x, y] of [[4, 8], [10, 5], [18, 6], [2, 22]]) s.fix(x, y, '#ffffff'); return s; };
UI.DO.towerfight = id => { if (Q.startAct('fight', id)) { UI.taskChoice.combat = id; Q.go('combat'); } else UI.render(false); };
})();
