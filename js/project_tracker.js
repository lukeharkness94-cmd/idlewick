/* The project tracker (owner, 14 Dec 2026: the approved Project Tracker): one persistent strip under the top bar for
   the pinned restoration. It shows the project (its town above its name, a picker for the town's other projects), one
   button per cost in the project's own order (held or delivered / required with a bar, green once covered) and the
   way to the project (View project, Ready to deliver once everything is in hand, Restored when it is done). It reads
   S.pinnedProject and nothing else is saved; with nothing valid pinned it is hidden and takes no room. The counts are
   bindings, so they follow the pack, deliveries and loads without rebuilding a focused control. A material opens its
   source through the item navigation (Mining's Flint rock for flint ore), coins open the project: browsing never
   starts, stops, queues or spends anything. The old pinned-project chip in the page bar is replaced by this strip.
   Styled by css/project_tracker.css (html[data-project-tracker]). */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, fmt } = Q, A = Q.pixelArt;
const $ = s => document.querySelector(s);

/* ---------- Pictures: the game's own drawings, at their fine detail ---------- */
const iconUrl = id => (A && (A.iconUrlAt ? A.iconUrlAt(id, 2) : A.iconUrl && A.iconUrl(id))) || '';
const itemUrl = id => id === 'coins' ? iconUrl('coin') : (Q.itemFineUrl ? Q.itemFineUrl(id, 2) : (A && A.itemUrl ? A.itemUrl(id) : ''));
const pix = (url, px) => `<img alt="" class="rw-pix" style="width:${px}px;height:${px}px" src="${url}" draggable="false">`;

/* ---------- What the pinned project needs, read the game's way ---------- */
const pinned = () => { const id = S() && S().pinnedProject; return id && D.PROJECTS[id] ? id : null; };
const nameOf = item => item === 'coins' ? 'Coins' : (D.ITEMS[item] ? D.ITEMS[item].name : item);
/* covered = required − missing, where missing already counts deliveries, the pack and accepted substitutes */
Q.trackerNeed = (id, item) => {
  const p = D.PROJECTS[id], required = p.cost[item] || 0;
  if (S().projects[id]) return { required, covered: required, delivered: required, held: 0, met: true };
  const missing = Object.fromEntries(Q.projectShortfall(id))[item] ?? 0, left = Q.projectNeed(id)[item] ?? 0;
  const covered = Math.max(0, Math.min(required, required - missing)), delivered = Math.max(0, required - left);
  const held = item === 'coins' ? S().coins : Q.have(item);
  return { required, covered, delivered, held, met: covered >= required };
};
const needLabel = (item, n) => `${nameOf(item)} · ${fmt(n.delivered)} delivered · ${fmt(n.held)} held`;

/* ---------- The strip ---------- */
let pickerOpen = false, sig = '';
const pickerIds = id => {
  const here = Q.projectsForTown(S().town).map(([k]) => k);
  return here.includes(id) ? here : [id, ...here];
};
const pickerHtml = id => `<div class="rw-picker" role="menu" aria-label="Track a project">${pickerIds(id).map(k => { const on = k === id;
  return `<button type="button" role="menuitemradio" aria-checked="${on}" data-lw="pick:${k}" data-do="rwpick" data-a="${k}" class="rw-btn ${on ? 'rw-on' : ''}">${pix(iconUrl(on ? 'check' : 'house'), 25)}${esc(D.PROJECTS[k].name)}</button>`; }).join('')}</div>`;
const stripHtml = id => {
  const p = D.PROJECTS[id], done = !!S().projects[id];
  const title = `<div class="rw-projectselect"><button type="button" data-lw="choose" data-do="rwchoose" class="rw-btn rw-title" aria-haspopup="menu" aria-expanded="${pickerOpen}" aria-label="Tracked project: ${esc(p.name)}, ${esc(D.TOWN[p.town].name)}. Choose another">${pix(iconUrl('pin'), 30)}<span><small>${esc(D.TOWN[p.town].name)}</small><b>${esc(p.name)}</b></span><em aria-hidden="true">▾</em></button>${pickerOpen ? pickerHtml(id) : ''}</div>`;
  if (done) return title + `<strong class="rw-done">Restored</strong><button type="button" data-lw="project" data-do="rwproject" data-a="${id}" class="rw-btn rw-open ">View project</button>`;
  const needs = Object.keys(p.cost).map(item => { const coins = item === 'coins';
    /* the material is itself the way to its source (owner, 18 Dec 2026): hover names the source or what unlocks it */
    const reach = !coins && Q.sourceReach ? Q.sourceReach(item) : null;
    const line = coins ? 'Coins' : `${nameOf(item)}. ${reach && reach.ok ? reach.how + '. Click to go there.' : (reach ? reach.lock : 'No source you can reach yet') + '.'}`;
    const inner = `${pix(itemUrl(item), 35)}<span class="rw-stack"><span>${esc(nameOf(item))} <b></b></span><i><u></u></i></span>`;
    return coins || (reach && reach.ok)
      ? `<button type="button" class="rw-need rw-go" data-b="rwneed:${id}:${item}" data-lw="${coins ? 'project' : 'source:' + item}" data-do="${coins ? 'rwproject' : 'route'}" data-a="${coins ? id : item}" data-tip="text:${esc(line)}">${inner}</button>`
      : `<span class="rw-need" data-b="rwneed:${id}:${item}" data-tip="text:${esc(line)}">${inner}</span>`; }).join('');
  return title + needs + `<button type="button" data-lw="project" data-do="rwproject" data-a="${id}" data-b="rwopen:${id}" class="rw-btn rw-open ">View project ›</button>`;
};
UI.renderTracker = force => {
  const el = $('#rw-strip'); if (!el) return;
  const id = pinned();
  if (!id) { if (!el.hidden || el.innerHTML) { el.hidden = true; el.innerHTML = ''; } pickerOpen = false; sig = ''; return; }
  const next = [id, !!S().projects[id], S().town, pickerOpen].join('|');
  if (!force && next === sig) { UI.upd(); return; } /* same project, same state: the bindings refresh it in place */
  const had = el.contains(document.activeElement) && document.activeElement.dataset.lw;
  sig = next; el.innerHTML = stripHtml(id); el.hidden = false; UI.upd();
  if (had) { const back = el.querySelector(`[data-lw="${CSS.escape(had)}"]`); if (back) back.focus({ preventScroll: true }); }
};

