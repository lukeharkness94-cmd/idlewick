/* Quest rewards, shown where you claimed them (Nov 2026): after Claim reward on the Quests page, the quest's own card
   turns into a short reveal. The giver thanks you, then each reward pops in one after another (skills, coins, items,
   anything learned) with its amount counting up. It stays in the quest window until you continue. Elapsed-time
   animation (no frame-locked steps); with reduced effects everything simply appears. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, S = () => DQ.S, { esc, fmt, ico } = DQ;
let reveal = null; UI.questRevealId = null;
/* a reward still to choose keeps its quest on the Current list until it is taken (js/quest_choices.js) */
const owed = id => !!(DQ.questPayPending && DQ.questPayPending(id));
const leaveList = (a, tab) => {
  const q = D.QM[a], row = document.querySelector('.qrow[data-a="' + a + '"]');
    if (row && UI.questGroups && !UI.questGroups[tab]?.(q)) { const head = row.previousElementSibling?.matches?.('.journal-section') && !row.nextElementSibling?.matches?.('.qrow') ? row.previousElementSibling : null; row.remove(); head?.remove(); }
    else if (row && owed(a)) { row.classList.add('ready'); const state = row.querySelector('.state'); if (state) { state.textContent = 'Choose'; state.className = 'state ready'; } }
    else if (row) { row.classList.remove('ready'); row.classList.add('done'); const state = row.querySelector('.state'); if (state) { state.textContent = '✓ Completed'; state.className = 'state done'; } }
    for (const sec of document.querySelectorAll('.qlist .journal-section')) { let n = 0; for (let e = sec.nextElementSibling; e && e.matches('.qrow'); e = e.nextElementSibling) n++; const small = sec.querySelector('small'); if (small) small.textContent = n; }
    if (UI.questGroups) for (const b of document.querySelectorAll('.journal-header .tab[data-a]')) { const g = UI.questGroups[b.dataset.a], c = b.querySelector('b'); if (g && c) c.textContent = D.QUESTS.filter(g).length; }
};
/* handed in from another page: the choice of reward is on the quest's own card */
const openOwed = id => { UI.questTab = 'current'; UI.tab.questSelected = id; if (UI.view === 'quests') UI.render(false); else DQ.go('quests'); };
const claim0 = UI.DO.qclaim;
UI.DO.qclaim = (a, choice) => {
  const q = D.QM[a], ready = q && DQ.questState(q) === 'ready';
  if (!ready || UI.view !== 'quests') { const out = claim0(a, choice); if (ready && owed(a)) openOwed(a); return out; }
  const card = document.querySelector('.qdetail > .quest'), rect = card && card.getBoundingClientRect(), tab = UI.questTab, selected = UI.tab.questSelected;
  const render = UI.render;
  // Claim updates state and HUD, but the surrounding quest list and selected card keep their identity.
  UI.render = () => { UI.renderHud(); UI.renderRail(); };
  try { claim0(a, choice); } finally { UI.render = render; UI.questTab = tab; UI.tab.questSelected = selected; }
  if (DQ.questState(q) === 'done') {
    // Quest/level events enqueue a redraw; this claim has already updated the surrounding UI in place.
    if (UI._rt) { clearTimeout(UI._rt); UI._rt = 0; }
    UI.questRevealId = a;
    reveal = { id: a, at: 0, sel: selected, tab, height: rect ? rect.height / (DQ.zoom || 1) : 0 };
    UI.pageNotice = null;
    if (card) { const t = document.createElement('template'); t.innerHTML = html(); const held = card.contains(document.activeElement), shown = t.content.firstElementChild; card.replaceWith(shown); if (held) { shown.tabIndex = -1; shown.focus({ preventScroll: true }); } /* a keyboard hand-in stays on the reward */ }
    else UI.render(false);
    /* the handed-in quest leaves the Current list now, and the tab counts follow (audit, 5 Dec 2026: Current kept
       counting it until the next full redraw) */
    leaveList(a, tab);
    UI.upd && UI.upd();
    if (UI.renderPageNotice) UI.renderPageNotice(); animate();
  }
};
UI.DO.qpay = (id, opt) => { if (!DQ.questPay || !DQ.questPay(id, opt)) return; UI.renderHud && UI.renderHud();
  const card = document.querySelector('.quest-reveal'); if (reveal && reveal.id === id && card) { const t = document.createElement('template'); t.innerHTML = html(); card.replaceWith(t.content.firstElementChild); leaveList(id, UI.questTab); animate(); } else UI.render && UI.render(false); };
