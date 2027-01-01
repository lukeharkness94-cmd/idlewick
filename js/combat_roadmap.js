/* Combat: the road map (owner, 6 Dec 2026, of the combat layouts: "I like B3's road map"; the layout chosen then, option
   3, had a tray item "Road map (opens B3's map as a drawer)"; built 13 Dec 2026). A "Road map" button in the tray under
   the stage (the next-fight panel) opens a drawer over the stage and the tray: the eight towns down the left as stops
   on one road (where you are, bosses beaten, roads still closed), and the chosen town's own stretch of road on the
   right: its two fighting areas with their level ranges and creatures, its challenges, its boss, its trial tower and
   the road on to the next town. A click picks: an area or a creature is selected in Where to fight (over the fight if
   one is running), a challenge or the boss is shown in the panel under the stage, the tower opens the Trial tower. It
   only ever selects: nothing here starts a fight. Things in another town wait for an explicit Travel. Locked content
   follows the usual rule: creatures you have not met are silhouettes with no name; places, bosses, challenges and
   towers are named. Read from the save only; nothing saved. tests/combat-roadmap.cjs. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, S = () => DQ.S, { esc, ico } = DQ;
UI.rmOpen = false; UI.rmTown = null; UI.rmSel = null;
const met = id => (S().beast.kills[id] || 0) > 0;
const fightAct = () => DQ.act && DQ.act.kind === 'fight' ? DQ.act : null;
const here = () => S().town;
const reached = t => !!(S().towns[t] && S().towns[t].visited);
const beaten = t => !!(S().towns[t] && S().towns[t].boss);
const short = m => esc(((m.boss && m.boss.short) || (m.mini && m.mini.short) || m.name).replace(/^the /i, ''));
const areasOf = t => DQ.combatAreas ? DQ.combatAreas(t) : [];
const lvRange = a => { const lv = a.monsters.map(x => (D.MON[x.id] || {}).cl || 0); return [Math.min(...lv), Math.max(...lv)]; };
/* the named fights of a town, in the order you meet them: its challenges (by their gate), then its boss */
const challengesOf = t => D.MONLIST.filter(m => m.mini && !m.tower && !m.champ && m.town === t).sort((a, b) => (a.mini.req || 0) - (b.mini.req || 0));
const bossOf = t => D.MON[(D.TOWN[t] || {}).boss];
const nextTown = t => D.TOWNS[D.TOWN[t].idx + 1] || null;
const townRange = t => { const lv = areasOf(t).flatMap(lvRange), b = bossOf(t); if (b) lv.push(b.cl); return lv.length ? [Math.min(...lv), Math.max(...lv)] : [0, 0]; };
/* the area you are in: the one you are fighting in, else the one you last explored */
const yourArea = () => (fightAct() && fightAct().area) || S().hunt.area || null;

/* ---------- the drawer ---------- */
const townRow = t => { const [lo, hi] = townRange(t.id), on = UI.rmTown === t.id, you = here() === t.id, open = DQ.townUnlocked(t.id);
  const state = you ? `${ico('pin')}You are here` : beaten(t.id) ? '✓ Boss beaten' : open ? (reached(t.id) ? 'Road open' : 'Not visited yet') : `${ico('lock')}Road closed`;
  return `<button type="button" class="rm-c rm-town ${on ? 'on' : ''} ${you ? 'you' : ''} ${open ? '' : 'closed'}" data-do="rmtown" data-a="${t.id}" aria-pressed="${on}" aria-label="${esc(t.name)}, levels ${lo} to ${hi}. ${state.replace(/<[^>]+>/g, '')}"><span class="rm-tn">${esc(t.name)}</span><span class="rm-ts"><small>Lv ${lo}–${hi}</small><small class="rm-st">${state}</small></span></button>`; };
const monBtn = (x, a) => { const m = D.MON[x.id], k = met(m.id), nm = k ? m.name : 'Unknown creature', key = `mon:${a.id}:${m.id}`;
  return `<button type="button" class="rm-c rm-mon ${UI.rmSel === key ? 'sel' : ''}" data-do="rmpick" data-a="${key}" aria-label="${esc(nm)}, level ${m.cl}" data-tip="text:${esc(nm)}, Lv ${m.cl}">${DQ.monSprite(m, 32, k ? '' : 'sil')}</button>`; };
