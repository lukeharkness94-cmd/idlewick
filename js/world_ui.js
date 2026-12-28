/* World Life pages (Dec 2026): the Museum (Guide → Museum) and the Trial tower (Combat → Trial tower). Rules live in
   js/museum.js and js/towers.js; this file only draws them. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, ico, fmt } = Q;
/* ---------- Museum: wings as rows of picture tiles; a finished wing shows its bonus as earned ---------- */
const art = (e, known, big) => { try { if (e.art) { const u = e.art(big ? 2 : 1); if (u) return `<span class="activity-item-art ${known ? '' : 'blackout'}" style="--art-size:${big ? 64 : 32}px"><img src="${u}" alt="${known ? esc(e.name) : ''}" width="${big ? 64 : 32}" height="${big ? 64 : 32}"></span>`; } if (e.mon) return Q.monSprite(D.MON[e.mon], 48, known ? '' : 'sil'); if (e.pet) return known ? (e.evolved && Q.pixelArt && Q.pixelArt.hasCreature('evolved:' + e.pet) ? Q.artImage('creature', 'evolved:' + e.pet, 48, '', e.name) : Q.petSprite(D.PET[e.pet], 48)) : `<span class="col-unk">${Q.eggImg ? Q.eggImg(e.pet, 48) : ''}</span>`; if (e.item) return `<span class="activity-item-art ${known ? '' : 'blackout'}" style="--art-size:32px">${Q.itemIco(D.ITEMS[e.item])}</span>`; } catch (x) {} return `<span class="mu-ic ${known ? '' : 'unk'}">${ico(e.ic || 'star')}</span>`; };
UI.museumSel = null;
UI.museumAll = new Set();
/* what you could add next and how (check-in plan item 5, 7 Dec 2026): read from the save, never naming a creature you
   have not met; d is how far off it is, so the nearest three lead. */
const nextHow = (e, w) => { try {
  const cl = Q.combatLvl(), m = e.mon && D.MON[e.mon];
  if (w.id === 'creatures' && m && (S().beast.kills[m.id] || 0) > 0) { const want = Q.hallDrop && Q.hallDrop(m.id); if (!want) return null; const it = D.ITEMS[want.id];
    return Q.have(want.id) > 0 ? { how: `Give the ${it.name.toLowerCase()}`, d: 0 } : { how: `${m.hl ? 'Catch' : 'Defeat'} more for the ${it.name.toLowerCase()}`, d: 3 }; }
  if (w.id === 'creatures' && m) { if (m.hl) { const L = Q.huntLevel ? Q.huntLevel() : Q.lvl('hunting'); return Q.skillUnlocked('hunting') && L >= m.hl ? { how: `Hunt this animal, Lv ${m.hl}`, d: L - m.hl } : null; }
    return Q.townUnlocked(m.town) && m.cl <= cl + 5 ? { how: `Defeat this creature in ${D.TOWN[m.town].name}, Lv ${m.cl}`, d: Math.abs(m.cl - cl) } : null; }
  if (w.id === 'trophies' && m) return Q.townUnlocked(m.town) && !m.tower ? { how: `Beat ${m.boss ? m.boss.short || m.name : m.mini ? m.mini.short || m.name : m.name}, Lv ${m.cl}`, d: Math.max(0, m.cl - cl) + 2 } : null;
  if (w.id === 'beasts' && e.pet) { if (e.evolved) { const own = S().pets.owned[e.pet]; return own ? { how: `Raise ${D.PET[e.pet].name} to Bond 10`, d: 6 } : null; }
    const o = Q.petOdds ? Q.petOdds(e.pet) : null; if (!o || o.where === 'Unknown') return null;
    return o.price ? { how: `Buy at ${o.where.replace('Shop, ', '')}, ${fmt(o.price)} coins`, d: S().coins >= o.price ? 1 : 8 } : o.trap ? { how: `${o.where}, ${o.tracks}/5 tracks`, d: 5 - o.tracks } : o.p ? { how: `${o.where}, ${Q.chancePct(o.p)} chance per ${o.per}`, d: 12 } : null; }
  if (w.id === 'relics' && e.item) { const pr = Object.values(D.PROJECTS || {}).find(p => p.relic === e.item); return Q.have(e.item) > 0 && pr ? { how: `Use this: ${pr.name}`, d: 0 } : null; }
  if (w.id === 'curios' && Q.strayInfo) { const s = Q.strayInfo(e.key.slice(2)); return s ? { how: s.where, d: s.open ? 9 : 40 } : null; }
  if (w.id === 'bellroom' && e.floor) { if (!Q.raidsOpen || !Q.raidsOpen()) return null; const best = (S().raids || {}).best || 0; return { how: `Clear floor ${e.floor} of the Bell Raids`, d: Math.max(0, e.floor - best) }; }
  if (w.id === 'rarefinds' && e.item) { const r = D.DEPTH_RARE[e.item]; return Q.have(e.item) > 0 && r ? { how: `Donate this from the ${D.SK[r.skill].name} page`, d: 0 } : null; }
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
  const wings = P.map(p => `<section class="mu-wing ${p.done ? 'done' : ''}"><div class="mu-head"><h3>${esc(p.wing.name)}</h3><span class="mu-n">${p.done ? 'All' : p.got + ' of'} ${p.total} found</span><span class="mu-gives ${p.done ? 'ok' : ''}">${p.done ? '✓ ' : 'When this wing’s full: '}${esc(p.wing.gives)}</span></div>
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
/* ---------- welcome back: new museum entries from the time away, as one line ---------- */
const wb0 = UI.welcomeBody;
if (wb0) UI.welcomeBody = (sum, gap) => { const fresh = Q.museumScan ? Q.museumScan({ quiet: true }) : [], h = wb0(sum, gap); if (!fresh.length) return h;
  const line = `<div class="wb-sec wb-museum"><span class="k">Museum</span><p>${ico('museum')} ${fresh.length} new ${fresh.length === 1 ? 'entry' : 'entries'}: ${fresh.slice(0, 3).map(f => esc(f.entry.name)).join(', ')}${fresh.length > 3 ? '…' : ''}</p></div>`;
  const i = h.lastIndexOf('</div>'); return i < 0 ? h + line : h.slice(0, i) + line + h.slice(i); };
UI.DO.towerfight = id => { if (Q.startAct('fight', id)) { UI.taskChoice.combat = id; Q.go('combat'); } else UI.render(false); };
})();
