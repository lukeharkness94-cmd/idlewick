/* World Life pages (Dec 2026): the Museum (Guide → Museum) and the Trial tower (Combat → Trial tower). Rules live in
   js/museum.js and js/towers.js; this file only draws them. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, ico, fmt } = Q;
/* ---------- Museum: wings as rows of picture tiles; a finished wing shows its bonus as earned ---------- */
const art = (e, known, big) => { try { if (e.art) { const u = e.art(big ? 2 : 1); if (u) return `<span class="activity-item-art ${known ? '' : 'blackout'}" style="--art-size:${big ? 64 : 32}px"><img src="${u}" alt="${known ? esc(e.name) : ''}" width="${big ? 64 : 32}" height="${big ? 64 : 32}"></span>`; } if (e.mon) return Q.monSprite(D.MON[e.mon], 48, known ? '' : 'sil'); if (e.pet) return known ? (e.evolved && Q.pixelArt && Q.pixelArt.hasCreature('evolved:' + e.pet) ? Q.artImage('creature', 'evolved:' + e.pet, 48, '', e.name) : Q.petSprite(D.PET[e.pet], 48)) : `<span class="col-unk">${Q.eggImg ? Q.eggImg(e.pet, 48) : ''}</span>`; if (e.item) return `<span class="activity-item-art ${known ? '' : 'blackout'}" style="--art-size:32px">${Q.itemIco(D.ITEMS[e.item])}</span>`; } catch (x) {} return `<span class="mu-ic ${known ? '' : 'unk'}">${ico(e.ic || 'star')}</span>`; };
UI.museumSel = null;
UI.museumAll = new Set();
/* what you could add next and how (check-in plan item 5, 7 Dec 2026): read from the save, never naming a creature you
   have not met; d is how far off it is, so the nearest three lead. Curiosities come only from events, so they never do. */