const areaNode = a => { const [lo, hi] = lvRange(a), key = 'area:' + a.id, you = here() === a.town && yourArea() === a.id;
  return `<div class="rm-node rm-area ${UI.rmSel === key ? 'sel' : ''}" data-k="${key}">${you ? `<span class="rm-you">${ico('pin')}You</span>` : ''}<button type="button" class="rm-c rm-pick" data-do="rmpick" data-a="${key}" aria-label="${esc(a.name)}, levels ${lo} to ${hi}"><b>${esc(a.name)}</b><small>Lv ${lo}–${hi}</small></button><div class="rm-mons" role="group" aria-label="Creatures in ${esc(a.name)}">${DQ.encounterOdds(a).map(x => monBtn(x, a)).join('')}</div>${UI.rmAreaExtra ? UI.rmAreaExtra(a) : ''}</div>`; };
const foeNode = (m, kind) => { const key = 'foe:' + m.id, done = kind === 'boss' ? beaten(m.town) : !!(S().minis && S().minis[m.id]), req = (m.boss || m.mini).req;
  return `<button type="button" class="rm-c rm-node rm-foe ${kind} ${done ? 'done' : ''} ${UI.rmSel === key ? 'sel' : ''}" data-k="${key}" data-do="rmpick" data-a="${key}" aria-label="${esc(m.name)}, ${kind === 'boss' ? 'boss' : 'challenge'}, ${done ? 'beaten' : 'combat ' + req}"><span class="rm-art">${DQ.monSprite(m, 48)}</span><span class="rm-t"><b>${short(m)}</b><small>${kind === 'boss' ? 'Boss' : 'Challenge'}, ${done ? '✓ Beaten' : 'Combat ' + req}</small></span></button>`; };
const towerNode = t => { const T = (D.TOWERS || {})[t]; if (!T) return ''; const key = 'tower:' + t, f = DQ.towerFloor ? DQ.towerFloor(t) : 0, n = T.floors.length;
  if (DQ.towerOpen && !DQ.towerOpen()) return `<button type="button" class="rm-c rm-node rm-tower" data-k="${key}" disabled><span class="rm-t"><b>${esc(T.name)}</b><small>${ico('lock')}Tower, Combat ${D.TOWER_MIN}</small></span></button>`;
  return `<button type="button" class="rm-c rm-node rm-tower ${f >= n ? 'done' : ''} ${UI.rmSel === key ? 'sel' : ''}" data-k="${key}" data-do="rmpick" data-a="${key}" aria-label="${esc(T.name)}, trial tower, ${f >= n ? 'climbed' : `floor ${f} of ${n}`}"><span class="rm-t"><b>${esc(T.name)}</b><small>${ico('shield')}${f >= n ? 'Tower, ✓ Climbed' : f ? `Tower, floor ${f + 1} of ${n}` : `Tower, Combat ${T.rec}`}</small></span></button>`; };
const endNode = t => { const n = nextTown(t); if (!n) return `<div class="rm-node rm-end last"><b>The road ends here</b><small>Mind the step.</small></div>`;
  const g = DQ.gateState ? DQ.gateState(t) : null, open = DQ.townUnlocked(n.id), b = bossOf(t);
  const how = open ? `<small>Next town, ${ico('check')}Road open</small>` : `<small>Next town</small><span class="rm-gate"><span class="rm-chip">Beat ${short(b)}</span><span class="rm-chip">or restore ${esc(D.TOWN[t].name)}${g ? `, ${g.done} / ${g.sites}` : ''}</span></span>`;
  return `<button type="button" class="rm-c rm-node rm-end ${open ? 'open' : 'closed'}" data-k="end:${t}" data-do="rmtown" data-a="${n.id}" aria-label="Road to ${esc(n.name)}, ${open ? 'open' : `closed: beat ${short(b)} or finish restoring ${esc(D.TOWN[t].name)}`}"><span class="rm-t"><b>${open ? '' : ico('lock')}${esc(n.name)}</b>${how}</span></button>`; };