UI.DO.qrevealdone = () => { reveal = null; UI.questRevealId = null; UI.render(false); };
const tiles = q => {
  const r = q.reward || {}, out = [];
  if(q.guild)out.push({cls:'guild',art:DQ.artImage('skill',q.guild,64),n:0,label:q.guildTier==='welcome'?'Guild membership seal':D.MASTERY_GUILDS[q.guild].title+', title and specialist seal',col:D.SK[q.guild].col});
  if (q.unlocks && D.SK[q.unlocks]) out.push({ cls: 'unlock', art: DQ.artImage ? DQ.artImage('skill', q.unlocks, 64) : ico(q.unlocks), n: 0, label: `Learned ${D.SK[q.unlocks].name}`, col: D.SK[q.unlocks].col });
  for (const [k, v] of Object.entries(r.xp || {})) if (D.SK[k]) out.push({ rw: 'xp:' + k, art: DQ.artImage ? DQ.artImage('skill', k, 64) : ico(k), n: v, unit: ' XP', label: D.SK[k].name, col: D.SK[k].col });
  if (r.coins) out.push({ rw: 'coins', art: `<span class="qr-coin">${ico('coin')}</span>`, n: r.coins, unit: '', label: 'coins', col: '#f3d58a' });
  for (const [k, v] of Object.entries(r.items || {})) if (D.ITEMS[k]) out.push({ rw: 'item:' + k, art: DQ.itemIco(D.ITEMS[k]), n: v, unit: '×', pre: true, label: D.ITEMS[k].name, col: D.ITEMS[k].col || '#c8b890' });
  for (const l of DQ.questLeaves(q)) out.push({ cls: 'leaves', art: l.art || l.ic, n: 0, label: l.name, col: '#c8b890' });
  return out;
};
const html = () => {
  const q = D.QM[reveal.id]; if (!q) return '';
  const list = tiles(q), calm = S().settings.reduceFx;
  /* a quest with a choice of two rewards (js/quest_choices.js): the two are offered here, and stay here until one is taken */
  const pend = DQ.questPayPending && DQ.questPayPending(q.id), ch = pend && DQ.questChoice(q);
  const offer = ch ? `<div class="qrv-choice"><span class="k">Choose your reward</span>${UI.pickConfirm({ key: 'qpay:' + q.id, act: 'qpay', a: q.id, confirm: 'Take', label: 'Choose your reward', cls: 'qrv-opts', opts: ch.map(c => ({ id: c.id, label: c.label, sub: DQ.rewardText({ xp: c.xp, coins: c.coins, items: c.items }).join(', ') })) })}</div>` : '';
  return `<section style="${reveal.height ? `height:${reveal.height}px;min-height:${reveal.height}px` : ''}" class="panel quest-reveal ${calm ? 'calm' : ''}" aria-live="polite"><div class="qrv-head">${DQ.folkPortrait ? DQ.folkPortrait(q.giver, 96, 'qrv-face') : ''}<div><span class="k">Quest complete</span><h2>${esc(q.name)}</h2><p class="qrv-thanks">${esc(DQ.questSaid?DQ.questSaid(q):`${q.giver}: “${q.thanks||'Thank you.'}”`)}</p></div></div>
    ${offer}<div class="qrv-tiles">${ch ? '' : list.map((t, i) => `<div class="qrv-tile ${t.cls || ''}" style="--c:${t.col};--i:${i}"${t.rw ? ` data-rw="${esc(t.rw)}"` : ''}><span class="qrv-art">${t.art}</span><b class="mono" ${t.n ? `data-count="${t.n}" data-unit="${esc(t.unit || '')}" data-pre="${t.pre ? 1 : ''}"` : ''}>${t.n ? (calm ? (t.pre ? fmt(t.n) + t.unit : fmt(t.n) + t.unit) : (t.pre ? '0' + t.unit : '0' + t.unit)) : '★'}</b><small>${esc(t.label)}</small></div>`).join('')}</div>
    ${ch ? '' : '<div class="quest-actions"><button class="btn primary" data-do="qrevealdone">Continue</button></div>'}</section>`;
};
/* amounts count up after each tile has popped in; driven by elapsed time */
const animate = () => {
  if (S().settings.reduceFx) return;
  /* the tiles' pop and stagger come from polish stage 3's table (js/travel_rules.js): each reward leaves as its tile pops */
  const RT = (DQ.TRAVEL && DQ.TRAVEL.T.reward) || { pop: .26, stagger: .16 };
  const start = performance.now(), STAGGER = RT.stagger * 1000, POP = RT.pop * 1000, COUNT = 700;
  const step = (dt, now) => { /* on the shared animation clock (util.js); returning false ends it */
    const els = document.querySelectorAll('.quest-reveal [data-count]'); if (!els.length || !reveal) return false;
    let busy = false;
    els.forEach(el => { const i = +el.closest('.qrv-tile').style.getPropertyValue('--i') || 0, t = (now - start - i * STAGGER - POP) / COUNT, k = Math.max(0, Math.min(1, t)), e = 1 - Math.pow(1 - k, 3), n = Math.round(+el.dataset.count * e), u = el.dataset.unit;
      el.textContent = el.dataset.pre ? fmt(n) + u : fmt(n) + u; if (k < 1) busy = true; });
    if (!busy) return false;
  };
  DQ.frame.add(step);
};
const view0 = UI.V.quests;
UI.V.quests = () => {
  /* a different quest or tab chosen since the reveal opened (by any route) ends it */
  if (reveal && reveal.sel !== undefined && (UI.tab.questSelected !== reveal.sel || UI.questTab !== reveal.tab)) { reveal = null; UI.questRevealId = null; }
  let h = view0();
  /* a finished quest whose reward is still to choose opens on the choice */
  if (!reveal && owed(UI.tab.questSelected)) { reveal = { id: UI.tab.questSelected, at: 0, height: 0 }; UI.questRevealId = reveal.id; }
  if (reveal) { reveal.sel = UI.tab.questSelected; reveal.tab = UI.questTab; }
  if (!reveal) return h;
  const box = html(), i = h.indexOf('<div class="qdetail">');
  if (i < 0) return h.replace('</section>', '</section>' + box);
  const j = i + '<div class="qdetail">'.length, end = h.lastIndexOf('</div></div>');
  return h.slice(0, j) + box + h.slice(end);
};
/* choosing another quest or leaving the page ends the reveal */
const sel0 = UI.DO.qselect; if (sel0) UI.DO.qselect = a => { reveal = null; UI.questRevealId = null; sel0(a); };
const go0 = DQ.go; DQ.go = (...a) => { if (a[0] !== 'quests') { reveal = null; UI.questRevealId = null; } return go0(...a); };
})();