const nextHow = (e, w) => { try {
  const cl = Q.combatLvl(), m = e.mon && D.MON[e.mon];
  if (w.id === 'creatures' && m && (S().beast.kills[m.id] || 0) > 0) { const want = Q.hallDrop && Q.hallDrop(m.id); if (!want) return null; const it = D.ITEMS[want.id];
    return Q.have(want.id) > 0 ? { how: `Give its ${it.name.toLowerCase()}`, d: 0 } : { how: `${m.hl ? 'Catch' : 'Defeat'} it for its ${it.name.toLowerCase()}`, d: 3 }; }
  if (w.id === 'creatures' && m) { if (m.hl) { const L = Q.huntLevel ? Q.huntLevel() : Q.lvl('hunting'); return Q.skillUnlocked('hunting') && L >= m.hl ? { how: `Hunt one, Lv ${m.hl}`, d: L - m.hl } : null; }
    return Q.townUnlocked(m.town) && m.cl <= cl + 5 ? { how: `Defeat one in ${D.TOWN[m.town].name}, Lv ${m.cl}`, d: Math.abs(m.cl - cl) } : null; }
  if (w.id === 'trophies' && m) return Q.townUnlocked(m.town) && !m.tower ? { how: `Beat ${m.boss ? m.boss.short || m.name : m.mini ? m.mini.short || m.name : m.name}, Lv ${m.cl}`, d: Math.max(0, m.cl - cl) + 2 } : null;
  if (w.id === 'beasts' && e.pet) { if (e.evolved) { const own = S().pets.owned[e.pet]; return own ? { how: `Raise ${D.PET[e.pet].name} to Bond 10`, d: 6 } : null; }
    const o = Q.petOdds ? Q.petOdds(e.pet) : null; if (!o || o.where === 'Unknown') return null;
    return o.price ? { how: `Buy at ${o.where.replace('Shop, ', '')}, ${fmt(o.price)} coins`, d: S().coins >= o.price ? 1 : 8 } : o.trap ? { how: `${o.where}, ${o.tracks}/5 tracks`, d: 5 - o.tracks } : o.p ? { how: `${o.where}, ${Q.chancePct(o.p)} chance per ${o.per}`, d: 12 } : null; }
  if (w.id === 'relics' && e.item) { const pr = Object.values(D.PROJECTS || {}).find(p => p.relic === e.item); return Q.have(e.item) > 0 && pr ? { how: `Use it: ${pr.name}`, d: 0 } : null; }
  if (w.id === 'bellroom' && e.floor) { if (!Q.raidsOpen || !Q.raidsOpen()) return null; const best = (S().raids || {}).best || 0; return { how: `Clear floor ${e.floor} of the Bell Raids`, d: Math.max(0, e.floor - best) }; }
  if (w.id === 'rarefinds' && e.item) { const r = D.DEPTH_RARE[e.item]; return Q.have(e.item) > 0 && r ? { how: `Donate it from the ${D.SK[r.skill].name} page`, d: 0 } : null; }
} catch (x) {} return null; };
/* a creature you have met keeps its face and name while its hall entry waits for its drop */
const met = e => !!(e.mon && (S().beast.kills[e.mon] || 0) > 0);
const shownName = (e, w, k) => k || met(e) ? e.name : w.id === 'trophies' || w.id === 'relics' || w.id === 'rarefinds' && (Q.have(e.item) > 0 || (Q.depthRareInfo && (Q.depthRareInfo(e.item) || {}).found)) ? e.name : w.id === 'beasts' && Q.eggKind ? Q.eggKind(e.pet).name : '???';
UI.V.museum = () => { if (!Q.museumProgress) return ''; Q.museumScan({ quiet: true });
  const P = Q.museumProgress(), tot = P.reduce((n, p) => n + p.got, 0), all = P.reduce((n, p) => n + p.total, 0);
  const cand = []; for (const p of P) for (const e of p.list) if (!Q.museumHas(e.key)) { const h = nextHow(e, p.wing); if (h) cand.push({ e, p, ...h }); }
  const next = cand.sort((a, b) => a.d - b.d).slice(0, 3), nextKey = new Map(next.map(n => [n.e.key, n]));
  const rank = e => Q.museumHas(e.key) ? 0 : nextKey.has(e.key) ? 1 : 2;
  let sel = null; for (const p of P) for (const e of p.list) if (e.key === UI.museumSel) sel = { e, p };
  /* what champions, quests and finished wings leave you: no entries to fill, only things to put on show (js/on_show.js) */
  const keeps = (Q.showKeepsakes ? Q.showKeepsakes() : []).map(x => ({ key: x.key, name: x.name, text: x.text, keep: true, art: k => Q.showUrl ? Q.showUrl(x, 2 * k) : '' })), KP = { wing: { id: 'keeps', name: 'Keepsakes' } };
  if (!sel) { const e = keeps.find(x => x.key === UI.museumSel); if (e) sel = { e, p: KP }; }
  const wings = P.map(p => `<section class="mu-wing ${p.done ? 'done' : ''}"><div class="mu-head"><h3>${esc(p.wing.name)}</h3><span class="mu-n">${p.done ? 'All' : p.got + ' of'} ${p.total} found</span><span class="mu-gives ${p.done ? 'ok' : ''}">${p.done ? '✓ ' : 'When it’s full: '}${esc(p.wing.gives)}</span></div>
    <div class="mu-tiles">${(() => { const all = UI.museumAll.has(p.wing.id), sorted = p.list.map((e, i) => [e, i]).sort((a, b) => rank(a[0]) - rank(b[0]) || a[1] - b[1]).map(([e]) => e);
      const shown = all ? sorted : sorted.filter(e => rank(e) < 2 || sel && sel.e.key === e.key), rest = sorted.filter(e => !shown.includes(e));
      const tile = e => { const k = Q.museumHas(e.key), n = nextKey.get(e.key); return `<button class="mu-t ${k ? 'on' : ''} ${n ? 'next' : ''} ${sel && sel.e.key === e.key ? 'sel' : ''}" data-do="museumpick" data-a="${esc(e.key)}" aria-label="${k ? esc(e.name) : n ? esc('Next: ' + n.how) : 'Not found yet'}"${n ? ` data-tip="text:${esc(n.how)}"` : ''}>${art(e, k || met(e))}</button>`; };
      /* what is still to find folds into one strip (owner, 21 Dec 2026, polish sweep: "Fold the unfound") */
      const strip = rest.length ? `<div class="mu-rest"><span class="mu-rest-strip" aria-hidden="true">${rest.slice(0, 10).map(e => `<span>${art(e, false)}</span>`).join('')}</span><span class="mu-rest-txt"><b>${fmt(rest.length)} still to find</b><button type="button" class="mu-rest-more" data-do="museumall" data-a="${esc(p.wing.id)}">Show all</button></span></div>`
        : all && p.total - p.got > 0 ? `<button type="button" class="mu-rest-more mu-rest-less" data-do="museumall" data-a="${esc(p.wing.id)}">Show fewer</button>` : '';
      return shown.map(tile).join('') + strip; })()}</div></section>`).join('');
  const keepRow = keeps.length ? `<section class="mu-wing mu-keeps"><div class="mu-head"><h3>Keepsakes</h3><span class="mu-n">${keeps.length}</span><span class="mu-gives">From champions, quests and full wings</span></div><div class="mu-tiles">${keeps.map(e => `<button class="mu-t on ${sel && sel.e.key === e.key ? 'sel' : ''}" data-do="museumpick" data-a="${esc(e.key)}" aria-label="${esc(e.name)}">${art(e, true)}</button>`).join('')}</div></section>` : '';
  const card = sel ? (() => { const k = !!sel.e.keep || Q.museumHas(sel.e.key), when = (S().museum.got || {})[sel.e.key], h = !k && nextHow(sel.e, sel.p.wing), odds = UI.museumOdds ? UI.museumOdds(sel.e, sel.p.wing) : '';
    /* the odds block says how to get it, so the how line is not said twice (a boss's how stays: its odds are its drops) */
    const line = k || met(sel.e) ? sel.e.text || '' : odds && sel.p.wing.id !== 'trophies' ? '' : h ? h.how : 'Not found yet.';
    return `<aside class="panel mu-card"><span class="mu-big">${art(sel.e, k || met(sel.e), true)}</span><span class="k">${esc(sel.p.wing.name)}</span><h2>${esc(shownName(sel.e, sel.p.wing, k))}</h2>${line ? `<p>${esc(line)}</p>` : ''}${k && when > 1e11 ? `<small class="dim">Added ${new Date(when).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })}</small>` : ''}${odds}${k && UI.showHtml ? UI.showHtml(sel.e.key) : ''}</aside>`; })()
    : `<aside class="panel mu-card"><span class="k">Museum: ${tot} of ${all}</span><h2>Next to find</h2>${next.length ? `<div class="mu-next">${next.map(n => `<button class="mu-next-row" data-do="museumpick" data-a="${esc(n.e.key)}"><span class="mu-next-art">${art(n.e, met(n.e))}</span><span><b>${esc(shownName(n.e, n.p.wing, false))}</b><small>${esc(n.how)}</small></span></button>`).join('')}</div>` : `<p>Keep exploring: new things turn up as you go.</p>`}</aside>`;
  return `<div class="museum"><section class="panel mu-main">${wings}${keepRow}</section>${card}</div>`; };