/* the selected stop's line, for something you cannot pick from where you stand */
const barHtml = t => { const k = UI.rmSel; if (!k || !UI.rmBar) return '';
  const name = UI.rmBar.name, inTown = UI.rmBar.town;
  if (UI.rmBar.fight) return `<div class="rm-bar" role="status"><span><b>${esc(name)}</b>: you can challenge once this fight is over.</span><button type="button" class="btn sm" data-do="guide" data-a="${UI.rmBar.id}">${ico('book')}Field guide</button></div>`;
  if (inTown && inTown !== here()) { const open = DQ.townUnlocked(inTown), tn = D.TOWN[inTown].name;
    return `<div class="rm-bar" role="status"><span><b>${esc(name)}</b> is in ${esc(tn)}.${open ? '' : ` The road there is closed.`}</span>${open ? `<button type="button" class="btn primary" data-do="rmtravel" data-a="${inTown}">${ico('map')}Travel to ${esc(tn)}</button>` : `<button type="button" class="btn sm" data-do="gateview" data-a="${D.TOWNS[D.TOWN[inTown].idx - 1].id}">${ico('map')}Map</button>`}</div>`; }
  return ''; };
const roadHtml = t => { const T = D.TOWN[t]; if (!T) return '';
  const nodes = [...areasOf(t).map(areaNode), ...challengesOf(t).map(m => foeNode(m, 'mini')), bossOf(t) ? foeNode(bossOf(t), 'boss') : '', towerNode(t), endNode(t)].filter(Boolean);
  /* a road that snakes, three stops a row: left to right, then back right to left */
  const cols = 3, rows = Math.ceil(nodes.length / cols), cells = nodes.map((h, i) => { const r = Math.floor(i / cols), k = i % cols, c = r % 2 ? cols - k : k + 1; return h.replace(/^<(\w+) /, `<$1 style="grid-row:${r + 1};grid-column:${c}" data-i="${i}" `); });
  return `<div class="rm-road" style="--cols:${cols};--rows:${rows}" role="group" aria-label="The road through ${esc(T.name)}"><svg class="rm-path" aria-hidden="true"></svg>${cells.join('')}</div>`; };
const drawerHtml = (shown = false) => { const t = UI.rmTown || here();
  return `<section class="panel rm-drawer${shown ? ' open' : ''}" role="dialog" aria-modal="false" aria-label="Road map"><div class="rm-head"><h2>The road</h2><small>${esc(D.TOWN[t].name)}, ${esc(D.TOWN[t].tag || '')}</small><button type="button" class="btn sm rm-close" data-do="rmclose">${ico('close')}Close</button></div>
    <div class="rm-body"><nav class="rm-towns" aria-label="Towns on the road">${D.TOWNS.map(townRow).join('')}</nav><div class="rm-region">${roadHtml(t)}${barHtml(t)}</div></div></section>`; };
/* the road behind the stops: a dashed track through their centres, in order */
const drawPath = road => { const svg = road && road.querySelector('.rm-path'); if (!svg) return; const box = road.getBoundingClientRect(), z = DQ.zoom || 1;
  const pts = [...road.querySelectorAll(':scope>[data-i]')].sort((a, b) => a.dataset.i - b.dataset.i).map(e => { const r = e.getBoundingClientRect(); return [(r.left + r.width / 2 - box.left) / z, (r.top + r.height / 2 - box.top) / z]; });
  if (pts.length < 2) { svg.innerHTML = ''; return; }
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
    const bend = x0 > box.width / z / 2 ? 70 : -70; /* a turn bulges out at the end of its row */
    d += Math.abs(y1 - y0) < 4 ? ` L ${x1.toFixed(1)} ${y1.toFixed(1)}` : ` C ${(x0 + bend).toFixed(1)} ${y0.toFixed(1)} ${(x1 + bend).toFixed(1)} ${y1.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`; }
  svg.setAttribute('viewBox', `0 0 ${(box.width / z).toFixed(1)} ${(box.height / z).toFixed(1)}`); svg.innerHTML = `<path d="${d}"/>`; };