/* ---------- Bindings: counts, bars and the action ---------- */
UI.B.rwneed = (el, id, item) => {
  if (!D.PROJECTS[id] || !(item in D.PROJECTS[id].cost)) return;
  const n = Q.trackerNeed(id, item), label = needLabel(item, n), count = `${fmt(n.covered)} / ${fmt(n.required)}`;
  const b = el.querySelector('.rw-stack b'), u = el.querySelector('.rw-stack u'), w = (n.required ? n.covered / n.required * 100 : 100) + '%';
  if (b && b.textContent !== count) b.textContent = count;
  if (u && u.style.width !== w) u.style.width = w;
  if (el.classList.contains('met') !== n.met) el.classList.toggle('met', n.met);
  const tipLine = (el.getAttribute('data-tip') || '').replace(/^text:/, ''), info = `${label} · ${count}${tipLine && tipLine !== 'Coins' ? ' · ' + tipLine : ''}`;
  if (el.getAttribute('aria-label') !== info) el.setAttribute('aria-label', info);
};
UI.B.rwopen = (el, id) => {
  if (!D.PROJECTS[id]) return;
  if (S().projects[id]) { UI.renderTracker(); return; } /* restored since: the shorter row */
  const ready = Q.projectReady(id), text = ready ? 'Ready to deliver ›' : 'View project ›';
  if (el.textContent !== text) el.textContent = text;
  if (el.classList.contains('green') !== ready) el.classList.toggle('green', ready);
};

/* ---------- Actions (the game's click wiring, data-do) ---------- */
const closePicker = focusTitle => { if (!pickerOpen) return; pickerOpen = false; UI.renderTracker(true);
  if (focusTitle) { const t = $('#rw-strip .rw-title'); if (t) t.focus({ preventScroll: true }); } };
UI.DO.rwchoose = () => {
  pickerOpen = !pickerOpen; UI.renderTracker(true);
  if (pickerOpen) { const on = $('#rw-strip .rw-picker .rw-on') || $('#rw-strip .rw-picker .rw-btn'); if (on) on.focus({ preventScroll: true }); }
  else { const t = $('#rw-strip .rw-title'); if (t) t.focus({ preventScroll: true }); }
};
UI.DO.rwpick = id => {
  if (!D.PROJECTS[id]) return;
  if (id !== S().pinnedProject) Q.pinProject(id); /* pinProject toggles: only called to change project */
  pickerOpen = false; UI.renderTracker(true); UI.renderPins && UI.renderPins();
  if (UI.view === 'projects' || UI.view === 'overview') UI.render(false); /* their pin buttons say which one is tracked */
  const t = $('#rw-strip .rw-title'); if (t) t.focus({ preventScroll: true });
};
/* the project's details; one in another town asks before travelling */
UI.DO.rwproject = id => {
  const p = D.PROJECTS[id]; if (!p) return; closePicker();
  if (p.town === S().town) return UI.DO.openproject(id);
  const town = D.TOWN[p.town].name;
  Q.modal({ title: p.name, body: `<p>${esc(p.name)} is in ${esc(town)}. You are in ${esc(D.TOWN[S().town].name)}.</p>`,
    actions: [{ label: `Travel to ${town}`, primary: true, fn: () => { Q.closeModal(); Q.travel(p.town); UI.tab.projectChoice = id; Q.go('projects'); } }, { label: 'Stay here' }] });
};
/* a material opens where it comes from: the first source route of the item navigation (a gathering spot, a recipe...) */
UI.DO.rwsource = item => {
  closePicker(); const routes = Q.itemNavigation ? Q.itemNavigation(item).get : [];
  if (routes.length) return UI.DO.itemnav(item, 'get:0');
  const id = pinned(); if (id) UI.DO.rwproject(id);
};

/* ---------- Keyboard and outside clicks for the picker ---------- */
document.addEventListener('keydown', e => {
  if (!pickerOpen) return; const menu = $('#rw-strip .rw-picker'); if (!menu) return;
  if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closePicker(true); return; }
  if (!menu.contains(document.activeElement)) return;
  const items = [...menu.querySelectorAll('.rw-btn')], i = items.indexOf(document.activeElement);
  const to = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : null;
  if (to == null) { if (e.key === 'Tab') closePicker(); return; }
  e.preventDefault(); items[(to + items.length) % items.length].focus({ preventScroll: true });
}, true);
document.addEventListener('pointerdown', e => { if (pickerOpen && !e.target.closest('#rw-strip .rw-projectselect')) closePicker(); }, true);

/* ---------- Where it is drawn ---------- */
/* the page bar no longer carries a project chip: the tracker is the one place for the pinned project */
UI.projectPinHtml = () => '';
const pins0 = UI.renderPins;
UI.renderPins = (...a) => { const r = pins0 ? pins0(...a) : undefined; UI.renderTracker(); return r; };
Q.on('projectpin', () => UI.renderTracker(true));
document.documentElement.setAttribute('data-project-tracker', '');
})();
