/* Activity lists, refined with the Project Tracker (owner, 14 Dec 2026). On every activity page with a list of choices:
   a search row above the cards (Search this list, an Unlocked switch and, where the list has tips, a tips button), and
   above the Uses list a progress card (the skill, its level, Perks, XP to the next level and the percentage). Filters
   are per page and live only in UI.tab; a search never matches a locked card's name (locked cards are ??? anyway); an
   empty result says so with a way to clear it. The filters hide cards in place, so typing never redraws the page or
   triggers a shortcut, and the page's own filters (Cooking's Ready to make, categories) keep working beside them.
   Styled by css/project_tracker.css. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { fmt, esc } = Q, A = Q.pixelArt;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const key = (k, page = UI.view) => `rw${k}:${page}`;
const query = () => (UI.tab[key('q')] || '').trim().toLowerCase();
const unlockedOnly = () => !!UI.tab[key('u')];
const tipsShown = () => S().settings.listTips !== false;
const tipUrl = () => (A && (A.iconUrlAt ? A.iconUrlAt('info', 2) : A.iconUrl('info'))) || '';

/* ---------- Search, Unlocked and tips ---------- */
const listOf = () => $('#view .lr-flow .activity-choices');
const tipsOf = list => $$(':scope > .depth.in-list', list);
/* the box names what it searches (desktop polish Pass 2, 18 Dec 2026: "Search fish", "Search ore"), short enough for a
   laptop's narrow column; recipe pages search recipes */
const NOUN = { fishing: 'fish', mining: 'ore', woodcutting: 'trees', thieving: 'targets', hunting: 'animals', exploration: 'surveys', sailing: 'voyages', athletics: 'courses', research: 'studies', beastmastery: 'beasts' };
const searchLabel = () => `Search ${NOUN[UI.view] || 'recipes'}`;
const searchHtml = list => `<div class="rw-search" role="search"><input type="search" placeholder="${searchLabel()}" style="--rw-min:${(searchLabel().length * 0.52 + 2.4).toFixed(1)}em" aria-label="${searchLabel()}" autocomplete="off" spellcheck="false" value="${esc(UI.tab[key('q')] || '')}"><span class="rw-acts"><button type="button" class="rw-btn rw-filter" data-do="rwunlocked" aria-pressed="${unlockedOnly()}">Unlocked</button>${tipsOf(list).length ? `<button type="button" class="rw-btn rw-tip" data-do="rwtips" aria-pressed="${tipsShown()}" aria-label="Tips" data-tip="text:${tipsShown() ? 'Hide tips' : 'Show tips'}"><img alt="" class="rw-pix" src="${tipUrl()}" style="width:23px;height:23px" draggable="false"></button>` : ''}</span></div>`;
const applyFilter = () => {
  const list = listOf(); if (!list) return; const grid = $('.illustrated-choices', list); if (!grid) return;
  const q = query(), unl = unlockedOnly(); let shown = 0;
  for (const card of $$(':scope > .illustrated-card', grid)) {
    const name = (($('b', card) || {}).textContent || '').toLowerCase();
    const hide = (unl && card.classList.contains('locked')) || (!!q && (card.classList.contains('locked') || !name.includes(q)));
    if (card.classList.contains('rw-hide') !== hide) card.classList.toggle('rw-hide', hide);
    if (!hide) shown++;
  }
  for (const more of $$(':scope > .locked-more', grid)) more.classList.toggle('rw-hide', unl || !!q);
  for (const t of tipsOf(list)) t.classList.toggle('rw-hide', !tipsShown());
  let empty = $(':scope > .rw-empty', grid);
  if (!shown && (q || unl)) { if (!empty) { empty = document.createElement('p'); empty.className = 'rw-empty'; grid.append(empty); }
    const text = `Nothing here matches${q ? ` “${esc(q)}”` : ''}.`; if (empty.dataset.t !== text) { empty.dataset.t = text; empty.innerHTML = `${text} <button type="button" class="rw-btn" data-do="rwclear">Clear filters</button>`; } }
  else if (empty) empty.remove();
};
const addSearch = () => {
  const list = listOf(); if (!list || $('.rw-search', list)) return applyFilter();
  const grid = $(':scope > .illustrated-choices', list); if (!grid) return;
  if (grid.classList.contains('ranch-list')) return; /* a beast's care is two to four cards: nothing to search (owner, 22 Dec 2026) */
  grid.insertAdjacentHTML('beforebegin', searchHtml(list)); applyFilter();
};
UI.DO.rwunlocked = (a, b, el) => { UI.tab[key('u')] = !unlockedOnly(); if (el) el.setAttribute('aria-pressed', String(unlockedOnly())); applyFilter(); };
UI.DO.rwtips = (a, b, el) => { S().settings.listTips = !tipsShown(); if (el) { el.setAttribute('aria-pressed', String(tipsShown())); el.dataset.tip = 'text:' + (tipsShown() ? 'Hide tips' : 'Show tips'); } applyFilter(); };
UI.DO.rwclear = () => { UI.tab[key('q')] = ''; UI.tab[key('u')] = false; const list = listOf(), input = list && $('.rw-search input', list), f = list && $('.rw-filter', list);
  if (input) input.value = ''; if (f) f.setAttribute('aria-pressed', 'false'); applyFilter(); if (input) input.focus({ preventScroll: true }); };