const sig = () => JSON.stringify([DQ.towerOpen?.(), UI.rmTown, UI.rmSel, UI.rmBar && UI.rmBar.fight, here(), yourArea(), !!fightAct(), Object.keys(S().beast.kills).length, S().minis, Object.values(S().towns).map(x => x && x.boss), S().towers, UI.rmSig ? UI.rmSig() : '']);
/* placed over the stage and the tray, kept across the page's redraws */
const place = () => { const live = UI.view === 'combat' && document.querySelector('#view .combat-x .combat-live'); if (!live) return;
  /* the tray's button: on the next-fight panel's heading */
  const x = live.closest('.combat-x'), kh = live.querySelector('.combat-hud .cw-next .kit-head');
  /* at the larger interface sizes on a short page that heading gives its room to the challenges, so the button moves up to
     the header's own row (26 Dec 2026; it used to go missing) */
  const cl = document.documentElement.classList, up = cl.contains('short') && cl.contains('ui-enlarged') && !x.classList.contains('cw-fighting') && x.querySelector('.combat-hud>.cw-next .wh-minis') && x.querySelector('.cx-tools');
  if (kh && !x.querySelector('.rm-open')) (up || kh).insertAdjacentHTML('beforeend', `<button type="button" class="btn sm rm-open" data-do="rmopen" aria-expanded="false" aria-label="Road map">${ico('map')}<span class="${up ? 'cx-tl' : 'rm-ol'}">Road map</span></button>`);
  const ob = x.querySelector('.rm-open'); if (ob) ob.setAttribute('aria-expanded', String(!!UI.rmOpen));
  live.classList.add('rm-host');
  let dr = live.querySelector(':scope>.rm-drawer');
  if (!UI.rmOpen) { if (dr) { dr.classList.remove('open'); dr.inert = true; } return; }
  const s = sig(); if (!dr || dr.dataset.sig !== s) { const was = dr && dr.querySelector('.rm-region'), scroll = was ? was.scrollTop : 0, f = document.activeElement && dr && dr.contains(document.activeElement) ? document.activeElement.dataset.a : null;
    const html = drawerHtml(!!dr && dr.classList.contains('open')); if (dr) dr.outerHTML = html; else live.insertAdjacentHTML('beforeend', html); dr = live.querySelector(':scope>.rm-drawer'); dr.dataset.sig = s;
    dr.querySelector('.rm-region').scrollTop = scroll; if (f) dr.querySelector(`[data-a="${CSS.escape(f)}"]`)?.focus({ preventScroll: true }); }
  dr.inert = false; requestAnimationFrame(() => { dr.classList.add('open'); drawPath(dr.querySelector('.rm-road')); }); };

/* ---------- picking ---------- */
const close = (focus = true) => { UI.rmOpen = false; UI.rmSel = null; UI.rmBar = null; place(); if (focus) document.querySelector('#view .rm-open')?.focus({ preventScroll: true }); };
const flash = el => { if (!el) return; el.classList.remove('rm-flash'); void el.offsetWidth; el.classList.add('rm-flash'); setTimeout(() => el.classList.remove('rm-flash'), 1600); el.focus({ preventScroll: true }); el.scrollIntoView({ block: 'nearest' }); };
/* what a key names: { kind, town, area, id, name } */
const parse = key => { const p = String(key || '').split(':'), kind = p[0], a = kind === 'area' || kind === 'mon' ? p[1] + ':' + p[2] : p[1], b = p[3];
  if (kind === 'area') { const ar = Object.values(D.AREAS).flat().find(x => x.id === a); return ar && { kind, town: ar.town, area: ar.id, name: ar.name }; }
  if (kind === 'mon') { const ar = Object.values(D.AREAS).flat().find(x => x.id === a), m = D.MON[b]; return ar && m && { kind, town: ar.town, area: ar.id, id: m.id, name: met(m.id) ? m.name : 'An unknown creature' }; }
  if (kind === 'foe') { const m = D.MON[a]; return m && { kind, town: m.town, id: m.id, name: (m.boss && m.boss.short) || (m.mini && m.mini.short) || m.name, boss: !!m.boss }; }
  if (kind === 'tower') { const T = (D.TOWERS || {})[a]; return T && { kind, town: a, name: T.name }; }
  return null; };