UI.DO.museumall = w => { if (UI.museumAll.has(w)) UI.museumAll.delete(w); else UI.museumAll.add(w); UI.render(false); };
UI.DO.museumgive = id => { const want = Q.hallDrop && Q.hallDrop(id); if (Q.museumGive && Q.museumGive(id)) { Q.toast && Q.toast(`${D.MON[id].name}’s ${D.ITEMS[want.id].name.toLowerCase()} is on show in the Hall of Creatures.`); Q.sfx && Q.sfx('perk'); } UI.render(false); };
UI.DO.museumpick = a => { UI.museumSel = UI.museumSel === a ? null : a; UI.render(false); };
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
    else if (e.ev === 'merchant' && x.offer) art = x.offer.kind === 'egg' ? (Q.eggImg ? Q.eggImg(x.offer.id, 96) : '') : it(x.offer.id);
    else if (e.ev === 'star') art = it('star_shard'); } catch (z) { art = ''; }
  const when = e.how === 'away' ? 'While you were away' : e.how === 'idle' ? 'While you were busy elsewhere' : '';
  return `<span class="we-art">${art || ico(e.ic)}</span>${when ? `<span class="we-when">${when}, it waited for you</span>` : ''}`; };
/* a funded festival: a tag on the day, in the town that holds it (the same place as the market day's) */
UI.festivalTag = () => { if (!Q.S || !Q.festivalToday || !Q.festivalToday(S().town)) return ''; return `<span class="market-tag festival-tag" data-tip="text:${esc(Q.festivalLine(S().town))}">${ico('star')}Festival today</span>`; };
Q.worldShow = id => { if (UI.DO.openevent) UI.DO.openevent(id); };
UI.DO.worldopen = id => { const L = Q.worldWaiting ? Q.worldWaiting() : []; const e = L.find(x => String(x.id) === String(id)) || L[L.length - 1]; if (e) UI.DO.openevent(e.id); };
UI.DO.worldchoose = a => { Q.worldChoose(a); UI.worldCard(); UI.render && UI.render(false); };
UI.DO.worldclose = () => { WS().result = null; UI.worldCard(); };
Q.on('world', () => UI.worldCard());
/* ---------- damaged buildings: on the Village page only, as a card over the page (it moves nothing), one Repair each ---------- */
const damageHtml = () => { if (UI.view !== 'projects' || !Q.S) return ''; const dmg = Object.keys(S().damaged || {}).filter(id => D.PROJECTS[id] && D.PROJECTS[id].town === S().town); if (!dmg.length) return '';
  return `<div class="wc damaged-row" style="--c:#e5b04a"><span class="wc-ic">${ico('house')}</span><div class="wc-b"><b>Damaged</b><p>No bonus until repaired.</p><div class="wc-ch">${dmg.map(id => `<button class="btn ${S().coins >= Q.repairCost(id) ? 'primary' : ''}" data-do="repair" data-a="${id}">${esc(D.PROJECTS[id].name.replace(/^.*? the /, '').replace(/^./, c => c.toUpperCase()))}<small>${fmt(Q.repairCost(id))} coins</small></button>`).join('')}</div></div></div>`; };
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
  const i = h.lastIndexOf('</div>'); return i < 0 ? h + line : h.slice(0, i) + line + h.slice(i); };
UI.DO.towerfight = id => { if (Q.startAct('fight', id)) { UI.taskChoice.combat = id; Q.go('combat'); } else UI.render(false); };
})();