document.addEventListener('input', e => { if (!e.target.matches || !e.target.matches('.rw-search input')) return; UI.tab[key('q')] = e.target.value; applyFilter(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && e.target.matches && e.target.matches('.rw-search input') && e.target.value) { e.preventDefault(); e.stopPropagation(); UI.DO.rwclear(); } }, true);

/* ---------- The progress card above Uses ---------- */
const skillOfPage = () => { const hero = $('#view .skillhero[id$="-progress"]'); const sk = hero && hero.id.replace(/-progress$/, ''); return sk && D.SK[sk] ? sk : null; };
const progressHtml = sk => `<section class="rw-progress" aria-label="${esc(D.SK[sk].name)} progress"><div class="rw-skillname">${A && A.emblemUrl && A.emblemUrl(sk) ? `<img alt="" class="rw-pix" src="${A.emblemUrl(sk)}" style="width:40px;height:40px" draggable="false">` : Q.ico(sk)}<strong>${esc(D.SK[sk].name)} <b data-b="rwlv:${sk}"></b></strong><button type="button" class="rw-btn" data-do="perktrack" data-a="${sk}">Perks ›</button></div><div class="rw-track"><i data-b="xpbar:${sk}"></i></div><div class="rw-xptxt"><span data-b="rwxp:${sk}"></span><span data-b="rwpct:${sk}"></span></div><small class="rw-perkline" data-b="rwperk:${sk}"></small></section>`;
const addProgress = () => {
  const sk = skillOfPage(), under = $('#view .lr-flow .activity-stage > .activity-under'); if (!sk || !under) return;
  if (!$('.rw-progress', under)) under.insertAdjacentHTML('afterbegin', progressHtml(sk));
  for (const u of $$(':scope > .item-uses', under)) u.classList.add('rw-uses');
};
const maxed = sk => Q.lvl(sk) >= 99;
UI.B.rwlv = (e, sk) => { const t = 'Lv ' + Q.lvl(sk); if (e.textContent !== t) e.textContent = t; };
UI.B.rwxp = (e, sk) => { const l = Q.lvl(sk), t = maxed(sk) ? `Level ${l} · maxed` : `${fmt(D.XPF[l + 1] - S().xp[sk])} XP to level ${l + 1}`; if (e.textContent !== t) e.textContent = t; };
/* one running perk line (owner, 19 Dec 2026, polish sweep): small perks are not announced one by one; the skill says
   what they add up to now */
UI.perkLine = sk => { const fx = { ...(Q.skillPerkFx ? Q.skillPerkFx(sk) : {}) }, sp = Q.perkSpeed ? Q.perkSpeed(sk) : 0;
  if (sp) fx.speed = (fx.speed || 0) + sp; if (D.PERKS && D.GATHER_SKILLS && D.GATHER_SKILLS.includes(sk) && Q.lvl(sk) >= 99) { const c = D.PERKS.find(p => p.lvl === 99 && p.dbl); if (c) fx.dbl = (fx.dbl || 0) + c.dbl; }
  return Object.keys(fx).length && Q.perkText ? 'Perks so far: ' + Q.perkText(fx, sk) : ''; };
UI.B.rwperk = (e, sk) => { const t = UI.perkLine(sk); if (e.textContent !== t) { e.textContent = t; e.hidden = !t; } };
UI.B.rwpct = (e, sk) => { const t = maxed(sk) ? '100%' : Math.floor(Q.pctNext(sk)) + '%'; if (e.textContent !== t) e.textContent = t; };