/* do the pick in this town: Where to fight's selection, the challenge's tile, or the tower */
const pickHere = p => {
  if (p.kind === 'area' || p.kind === 'mon') { UI.cwArea = p.area; UI.cwCreature = p.kind === 'mon' ? p.id : null; UI.taskChoice.combat = null; UI.cwTab = 'areas'; close(false);
    if (fightAct()) { UI.cwPeek = true; UI.render(false); } else if (document.querySelector('#view .cw-window')) UI.DO.cwchoose(p.area, UI.cwCreature); else UI.render(false);
    const win = document.querySelector('#view .cw-window'), el = win && win.querySelector(`${p.kind === 'mon' ? '.cw-creature-choice' : '.cw-area-choice'}[aria-pressed="true"]`); if (el) el.focus({ preventScroll: true });
    return true; }
  if (p.kind === 'foe') { if (fightAct()) { UI.rmBar = { fight: true, id: p.id, name: p.name }; place(); return false; }
    close(false); const el = p.boss ? document.querySelector('#view .combat-hud .boss-foot') : document.querySelector(`#view .combat-hud .wh-mini-art[data-a="${p.id}"]`)?.closest('.wh-mini')?.querySelector('.btn') || null;
    flash(el || null); return true; }
  if (p.kind === 'tower') { if (DQ.towerOpen && !DQ.towerOpen()) return false; close(false); DQ.go('tower'); return true; }
  return false; };
UI.DO.rmopen = () => { UI.rmOpen = !UI.rmOpen; if (UI.rmOpen) { UI.rmTown = here(); UI.rmSel = null; UI.rmBar = null; } place();
  if (UI.rmOpen) setTimeout(() => document.querySelector('#view .rm-drawer .rm-town.on')?.focus({ preventScroll: true }), 0); else document.querySelector('#view .rm-open')?.focus({ preventScroll: true }); };
UI.DO.rmclose = () => close();
UI.DO.rmtown = t => { if (!D.TOWN[t]) return; UI.rmTown = t; UI.rmSel = null; UI.rmBar = null; place(); document.querySelector(`#view .rm-drawer .rm-town[data-a="${t}"]`)?.focus({ preventScroll: true }); };
UI.DO.rmpick = key => { const p = parse(key); if (!p) return; UI.rmSel = key;
  if (p.town === here() && pickHere(p)) return;
  UI.rmBar = UI.rmBar && UI.rmBar.fight && p.town === here() ? UI.rmBar : { town: p.town, name: p.name, id: p.id }; place(); };
/* an explicit trip to the stop's town, then the pick there */
UI.DO.rmtravel = t => { if (!DQ.townUnlocked(t) || t === here()) return; const key = UI.rmSel; DQ.travel(t); UI.render(false); const p = parse(key); UI.rmBar = null;
  if (p && p.town === here()) pickHere(p); else { UI.rmTown = here(); place(); } };
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || !UI.rmOpen || document.querySelector('.modal')) return; e.stopPropagation(); close(); }, true);
addEventListener('resize', () => { if (UI.rmOpen) { const r = document.querySelector('#view .rm-drawer .rm-road'); drawPath(r); } });
/* after every redraw of the combat page (and the journal, which runs after combat_window's shape) */
setTimeout(() => { const r0 = UI.render; if (r0._rm) return; UI.render = (...a) => { const r = r0(...a); try { if (UI.view !== 'combat') { UI.rmOpen = false; } else place(); } catch (e) { console.error(e); } return r; }; UI.render._rm = true;
  const u0 = UI.updateEncounter; if (u0 && !u0._rm) { UI.updateEncounter = (...a) => { const r = u0(...a); try { if (UI.view === 'combat') place(); } catch (e) {} return r; }; UI.updateEncounter._rm = true; } }, 0);
DQ.on('act', () => { if (UI.view === 'combat') setTimeout(() => { try { place(); } catch (e) {} }, 0); });
})();