/* ---------- After each draw ---------- */
const decorate = () => { try { addSearch(); addProgress(); } catch (err) { /* decoration never stops a page */ } };
const render0 = UI.render;
UI.render = function (...a) {
  const f = document.activeElement, keep = f && f.matches && f.matches('.rw-search input') ? { s: f.selectionStart, e: f.selectionEnd } : null;
  const r = render0.apply(this, a); decorate(); UI.upd();
  if (keep) { const i = $('#view .rw-search input'); if (i) { i.focus({ preventScroll: true }); try { i.setSelectionRange(keep.s, keep.e); } catch (err) { /* type=search keeps its caret */ } } }
  return r;
};

/* ---------- Catch details / Ore details (desktop polish Pass 2, owner poll 18 Dec 2026: "Odds and progress") ----------
   On Fishing and Mining the selected spot's repeat chance, its "Next · Lv" unlock and its field-guide progress sit
   behind one plainly named toggle; XP and time, the held count, method, bait and uses stay in view. A plain button
   (no <details>), open or shut kept in memory per kind; toggling changes no task, spends nothing and keeps focus. */
const MORE = { fish: 'Catch details', mine: 'Ore details' };
/* Processing's recipes fold the same lines behind Processing details (kind 'recipe' on the farm only) */
const moreKey = kind => kind === 'recipe' && UI.view === 'farming' ? 'process' : kind;
const MORE_NAME = { process: 'Processing details' };
UI.taskMoreOpen = kind => !!UI.tab['tdmore:' + moreKey(kind)];
UI.taskMore = kind => (MORE[kind] || MORE_NAME[moreKey(kind)]) ? `<button type="button" class="btn sm td-more" data-do="tdmore" data-a="${kind}" aria-expanded="${UI.taskMoreOpen(kind)}">${MORE[kind] || MORE_NAME[moreKey(kind)]}<span class="td-caret" aria-hidden="true">${UI.taskMoreOpen(kind) ? '▴' : '▾'}</span></button>` : '';
UI.DO.tdmore = (a, b, el) => { UI.tab['tdmore:' + moreKey(a)] = !UI.taskMoreOpen(a); const open = UI.taskMoreOpen(a);
  const box = el && el.closest('.activity-detail'); if (box) box.classList.toggle('td-open', open);
  if (el) { el.setAttribute('aria-expanded', String(open)); const c = el.querySelector('.td-caret'); if (c) c.textContent = open ? '▴' : '▾'; } };
/* Pass 2 (owner, 18 Dec 2026: "Verb + input"): on Cooking and Processing the button says what you work on (Dry pepper
   berries, Cook raw shrimp) and one line above it says what it turns into, and what comes next when the same list
   takes it further ("Dry pepper berries into peppercorns. Grind them next.") */
const lc = t => t ? t.charAt(0).toLowerCase() + t.slice(1) : t;
const mainIn = r => { const P = Q.WORK_PROGRESS; return (P && P.mainInput ? P.mainInput(r, D) : null) || Object.keys(r.in || {})[0] || null; };
UI.recipeAct = (sk, r) => { if (sk !== 'cooking' && sk !== 'farming' || !r || !r.in) return {};
  const v = sk === 'cooking' ? 'Cook' : r.verb, inId = mainIn(r); if (!v || !inId || !D.ITEMS[inId]) return {};
  const outs = Object.keys(r.out || {}).filter(id => D.ITEMS[id]).map(id => lc(D.ITEMS[id].name)), inName = lc(D.ITEMS[inId].name);
  const first = Object.keys(r.out || {})[0], next = first && (D.RLIST[sk] || []).find(x => x !== r && x.verb && mainIn(x) === first && Q.recipeDiscovered && Q.recipeDiscovered(x));
  const lead = `${v} ${inName}${outs.length ? ` into ${outs.join(' and ')}` : ''}.${next && sk === 'farming' ? ` ${next.verb} ${outs.length > 1 ? 'the ' + outs[0] : 'them'} next.` : ''}`;
  return { act: `${v} ${inName}`, lead }; };
const upd0 = UI.upd; UI.upd = (...a) => { const r = upd0(...a); if ($('#view .rw-search')) applyFilter(); return r; };
})();
