/* Idlewick: UI core. Navigation, HUD, binders, tooltips, portrait, overview, skill pages, combat. */
(() => {
const DQ = window.DQ, D = DQ.data, { $, $$, ico, fmt, fmtK, esc, clamp } = DQ;
const S = () => DQ.S;
const UI = DQ.ui = { view: 'overview', tab: {}, V: {}, after: {}, sel: null, resetArmed: false,
  /* safe defaults, replaced by the files that own them (tests/script-removal.cjs): shell.js draws the rail,
     player_feedback.js holds a change until the blow lands */
  renderRail: () => {}, afterImpact: fn => fn() };
const set = (e, v) => { v = String(v); if (e.textContent !== v) e.textContent = v; };
const itm = (id, n) => { const it = D.ITEMS[id]; return `<span class="itm ${it.rare ? 'rare' : ''}" style="--c:${it.col}" data-tip="item:${id}">${DQ.itemIco(it)}${n ? `<b class="mono">${fmtK(n)}</b>` : ''}</span>`; };
UI.itm = itm; UI.set = set;
/* Shared destination imagery: navigation uses icons, with words in accessible labels/tooltips. */
UI.activityIcon = page => {
 const sk=D.SK[page]||D.SKILLS.find(s=>s.page===page);
 const art=sk&&DQ.artImage?DQ.artImage('skill',sk.id,32,'',sk.name):ico(({combat:'attack',shop:'shop',map:'world',quests:'quest',overview:'home',character:'bag',skillsummary:'star',bestiary:'book',mastery:'trophy',projects:'town'})[page]||'arrow');
 return `<span class="route-art" aria-hidden="true">${art}</span>`;
};
UI.objectiveIcon = (q,o) => UI.activityIcon(o.guildPage||({carve:'carpentry',openingwork:'carpentry',sail:'sailing',train:'beastmastery',study:'research',brew:'brewery',guildfight:'combat',guildheal:'combat'})[o.ev]||DQ.objPage(q,o));
UI.money = amount => `<span class="money" data-coins="${Math.round(+amount || 0)}" role="img" aria-label="${fmt(amount)} coins"><span class="money-icon" aria-hidden="true">${ico('coin')}</span><span aria-hidden="true">${fmt(amount)}</span></span>`;
/* An empty page or list (27 Nov 2026, owner: polish): a small pixel picture drawn in code (js/pixel_feel.js), a dry
   one-liner in the game's voice and, when it helps, the plain line saying what fills it. Not clickable: no outline.
   size 'sm' uses the 2x picture where space is short; 'row' puts that picture beside the words in a tight panel. */
UI.emptyState = (pic, line, sub = '', size = '') => `<div class="empty-state ${size === 'sm' || size === 'row' ? size : ''}" style="grid-column:1/-1">${DQ.emptyArt ? DQ.emptyArt(pic, size ? 48 : 144) : ''}<span class="es-words"><span class="es-line">${line}</span>${sub ? `<small class="es-sub">${sub}</small>` : ''}</span></div>`;
/* Render existing choice definitions as visible buttons, never native dropdowns.
   The select is parsed in an inert template only; it never enters the page. */
/* Every button choice carries the same pixel icon the menus use, so options read at a glance. */
UI.choiceIcon = (kind, id, a, text) => {
  const t = String(text || '').toLowerCase();
  if (kind === 'eat-threshold') return 'heart';
  if (kind === 'combat-spell') { const el = D.SPELL_EL && D.DTYPES[D.SPELL_EL[id]]; return el ? el.ic : 'magic'; }
  if (kind === 'qrule') return /^time/.test(id) ? 'clock' : /^count/.test(id) ? 'check' : id === 'level' ? 'star' : 'arrow';
  if (kind === 'qpace') return { careful: 'defence', steady: 'clock', push: 'fire' }[id] || 'clock';
  if (kind === 'itemfilter') return { all: 'bag', armour: 'body', weapon: 'attack', jewel: 'ring', tool: 'mining', food: 'food', potion: 'bottle', resource: 'log', craft: 'crafting', gem: 'gem', farm: 'crop', other: 'bit' }[id];
  if (kind === 'settings-category') return /audio|sound/.test(t) ? 'sound' : /interface/.test(t) ? 'gear' : /gameplay/.test(t) ? 'attack' : /save/.test(t) ? 'save' : /shortcut/.test(t) ? 'info' : /art/.test(t) ? 'star' : /about/.test(t) ? 'candle' : 'gear';
  if (kind === 'travel-town') return 'town';
  if (kind === 'town-project') return 'home';
  if (kind === 'house-room' || kind === 'house-furniture') return 'home';
  if (kind === 'worker-choice' || kind === 'hire-choice') return 'users';
  if (D.SK[id]) return id;
  return '';
};
UI.choiceButtons = html => {
  const template = document.createElement('template'); template.innerHTML = html;
  const source = template.content.querySelector('select');
  const kind = source.dataset.in;
  const labels = { page: 'Pages', 'eat-threshold': 'Eat below', 'combat-spell': 'Combat spell', qrule: 'Stop rule', qpace: 'Pace', itemfilter: 'Item category' };
  const label = source.getAttribute('aria-label') || labels[kind] || DQ.cap(kind.replace(/-/g, ' '));
  const attrs = [...source.attributes].filter(a => a.name.startsWith('data-')).map(a => `${a.name}="${esc(a.value)}"`).join(' ');
  return `<span class="choice-buttons" role="group" aria-label="${esc(label)}" ${source.id ? `id="${esc(source.id)}"` : ''}>${[...source.options].map(option => {
    const id = option.value, item = D.ITEMS[id];
    const art = item ? DQ.itemIco(item) : kind === 'pet-choice' ? DQ.artImage('creature', id, 40, '', '') : (n => n ? ico(n) : '')(UI.choiceIcon(kind, id, source.dataset.a, option.textContent));
    return `<button type="button" class="choice-button ${option.selected ? 'on' : ''}" data-do="choose" ${attrs} data-b="${esc(id)}" value="${esc(id)}" aria-pressed="${option.selected}" ${source.disabled || option.disabled ? 'disabled' : ''}>${art}<span>${esc(option.textContent)}</span></button>`;
  }).join('')}</span>`;
};
UI.statNames = { atk: 'Accuracy', str: 'Attack', def: 'Defence', rng: 'Ranged', rngStr: 'Arrow power', mag: 'Spell power' }; /* the names gear uses everywhere (AGENTS: Accuracy and Power) */
UI.statLine = b => Object.entries(b || {}).filter(([, v]) => v).map(([k, v]) => `${UI.statNames[k] || k} ${v}`).join(', ');
UI.rewards = r => [...Object.entries(r.xp || {}).map(([k, v]) => `<span class="rw" style="--c:${D.SK[k].col}">${ico(k)}${fmt(v)} ${esc(D.SK[k].name)} XP</span>`), r.coins ? `<span class="rw" style="--c:#f3d58a">${ico('coin')}${fmt(r.coins)} coins</span>` : '', ...Object.entries(r.items || {}).map(([k, v]) => `<span class="rw" style="--c:${D.ITEMS[k].col}">${ico(D.ITEMS[k].ic)}${v > 1 ? v + '× ' : ''}${D.ITEMS[k].name}</span>`)].join('');
UI.townOf = id => D.TOWN[id];

/* ---------- Live binders ---------- */
const B = UI.B = {
  lvl: (e, a) => set(e, DQ.lvl(a)),
  toNext: (e, a) => set(e, DQ.lvl(a) >= 99 ? 'Maxed' : `${fmt(D.XPF[DQ.lvl(a) + 1] - S().xp[a])} XP to ${DQ.lvl(a) + 1}`),
  xpbar: (e, a) => { const w = DQ.pctNext(a).toFixed(1) + '%'; if (e.style.width !== w) e.style.width = w; },
  xpline: (e, a) => set(e, `${fmt(S().xp[a])} XP`),
  bonus: (e, a) => { const c = ['melee', 'attack', 'strength', 'defence', 'hitpoints', 'ranged', 'magic'].includes(a) ? DQ.combatCatchUp() : 0; const ep = DQ.earlyPace ? DQ.earlyPace(a) : 1, bon = Math.round((DQ.xpBonusBase(a) / ep - 1) * 100); set(e, `${bon > 0 ? `XP bonus +${bon}%` : 'Normal XP'}${ep < 1 ? `, early levels ${Math.round(ep * 100)}% pace` : ''}${c > 0 ? `, catch-up +${Math.round(c * 100)}%` : ''}`); },
  coins: e => set(e, DQ.formatCoins(S().coins)),
  combat: e => set(e, DQ.combatLvl()),
  attacklvl: e => set(e, DQ.attackLvl()),
  attackbar: e => { const w = DQ.attackPct().toFixed(1) + '%'; if (e.style.width !== w) e.style.width = w; },
  combatbar: e => { const w = DQ.combatProgress().pct.toFixed(1) + '%'; if (e.style.width !== w) e.style.width = w; },
  combatnext: e => { const c = DQ.combatProgress(); set(e, c.best ? `${Math.floor(c.pct)}% to ${c.next}` : 'Max'); },
  combatroute: e => { const c = DQ.combatProgress(); set(e, c.route ? `${fmt(c.route.xp)} more ${D.SK[c.route.skill].name} XP reaches combat ${c.next}${c.best && c.best.skill !== c.route.skill ? ` (or ${fmt(c.best.xp)} ${D.SK[c.best.skill].name})` : ''}` : 'Combat level maxed'); },
  combatboost: e => { const b = DQ.combatCatchUp(); set(e, b > 0 ? `Catch-up: +${Math.round(b * 100)}% combat XP while you trail your Hero level` : ''); e.hidden = !(b > 0); },
  adv: e => set(e, DQ.advLvl()),
  totlvl: e => set(e, DQ.totalLvl()),
  advbar: e => { const w = DQ.advProgress().pct.toFixed(1) + '%'; if (e.style.width !== w) e.style.width = w; },
  advline: e => { const p = DQ.advProgress(); set(e, p.need > 0 ? `${Math.floor(p.pct)}%` : 'Max'); const h = e.closest('.h-name'); if (h) h.dataset.tip = p.need > 0 ? `text:Hero level ${DQ.advLvl()}: ${fmt(p.need)} XP to level ${DQ.advLvl() + 1}` : 'text:Hero level maxed'; },
  hptxt: e => set(e, `${Math.ceil(S().hp)} / ${DQ.maxHp()}`),
  hpbar: e => { const p = clamp(S().hp / DQ.maxHp() * 100, 0, 100); e.style.width = p + '%'; const h = e.closest('.hp'); if (h) h.classList.toggle('low', p < 30); },
  count: (e, a) => set(e, fmtK(DQ.have(a))),
  ing: (e, a, b) => { const n = DQ.have(a); set(e, `${fmtK(n)}/${b}`); e.classList.toggle('bad', n < +b); },
  fhp: e => { if (DQ.fight) e.style.width = clamp(DQ.fight.hp / D.MON[DQ.fight.id].hp * 100, 0, 100) + '%'; },
  fhptxt: e => { if (DQ.fight) set(e, `${Math.ceil(Math.max(0, DQ.fight.hp))} / ${D.MON[DQ.fight.id].hp}`); },
  qbar: (e, a, b) => { const q = D.QM[a], st = S().q[a]; e.style.width = clamp(DQ.objProg(q, st, +b) / q.obj[b].n * 100, 0, 100) + '%'; },
  qtxt: (e, a, b) => { const q = D.QM[a], st = S().q[a]; set(e, `${fmt(DQ.objProg(q, st, +b))} / ${fmt(q.obj[b].n)}`); },
  ammo: e => { const a = S().ammo; set(e, a.id ? `${fmtK(a.n)} ${D.ITEMS[a.id].name.toLowerCase()} (+${fmtK(DQ.have(a.id))} spare)` : 'None equipped'); },
  runes: e => set(e, fmtK(DQ.have('rune'))),
  packn: e => set(e, `${DQ.packSlots()} / ${DQ.packMax()}`),
  town: e => set(e, D.TOWN[S().town].name),
  playtime: e => set(e, DQ.fmtTime(S().playtime)),
};
DQ.actPage = () => { const a = DQ.act; if (!a) return null; if (DQ.KIND_EXT && DQ.KIND_EXT[a.kind]) return DQ.KIND_EXT[a.kind].pageFor?.(a.id) || DQ.KIND_EXT[a.kind].page; if (a.kind === 'fight') return 'combat'; if (a.kind === 'alch') return 'magic'; if (a.kind === 'recipe') return D.SK[D.RECIPES[a.id].skill].page; return { fish: 'fishing', wood: 'woodcutting', mine: 'mining', thieve: 'thieving' }[a.kind]; };
UI.upd = () => { $$('[data-b]').forEach(e => { const [k, a, b] = e.dataset.b.split(':'); if (B[k]) B[k](e, a, b); }); };
let progEls = [];
UI.collectProg = () => { progEls = $$('[data-prog]'); for (const el of progEls) if (!el.dataset.ring) { el.style.width='100%'; el.style.transformOrigin='left'; el.style.transform=`scaleX(${progOf(el.dataset.prog)})`; } };
/* while a fight is still tracking its foe, the bar shows how far the tracking has got, never an attack (owner, 26 Nov) */
const progOf = key => { const a = DQ.act; if (!a) return 0; if (key !== '@' && key !== a.kind + ':' + a.id) return 0; const f = clamp((Date.now() - a.t0) / a.dur, 0, 1);
  const tr = a.kind === 'fight' && DQ.fight && DQ.fight.tracking > 0 && DQ.trackRounds ? DQ.trackRounds() : 0;
  if (tr) return clamp((tr - DQ.fight.tracking + f) / tr, 0, 1);
  /* beat work fills a step at each strike, full on the one that knocks the piece off (owner, 6 Dec 2026: "filling 1/3
     2/3 3/3 full until one whole piece is stricken off"); the rest before a new tree or rock leaves it empty */
  const st = a.kind !== 'fight' && DQ.strikesDone ? DQ.strikesDone(a) : null; if (st) return st.k / st.n;
  return a.kind === 'fight' || !DQ.workFrac ? f : DQ.workFrac(a); };
UI.frame = () => {
  /* a bar that fills by strikes is notched into one segment a strike */
  const st = DQ.act && DQ.act.kind !== 'fight' && DQ.strikesDone ? DQ.strikesDone(DQ.act) : null, sn = st && st.n > 1 ? String(st.n) : '';
  for (const e of progEls) { const p = progOf(e.dataset.prog); if (e.dataset.ring) e.style.strokeDashoffset = 289 * (1 - p); else { e.style.transform = `scaleX(${p})`;
    const t = e.parentElement, want = p > 0 || (DQ.act && (e.dataset.prog === '@' || e.dataset.prog === DQ.act.kind + ':' + DQ.act.id)) ? sn : '';
    if (t && (t.dataset.steps || '') !== want) { if (want) { t.dataset.steps = want; t.style.setProperty('--prog-n', want); } else { delete t.dataset.steps; t.style.removeProperty('--prog-n'); } } } }
}; /* runs on the shared clock (DQ.frame, util.js) from UI.init */

/* ---------- Portrait ---------- */
UI.portrait = (px = 48, cls = '') => {
  const L = S().look, eq = S().equip, I = D.ITEMS;
  const body = eq.body ? I[eq.body].col : L.tunic, helm = eq.head ? I[eq.head].col : null;
  return `<svg class="portrait ${cls}" viewBox="0 0 100 100" width="${px}" height="${px}" aria-hidden="true"><defs><radialGradient id="pbg" cx="50%" cy="30%" r="80%"><stop offset="0" stop-color="#2c4350"/><stop offset="1" stop-color="#111a1f"/></radialGradient><clipPath id="pclip"><circle cx="50" cy="50" r="47"/></clipPath></defs>
  <circle cx="50" cy="50" r="48" fill="url(#pbg)"/><g clip-path="url(#pclip)">
  <path d="M10 100c2-22 17-32 40-32s38 10 40 32z" fill="${body}"/><path d="M38 68c4 6 20 6 24 0l-2 8c-6 4-14 4-20 0z" fill="#00000030"/>
  ${eq.body ? `<path d="M10 100c2-22 17-32 40-32s38 10 40 32" fill="none" stroke="#ffffff55" stroke-width="2"/><path d="M50 70v30" stroke="#00000030" stroke-width="2"/>` : ''}
  <rect x="42" y="56" width="16" height="16" rx="6" fill="${L.skin}"/><path d="M42 62h16v4c-4 3-12 3-16 0z" fill="#00000022"/>
  <ellipse cx="50" cy="41" rx="17" ry="20" fill="${L.skin}"/>
  ${helm ? `<path d="M31 42c-1-18 7-27 19-27s20 9 19 27l-4 1c-2-5-4-9-15-9s-13 4-15 9z" fill="${helm}" stroke="#00000055" stroke-width="1.2"/><rect x="48" y="30" width="4" height="14" fill="${helm}" stroke="#00000044"/>`
    : `<path d="M32 40c-1-15 7-24 18-24s19 9 18 24c-4-7-10-10-18-10s-14 3-18 10z" fill="${L.hair}"/>`}
  <circle cx="43" cy="43" r="1.9" fill="#2a2018"/><circle cx="57" cy="43" r="1.9" fill="#2a2018"/><path d="M45 52q5 3 10 0" stroke="#00000055" stroke-width="1.6" fill="none" stroke-linecap="round"/></g>
  <circle cx="50" cy="50" r="47.5" fill="none" stroke="#d8a64a" stroke-width="2.2"/></svg>`;
};

/* ---------- Town art ---------- */
const SCENES = {
  willowbrook: ['#6fa8c8', '#cfe6c0', `<circle cx="320" cy="34" r="16" fill="#fff3b0"/><path d="M0 100q70-34 150-8t170-6 120 8v50H0z" fill="#5f9a4a"/><path d="M0 116q90-26 190-4t250 0v40H0z" fill="#4a8438"/><g fill="#d9c9a0"><rect x="60" y="92" width="34" height="22"/><rect x="130" y="98" width="28" height="18"/></g><g fill="#a5523a"><path d="M54 92l23-18 23 18z"/><path d="M126 98l18-14 18 14z"/></g><circle cx="300" cy="86" r="22" fill="#3f7a35"/><circle cx="324" cy="92" r="17" fill="#4a8a3c"/><rect x="306" y="96" width="6" height="26" fill="#5a3f28"/>`],
  saltmere: ['#8cc4dc', '#e8f1f5', `<circle cx="70" cy="36" r="14" fill="#fff6d8"/><rect y="96" width="440" height="60" fill="#3d8aa8"/><path d="M0 108q20-6 40 0t40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0 40 0" fill="none" stroke="#a9dcec" stroke-width="2"/><rect x="250" y="40" width="18" height="60" fill="#e8e0d0"/><path d="M246 40h26l-13-14z" fill="#b04a3a"/><rect x="110" y="90" width="150" height="8" fill="#6a4a30"/><path d="M180 86l22-34v34z" fill="#f4efe2"/><path d="M178 90h46l-6 8h-34z" fill="#7a4a30"/><g fill="#5a4630"><rect x="300" y="82" width="40" height="22"/></g><path d="M294 82l26-18 26 18z" fill="#8a3f30"/>`],
  ironpeak: ['#7d8fa6', '#dfe6ee', `<path d="M0 130l70-80 50 50 60-70 70 90 70-60 60 70v30H0z" fill="#59677a"/><path d="M70 50l-14 18 14-6 10 8zM180 30l-16 22 16-8 12 10z" fill="#f2f6fa"/><path d="M0 142l90-30 80 14 100-16 170 20v26H0z" fill="#3c4756"/><rect x="250" y="96" width="46" height="34" fill="#2a323d"/><rect x="266" y="108" width="14" height="22" fill="#ff9a3a"/><circle cx="273" cy="104" r="26" fill="#ff9a3a" opacity=".18"/>`],
  gloomfen: ['#2b2547', '#6b5a8f', `<circle cx="340" cy="38" r="15" fill="#d9d2f0" opacity=".85"/><rect y="104" width="440" height="50" fill="#1d1a33"/><path d="M0 112q40-8 80 0t80 0 80 0 80 0 80 0 40 0" fill="none" stroke="#4a4478" stroke-width="2"/><g stroke="#0e0c1c" stroke-width="5" stroke-linecap="round" fill="none"><path d="M60 110V60M60 80l-14-14M60 70l12-10"/><path d="M180 112V70M180 88l-12-12M180 78l10-9"/><path d="M290 110V54M290 76l-14-14M290 64l14-10"/></g><g fill="#c8ff8a"><circle cx="120" cy="96" r="3"/><circle cx="230" cy="88" r="3"/><circle cx="350" cy="98" r="3"/></g><g fill="#c8ff8a" opacity=".18"><circle cx="120" cy="96" r="14"/><circle cx="230" cy="88" r="14"/><circle cx="350" cy="98" r="14"/></g>`],
  emberfall: ['#4a1f1a', '#e8703a', `<path d="M60 150L170 56l20 8 14-14 120 100z" fill="#2a1512"/><path d="M170 56l20 8 14-14-10 14-14 6z" fill="#ff7a2a"/><path d="M178 60q10 30-4 60M196 64q2 30 10 56" stroke="#ff6a2a" stroke-width="3" fill="none"/><circle cx="190" cy="44" r="24" fill="#ff7a2a" opacity=".25"/><g fill="#1c0e0c"><rect x="290" y="92" width="14" height="50"/><rect x="310" y="82" width="16" height="60"/><rect x="332" y="96" width="14" height="46"/><path d="M290 92l7-12 7 12zM310 82l8-14 8 14zM332 96l7-12 7 12z"/></g><path d="M0 138h440v20H0z" fill="#1c0e0c"/><g fill="#ffb066"><circle cx="40" cy="30" r="1.6"/><circle cx="120" cy="20" r="1.4"/><circle cx="260" cy="26" r="1.6"/><circle cx="400" cy="40" r="1.4"/></g>`],
};
SCENES.mossbarrow = ['#9cc8d8', '#f0e4c0', `<path d="M0 104q90-24 190-8t250-4v58H0z" fill="#8aa84a"/><g fill="#d9b860"><path d="M40 112q16-26 32 0z"/><path d="M80 116q14-22 28 0z"/></g><rect x="200" y="78" width="70" height="40" fill="#b8503a"/><path d="M194 80l41-28 41 28z" fill="#7a3a2a"/><rect x="228" y="94" width="16" height="24" fill="#4a2a1a"/><g stroke="#8a6a3a" stroke-width="3"><path d="M290 120h140M300 110v14M330 110v14M360 110v14M390 110v14M420 110v14"/></g><circle cx="70" cy="34" r="14" fill="#fff3c0"/>`];
SCENES.skyreach = ['#7ab8e8', '#e8f4ff', `<g fill="#ffffff" opacity=".85"><ellipse cx="80" cy="120" rx="90" ry="18"/><ellipse cx="330" cy="130" rx="120" ry="20"/></g><path d="M150 110l40-70 40 70z" fill="#8a9aa8"/><path d="M280 96l30-50 30 50z" fill="#9aa8b8"/><rect x="176" y="62" width="28" height="30" fill="#e8dcc8"/><path d="M170 64l20-16 20 16z" fill="#c8503a"/><path d="M210 80q35 -12 85 0" stroke="#6a4a30" stroke-width="2" fill="none"/><circle cx="380" cy="30" r="12" fill="#fff8d0"/>`];
SCENES.hollow = ['#2a1a4a', '#8a5ad8', `<circle cx="80" cy="40" r="16" fill="#e8d8ff" opacity=".8"/><rect y="112" width="440" height="40" fill="#1a1030"/><g fill="#120a24"><rect x="170" y="54" width="100" height="62"/><path d="M164 56l20-24 20 24zM214 56l6-30 6 30zM236 56l20-24 20 24z"/></g><path d="M200 46l8-10 8 10 8-10 8 10v8h-32z" fill="#b08aff"/><g fill="#b08aff" opacity=".5"><circle cx="120" cy="100" r="2"/><circle cx="330" cy="90" r="2"/><circle cx="380" cy="104" r="2"/></g>`];
UI.scene = (id, cls = '') => { const [a, b, body] = SCENES[id]; return `<svg class="scene ${cls}" viewBox="0 0 440 150" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="sk-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="440" height="150" fill="url(#sk-${id})"/>${body}</svg>`; };

/* ---------- Tooltips ---------- */
/* what kind of thing an item is, in the tooltip's second line beside its rarity (writing pass, 13 Dec 2026: every item
   says what it is; raw meat is not "Raw fish") */
DQ.itemKind = id => { const it = D.ITEMS[id]; if (!it) return '';
  if (it.type === 'gear') return it.slot ? ({ head: 'Head armour', body: 'Body armour', legs: 'Leg armour' }[it.slot] || DQ.cap(it.slot)) + (it.style ? ', ' + DQ.cap(it.style) : '') : 'Gear';
  if (it.type === 'curio') return Object.values(D.DEPTH_RARE || {}).some(r => r.legend && r.item === id) ? 'Legend' : 'Curio';
  if (it.type === 'raw') return (D.NODES.fish || []).some(n => n.item === id) ? 'Raw fish' : 'Raw meat';
  if (it.captureTool && !(D.FIELD_TRAPS || []).some(t => t.id === id)) return 'Capture tool';
  if (it.type === 'craft') { const field = (D.FIELD_TRAPS || []).some(t => t.id === id);
    return field ? (it.captureTool ? 'Trap' : 'Field trap') : it.lure ? 'Hunting lure' : it.bait ? 'Capture bait' : (D.FISH_BAITS || []).includes(id) ? 'Fishing bait' : id === 'fish_pot' ? 'Fishing gear' : 'Material'; }
  return { ammo: 'Ammunition', food: 'Food', tool: 'Tool', resource: 'Material', gem: 'Gem', junk: 'Junk', supply: 'Supply', drop: 'Drop', seed: 'Seed', crop: 'Crop', produce: 'Farm produce', container: 'Container', boat: 'Ship', potion: 'Boost', relic: 'Keepsake' }[it.type] || ''; };
/* what a shop pays, in words: one coin, nothing, or a keepsake that is not for sale */
DQ.worthText = id => { const it = D.ITEMS[id]; if (!it) return '';
  if (DQ.sellable && !DQ.sellable(id)) return 'Can’t be sold';
  return it.val > 0 ? `Worth ${fmt(it.val)} coin${it.val === 1 ? '' : 's'}` : 'Worth nothing to a shop'; };
const reqLine = it => Object.entries(it.req || {}).map(([sk, l]) => { const ok = DQ.skillUnlocked(sk) && DQ.lvl(sk) >= l; return `<div class="${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✗'} ${D.SK[sk].name} ${l}</div>`; }).join('');
DQ.tips.item = id => {
  const it = D.ITEMS[id]; if (!it) return '';
  const kind = DQ.itemKind(id);
  const bonus = UI.statLine(it.b);
  let extra = '';
  if (it.heal) extra += `<div class="ok">+${it.heal} HP</div>`;
  if(it.type==='tool'&&!it.toolSkill&&it.sub)extra+=`<div>${esc(it.sub)}</div>`;
  if (it.type === 'tool' && it.toolSkill) extra += `<div>${Math.round(D.TOOL_SPEED[it.tier] * 100)}% faster ${D.SK[it.toolSkill].name.toLowerCase()}</div>`;
  if(it.type==='tool'&&it.purpose)extra+=`<div>${esc(it.purpose)}</div>`;
  /* a weapon's handle and finish, then its enchantment, each on a line under the name */
  const made = [DQ.buildLine(id), DQ.enchLine(id)].filter(Boolean).map(t => `<div class="tip-made">${esc(t)}</div>`).join('');
  const own = DQ.have(id);
  return `<b style="color:${it.col}">${esc(it.name)}${it.rare ? ' ★' : ''}</b><em>${DQ.itemRarityName ? `<span class="tip-rar" data-rar="${DQ.itemRarity(id)}">${esc(DQ.itemRarityName(id))}</span>${kind ? ' ' : ''}` : ''}${DQ.itemRarityName && kind ? kind[0].toLowerCase() + kind.slice(1) : kind}</em>${made}${bonus ? `<div class="stat-l">${bonus}</div>` : ''}${extra}${reqLine(it)}<div class="dim">${DQ.worthText(id)}${own ? `. You have ${fmt(own)}` : ''}</div>`;
};
DQ.tips.skill = sk => {
  const s = D.SK[sk], l = DQ.lvl(sk); if (!DQ.skillUnlocked(sk)) return `<b>${s.name}</b><div class="bad">${DQ.unlockHow(sk)} to learn ${s.name}.</div>${s.quest ? `<div class="dim">${D.QM[s.quest].giver}, ${D.TOWN[D.QM[s.quest].town].name}</div>` : ''}`;
  const perks = D.GATHER_SKILLS.includes(sk) ? D.PERKS.map(p => `<div class="${l >= p.lvl ? 'ok' : 'dim'}">${l >= p.lvl ? '✓' : '○'} ${p.lvl}: ${p.name} (${p.speed ? Math.round(p.speed * 100) + '% faster' : Math.round(p.dbl * 100) + '% chance of a double'})</div>`).join('') : '';
  return `<b style="color:${s.col}">${s.name} ${l}</b><div>${fmt(S().xp[sk])} XP, +${Math.round((DQ.xpBonusBase(sk) - 1) * 100)}% XP bonus${['melee', 'attack', 'strength', 'defence', 'hitpoints', 'ranged', 'magic'].includes(sk) && DQ.combatCatchUp() > 0 ? `, catch-up +${Math.round(DQ.combatCatchUp() * 100)}%` : ''}</div>${perks}`;
};

/* ---------- Page chrome ---------- */
UI.skillHero = (sk, extra = '') => {
  const s = D.SK[sk], l = DQ.lvl(sk), perks = D.GATHER_SKILLS.includes(sk) ? `<div class="perks"><span class="k">Perks</span>${D.PERKS.map(p => `<span class="perk ${l >= p.lvl ? 'on' : ''}" data-tipcard="perk:${sk}:${p.lvl}" data-tip="text:${p.name} at ${s.name} ${p.lvl}: ${p.speed ? Math.round(p.speed * 100) + '% faster' : Math.round(p.dbl * 100) + '% chance of a double'}">${p.lvl}</span>`).join('')}</div>` : '';
  return `<section class="panel skillhero fancy" style="--c:${s.col}"><div class="big">${ico(sk)}</div><div class="sh-main"><h2>${s.name}</h2><p>${s.blurb}</p><span class="bar"><i data-b="xpbar:${sk}"></i></span><div class="sh-line mono"><span data-b="xpline:${sk}"></span><span data-b="toNext:${sk}"></span></div>${perks}</div>
    <div class="sh-side"><div class="lv mono" data-b="lvl:${sk}"></div><span class="chipx" data-tip="skill:${sk}"><span data-b="bonus:${sk}"></span></span></div>${extra}</section>`;
};
UI.toolLine = sk => {
  const k = DQ.toolKey(sk); if (!k) return '';
  const t = DQ.toolTier(sk), nx = D.ITEMS[`tool_${k}_${D.TOOL_ORDER.find(n=>n>t)}`] || null, spd = Math.round((1 - DQ.speedMult(sk)) * 100);
  return `<div class="toolline"><span>${ico(D.TOOLS.find(x => x[0] === k)[2])} <b>${t ? D.ITEMS[`tool_${k}_${t}`].name : D.TOOL_TIERS[0] + ' ' + D.TOOLS.find(x => x[0] === k)[3].toLowerCase()}</b>, ${spd}% faster</span>${nx ? `<button class="btn sm" data-do="go" data-a="shop">Next: ${nx.name} (${fmt(nx.buy)})</button>` : '<span class="dim">Best tool owned</span>'}</div>`;
};
UI.lockedPage = sk => {
  const s = D.SK[sk], need = s.unlock, cur = DQ.advLvl();
  if(s.actionReq){
    /* every requirement with live progress and a direct route; quests that hand over a required item are named too */
    const items=DQ.actionProgress(sk).map(r=>r.item||(r.stat.startsWith('tool:')?`tool_${DQ.toolKey(r.skill||r.stat.split(':')[1])}_${D.TOOL_ORDER[0]}`:null /* the first tier (copper), the one Brannoc hands over (owner, 29 Nov 2026: no way to find the copper pickaxe) */)).filter(Boolean);
    const qs=D.QUESTS.filter(q=>!q.secret&&q.reward&&q.reward.items&&items.some(i=>q.reward.items[i])&&DQ.questState(q)!=='done');
    return `<section class="panel locked-page" style="--c:${s.col}">${DQ.artImage('skill',sk,64,'',s.name)}<h2>${s.name} is not learned yet</h2><p>${esc(s.blurb)}</p><h3>What you need</h3><div class="unlock-steps">${UI.unlockSteps?UI.unlockSteps(sk):esc(DQ.unlockHow(sk))}</div>${qs.length?`<p class="sm">Also from a quest: ${qs.map(q=>`<button class="linkish" data-do="openquest" data-a="${q.id}">${esc(q.name)}</button> (${esc(q.giver)}, ${esc(D.TOWN[q.town].name)})`).join(', ')}.</p>`:''}<p class="hint">“Kept” items stay with you; “used” items are spent once.</p></section>`;}

  if (s.quest) {
    const q = D.QM[s.quest], st = DQ.questState(q), blk = DQ.questBlockers(q), t = D.TOWN[q.town];
    const btn = st === 'new' ? `<button class="btn primary" data-do="qstart" data-a="${q.id}">${DQ.acceptLabel(q.id)}</button>` : st === 'ready' ? `<button class="btn primary" data-do="qclaim" data-a="${q.id}">Claim reward</button>` : `<button class="btn" data-do="openquest" data-a="${q.id}">Open in quest log</button>`;
    return `<section class="panel locked-page fancy" style="--c:${s.col}"><div class="big">${ico(sk)}</div><span class="mq-ribbon">${ico('star')} Main quest</span><h2>Learn ${s.name}</h2><p>${s.blurb}</p>
      <div class="mq-box"><h3>${q.name}</h3><small>${q.giver}, ${t.name}</small><p class="blurb">“${esc(DQ.questVoice ? DQ.questVoice(q) : q.blurb)}”</p>
      ${st === 'locked' ? `<div class="reqs">${blk.map(b => `<div class="bad">✗ ${b}</div>`).join('')}</div>` : `<div class="mq-objs">${q.obj.map((o, j) => `<div class="obj"><span>${o.label}</span><span class="mono" ${S().q[q.id] ? `data-b="qtxt:${q.id}:${j}"` : ''}>${S().q[q.id] ? '' : '0 / ' + o.n}</span><span class="bar"><i ${S().q[q.id] ? `data-b="qbar:${q.id}:${j}"` : ''}></i></span></div>`).join('')}</div>`}
      <div class="quick" style="justify-content:center">${st === 'locked' ? '' : btn}</div></div></section>`;
  }
  return `<section class="panel locked-page fancy" style="--c:${s.col}"><div class="big">${ico('lock')}</div><h2>${s.name} is locked</h2><p>${s.blurb}</p><p>Reach <b>Hero level ${need}</b> to unlock ${s.name}. You are level <b class="mono" data-b="adv"></b>.</p><span class="bar" style="max-width:360px"><i data-b="advbar"></i></span><small class="mono" data-b="advline"></small><div class="quick"><button class="btn" data-do="go" data-a="overview">Back to overview</button></div></section>`;
};

/* Illustrated choices stay visible; the selected target gets the main stage. */
UI.taskChoice = {};
UI.taskToolbar = {};
UI.LOCKED_SHOWN = 5;
/* how far off a level lock is (check-in plan, 7 Dec 2026): "Lv 45" reads "Lv 45 · 15 to go" when the skill is known;
   only a bare level is extended, so "Lv 26 · Reach Saltmere" keeps its own words */
UI.toGo = (label, sk, have) => { const m = /^(?:Lv|Level) (\d+)$/.exec(String(label || '').trim()); if (!m) return label;
  const now = have != null ? have : sk ? (sk === 'combat' ? DQ.combatLvl() : DQ.lvl(sk)) : null; const gap = now == null ? 0 : +m[1] - now;
  return gap > 0 ? `Level ${m[1]}, ${gap} to go` : `Level ${m[1]}`; };
/* pages that read list → picked thing (left to right); keyed page/kind so one page's other lists keep their own layout */
UI.LR_LIST = new Set(['fishing/fish', 'woodcutting/wood', 'mining/mine', 'thieving/thieve', 'sailing/sail', 'beastmastery/train', 'hunting/train', 'beastmastery/capture', 'athletics/course']);
(DQ.saveChecks = DQ.saveChecks || []).push(st => { const p = st.lastPick; if (p === undefined) return; const kinds = { fishing: 'fish', woodcutting: 'wood', mining: 'mine', thieving: 'thieve' }, out = {}; if (p && typeof p === 'object') for (const [sk, k] of Object.entries(kinds)) if (typeof p[sk] === 'string' && D.NODE[k + ':' + p[sk]]) out[sk] = p[sk]; if (p && typeof p === 'object' && D.RECIPES[p.exploration] && D.RECIPES[p.exploration].skill === 'exploration') out.exploration = p.exploration; st.lastPick = out; });
/* what the main button says: the verb, then the thing in small letters ("Fish shrimp", "Mine iron rock"; owner, 22 Dec 2026).
   Places and people keep their capital, so does a voyage's destination, and a name with no verb before it. */
const PROPER = new RegExp(`^(${[...D.TOWNS.map(t => t.name.replace(/^The /, '').split(' ')[0]), 'Cape', 'Mabel', 'Peg'].join('|')})\\b`);
UI.actWords = (verb, name) => !verb ? name : `${verb} ${verb === 'Sail to' || PROPER.test(name) ? name : name.charAt(0).toLowerCase() + name.slice(1)}`;
UI.taskPanel = (key, title, kind, choices, verb) => {
  /* open choices first, then locked ones, keeping each group's own order (owner, 26 Nov 2026: nothing locked above
     something you can use, on any activity page); Array.prototype.sort is stable */
  choices = [...choices].sort((a, b) => (a.locked ? 1 : 0) - (b.locked ? 1 : 0));
  const active = DQ.act && DQ.act.kind === kind && choices.find(c => c.id === DQ.act.id);
  const vis = choices.filter(c => c.visible !== false), pool = vis.length ? vis : choices;
  let choice = pool.find(c => c.id === UI.taskChoice[key]) || (active && pool.includes(active) ? active : null) || pool.find(c => !c.locked && !c.missing) || pool.find(c => !c.locked) || pool[0];
  if (!choice) return `<section class="panel"><h2>${esc(title)}</h2><p>No tasks here yet. Visit another town to find more.</p><button class="btn" data-do="go" data-a="map">World map</button></section>`;
  UI.taskChoice[key] = choice.id;
  /* locked content stays blacked out everywhere: name and art hidden, only the requirement shown (Nov 2026) */
  if (choice.locked && !choice.revealed) choice = Object.assign({}, choice, { name: '???', blackout: true, blocked: true, info: `${choice.info||''}<p class="locked-why">${ico('lock')} ${esc(choice.reason || 'Not unlocked yet')}</p>${choice.discoverItem&&!String(choice.info||'').includes(`data-do="route" data-a="${choice.discoverItem}"`)?`<button class="btn" data-do="route" data-a="${choice.discoverItem}">Find this ingredient</button>`:''}` });
  const running = DQ.act && DQ.act.kind === kind && DQ.act.id === choice.id;
  const art = (c, size=96, view='front') => `<span class="${c.locked && !c.revealed || c.blackout ? 'blackout' : ''}" ${c.locked||c.blackout?'aria-hidden="true"':''}>${c.artKind === 'item' ? (size >= 64 && DQ.pixelArt.hasItemBig && DQ.pixelArt.hasItemBig(c.artId || c.id) ? `<span class="activity-item-art item-big">${DQ.artImage('item', c.artId || c.id, 64, '', c.locked && !c.revealed || c.blackout ? 'Locked' : D.ITEMS[c.artId || c.id].name)}</span>` : `<span class="activity-item-art" style="--art-size:${size}px">${DQ.itemIco(D.ITEMS[c.artId || c.id])}</span>`) : DQ.artImage(c.artKind || (kind==='fight'?'creature':kind),c.artId || c.id,size,c.locked&&['fight','thieve'].includes(kind)?'sil':'',c.locked||c.blackout?'Locked':c.name,view)}</span>`;
  const action = `<div class="activity-actions">${choice.away?`<button class="btn primary" data-do="taskmap" data-a="${choice.town}">View ${esc(D.TOWN[choice.town].name)}</button>`:''}<button class="btn primary task-primary" data-do="act" data-a="${kind}" data-b="${choice.id}" ${!running && choice.blocked ? 'disabled' : ''}>${running ? kind === 'fight' ? 'Retreat' : 'Stop' : choice.blackout ? 'Locked' : choice.act ? esc(choice.act) : esc(choice.name==='???'&&(choice.verb||verb)?choice.verb||verb:UI.actWords(choice.verb||verb,choice.name.replace(/^(Cook|Bars|Weapons|Armour), /,'')))}</button>${DQ.planUnlocked && DQ.planUnlocked() ? `<button class="btn" data-do="queueadd" data-a="${kind}" data-b="${choice.id}" ${choice.locked||choice.away ? 'disabled' : ''}>Queue</button>` : ''}</div>`;
  /* the list is about what you can do now (owner, 7 Dec 2026): the next five locked choices show as one-line rows and the
     rest wait behind "+ N more to discover"; the selected one always shows, so a route to a locked card still lands on it */
  const listed = choices.filter(c => c.visible !== false), lockedAll = listed.filter(c => c.locked), openAll = (UI.lockedOpen = UI.lockedOpen || {})[key];
  const keep = new Set(lockedAll.slice(0, UI.LOCKED_SHOWN).map(c => c.id)), shown = openAll ? listed : listed.filter(c => !c.locked || keep.has(c.id) || c.id === choice.id), hiddenN = listed.length - shown.length;
  const more = hiddenN || openAll && lockedAll.length > UI.LOCKED_SHOWN ? `<button class="btn sm locked-more" data-do="lockedmore" data-a="${key}">${openAll ? 'Show fewer' : `+ ${hiddenN} more to discover`}</button>` : '';
  const cards = `<section class="panel activity-choices"><div class="phead"><h2>${kind==='fight'?'Choose an opponent':kind==='recipe'?(key==='exploration'?'Where to go':'Choose what to make'):kind==='alch'?'Choose an item':({fish:'Fish catalogue',wood:'Trees',mine:'Ore deposits',thieve:'Targets',sail:'Islands',train:'Trap lines',hunt:'Choose your quarry',course:'Stations'}[kind]||'Choose your spot')}</h2></div><div class="illustrated-choices">${shown.map(c=>{
    const working=DQ.act&&DQ.act.kind===kind&&DQ.act.id===c.id;
    const requirementText=c.short?String(c.short).replace(/^Needs /,''):String(c.reason||'Not unlocked yet').replace(/^Requires [A-Za-z ]+? (\d+)/,'Level $1').replace(/^Requires /,'');
    /* a long reason is shortened to what to do, never to a vague "Requirements not met" (owner, 26 Nov 2026: "not
       obvious why I can't craft Withy Green field chart"): the missing ingredient, else the reason's first clause */
    const shortReason=t=>{t=t.replace(/^Complete the (.+) first$/,'Make the $1').replace(/^Make the (.+) field chart$/,"Make $1's chart");if(t.length<=34)return t;const r=kind==='recipe'&&D.RECIPES[c.id],d=r&&DQ.recipeDiscovery&&DQ.recipeDiscovery(r);if(d&&d.item&&D.ITEMS[d.item])return UI.actWords(DQ.findVerb(d.item),D.ITEMS[d.item].name);const first=t.split(/, |: |\. /)[0];return first.length<=34?first:first.slice(0,32).replace(/\s+\S*$/,'')+'…';};
    const requirementLabel=UI.toGo(shortReason(requirementText),D.SK[key]?key:null);
    return `<button data-task-id="${c.id}" class="illustrated-card ${working?'active':''} ${choice.id===c.id?'selected':''} ${c.locked?'locked':''} ${c.missing?'missing':''}" data-do="taskselect" data-a="${kind}" data-b="${c.id}" data-page="${key}" aria-pressed="${choice.id===c.id}" ${c.locked?`aria-disabled="true" data-tip="text:${esc(c.reason||'Not unlocked yet')}"`:''}>
      <span class="choice-art">${art(c,96)}</span>${c.secret?'<span class="recipe-origin" title="Learned from a discovered recipe">'+ico('book')+' Found recipe</span>':''}${!c.locked && DQ.mastBadge ? DQ.mastBadge(kind, c.id) : ''}${!c.locked && DQ.gearMark ? (g => g && D.ITEMS[g] && D.ITEMS[g].slot ? DQ.gearMark(g) : '')(c.yieldId || (c.artKind === 'item' ? c.artId || c.id : null)) : ''}<b>${c.locked&&!c.revealed?'???':esc(key==='exploration'?c.name.replace(/ field chart$/,''):c.name) /* a survey card is its town: the list is headed Surveys (wrap sweep, 12 Dec 2026) */}</b><small>${c.locked?`${ico('lock')}<span>${esc(requirementLabel)}</span>`:c.caption||esc(c.reason||'')}</small>${c.locked?'':`<span class="choice-state">${working?'Working':c.stateText?c.stateText:c.locked?'Locked':c.away?'Travel required':''}</span>`}${working?`<span class="bar prog"><i data-prog="${kind}:${c.id}"></i></span>`:''}</button>`;
  }).join('') + more || UI.emptyState('lens', 'Nobody’s written that recipe down.', 'No recipes match. Try another category.')}</div></section>`;
  if(kind==='fight')return `<section class="panel encounter-controls"><div class="phead"><h2>${esc(choice.name)}</h2><small>Combat <b data-b="combat"></b></small></div>${action}<div class="task-summary">${choice.info||''}</div></section>${cards}`;
  const stage = `<section class="panel activity-stage ${running?'working':''}" style="--c:${D.SK[key]?.col||'var(--brass)'};--work-beat:${Math.max(900,Math.min(1700,(DQ.act?.dur||3600)/3))}ms"><div class="activity-scene ${kind} skill-${key}" data-kind="${kind}" data-task="${choice.id}" style="${(land => `--landscape:url('${land}')${DQ.districtSky && DQ.districtSky(land) ? `;--sky:${DQ.districtSky(land)}` : ''}`)(DQ.districtUrl ? DQ.districtUrl(choice.land || S().town, choice.landKind || kind, choice.landKey || key, choice) : DQ.sceneUrl ? DQ.sceneUrl(S().town) : '')}"><span class="scene-target">${choice.pic&&DQ.pixelArt?.EVENT_PICS?.[choice.pic]?`<img class="px mark-side" src="${DQ.pixelArt.eventPicUrl(choice.pic)}" ${DQ.pixelArt.EVENT_PICS[choice.pic].size} data-snapped="1" alt="${esc(choice.picName||choice.name)}" draggable="false">`:kind==='thieve'&&!choice.locked&&!choice.blackout&&DQ.pixelArt?.MARK_SIDE?.[choice.id]?`<img class="px mark-side" src="${DQ.pixelArt.markSideUrl(choice.id)}" width="72" height="96" data-snapped="1" alt="${esc(choice.name)}" draggable="false">`:art(choice, choice.artKind==='item' ? 48 : kind==='wood' ? 144 : kind==='train' ? 64 : 96, 'side')}</span>${choice.yieldId&&kind!=='fish'?`<span class="scene-yield"><span class="yield-text">Produces${!choice.locked&&!choice.blackout&&choice.name!=='???'&&D.ITEMS[choice.yieldId]?`: <b>${esc(D.ITEMS[choice.yieldId].name)}</b>`:''}</span>${DQ.itemIco(D.ITEMS[choice.yieldId])}</span>`:''}${running?`<span class="scene-worker" aria-hidden="true"><img class="px" src="${DQ.heroWorkFigureUrl?DQ.heroWorkFigureUrl(S().look):DQ.heroFigureUrl(S().look)}" width="72" height="96" alt=""></span><span class="action-tool" aria-hidden="true">${(t => t ? DQ.itemIco(D.ITEMS[t]) : ico({wood:'woodcutting',mine:'mining',fish:'rod',thieve:'glove',recipe:{cooking:'cooking',smithing:'hammer',crafting:'crafting'}[key],alch:'staff'}[kind]||key))((k => { const n = k && DQ.toolTier(key); return n && D.ITEMS[`tool_${k}_${n}`] ? `tool_${k}_${n}` : null; })(DQ.toolKey && DQ.toolKey(key)))}</span><span class="work-atmosphere" aria-hidden="true"><i></i><i></i><i></i><i></i></span>`:!choice.locked&&!choice.blackout&&DQ.workRig&&(()=>{try{return DQ.workRig.specFor({kind,id:choice.id});}catch(e){return null;}})()?`<span class="scene-worker ready wr-rest" aria-hidden="true"><img class="px" src="${DQ.heroWorkFigureUrl?DQ.heroWorkFigureUrl(S().look):DQ.heroFigureUrl(S().look)}" width="72" height="96" alt=""></span>` /* before Start the hero stands ready at the spot, tool lowered (owner, 20 Dec 2026; js/strike_sync.js places them) */:''}</div>
    <div class="activity-caption"><div class="activity-controls"><div class="phead"><h2>${esc(choice.name)}</h2>${choice.lead&&!choice.blackout?`<p class="task-lead">${esc(choice.lead)}</p>`:''}</div><span class="bar prog activity-progress${running?'':' idle'}" ${running?'role="img" aria-label="Current action progress"':'aria-hidden="true"'}><i ${running?'data-prog="@"':''}></i></span>${action}</div><div class="activity-detail${UI.taskMore&&UI.taskMore(kind)?` td-fold${UI.taskMoreOpen(kind)?' td-open':''}`:''}">${!choice.locked && UI.activityPreparation ? UI.activityPreparation(key, kind, choice) : ''}<div class="task-summary">${choice.info||''}${choice.blocked&&!running&&!choice.blackout?`<p class="${choice.done?'good':'bad'}">${esc(choice.reason)}</p>`:''}</div>${UI.taskMore&&!choice.locked?UI.taskMore(kind):''}${!choice.blackout && DQ.mastLine ? DQ.mastLine(kind, choice.id) : ''}</div></div></section>`;
  /* a choice that comes before the list (Smithing's Smelting, Bronze, Iron...) runs along the top of the page, above
     the list and the scene (owner, 7 Dec 2026: "should be either along the top or in an additional left-hand field") */
  const toolbar = kind === 'recipe' && UI.taskToolbar[key] ? `<section class="panel activity-toolbar">${UI.taskToolbar[key]}</section>` : '';
  /* left to right (owner, 11 Dec 2026: "Apply the UI changes already implemented for Hunting across every skill ...
     selecting something on the left opens its detail/actions to the right"): the list, then the picked thing as a large
     picture with its detail and actions, and the work scene beside it only while it runs (css/journal.css .lr-list) */
  if (UI.LR_LIST.has(key + '/' + kind)) {
    const shut = choice.locked && !choice.revealed || choice.blackout, pid = choice.artId || choice.id;
    const pic = choice.artKind === 'item' ? (D.ITEMS[pid] ? DQ.artImage('item', pid, 128, '', '') : '') : DQ.artImage(choice.artKind || kind, pid, 128, shut && ['thieve', 'fight'].includes(kind) ? 'sil' : '', '');
    const portrait = pic ? `<div class="lr-portrait big ${shut ? 'blackout' : ''}" aria-hidden="true">${pic}</div>` : '';
    return `<div class="activity-workspace task-panel lr-flow lr-list">${toolbar}${stage.replace('<div class="activity-caption">', `<div class="activity-caption">${portrait}`)}${cards}</div>`;
  }
  return `<div class="activity-workspace task-panel">${toolbar}${stage}${cards}</div>`;
};

/* ---------- Gather pages (fishing, woodcutting, mining, thieving) ---------- */
/* what a thing does, in a few words, shown on its card before you have ever made or caught it (owner, 4 Dec) */
UI.effectShort = id => { const it = D.ITEMS[id]; if (!it) return ''; if (it.heal) return `+${it.heal} HP`;
  if (it.type === 'raw' || it.type === 'crop' || it.type === 'drop') { const r = Object.values(D.RECIPES).find(x => x.skill === 'cooking' && !x.secret && Object.keys(x.in).length === 1 && x.in[id] && D.ITEMS[Object.keys(x.out)[0]]?.heal); if (r) return `+${D.ITEMS[Object.keys(r.out)[0]].heal} HP cooked`; }
  return ''; };
const KIND_OF = { fishing: 'fish', woodcutting: 'wood', mining: 'mine', thieving: 'thieve' };
/* what your Thieving level does for you, in chips under the target (engine.js has the rules) */
UI.thiefPerks = () => { const L = DQ.thiefLvl(), chip = (ic, t, on) => `<span class="thief-perk ${on ? '' : 'off'}">${ico(ic)}${t}</span>`;
  return `<div class="thief-perks">${chip('shop', `Shops ${(L * .15).toFixed(0)}% cheaper, sell ${(L * .2).toFixed(0)}% higher`, L >= 1)}${chip('pouch', L >= 20 ? `Chests +${L}% coins${L >= 30 ? ', extra gem' : ''}` : 'Lockpicking at 20', L >= 20)}</div>`; };
UI.V.gather = sk => {
  /* what you can use comes first, then what is still locked, each by level (owner, 26 Nov: nothing locked above something open) */
  const kind=KIND_OF[sk],openNode=n=>DQ.lvl(sk)>=n.lvl&&DQ.townUnlocked(n.town),nodes=D.NODES[kind].filter(n=>!DQ.eventShut(n)) /* not a word of these before a town's event (js/town_events.js) */.sort((a,b)=>(openNode(b)-openNode(a))||a.lvl-b.lvl);
  const choices=nodes.map(n=>{
    const away=!DQ.nodeHere(n)&&DQ.townUnlocked(n.town),levelLocked=DQ.lvl(sk)<n.lvl,townLocked=!DQ.townUnlocked(n.town),regional=DQ.nodeRegional(n);
    const town=D.TOWN[n.town],prev=D.TOWNS[town.idx-1];
    const requirements=[levelLocked?`Needs ${D.SK[sk].name} ${n.lvl}`:'',townLocked?(prev?`Beat ${D.MON[prev.boss].name} or finish restoring ${prev.name} to open ${town.name}`:`Unlock ${town.name}`):away?(regional?`Only in ${town.name}: travel there`:`Reach ${town.name} once to discover this`):''].filter(Boolean);
    return {id:n.id,name:n.name,artKind:kind,yieldId:n.item,town:n.town,away,inspectable:true,
      locked:levelLocked||townLocked,blocked:levelLocked||away,reason:requirements.join(', '),
      short:[levelLocked?`Level ${n.lvl}`:'',townLocked?`Reach ${town.name}`:''].filter(Boolean).join(', '),
      verb:kind==='thieve'&&D.THIEF_JOB?(D.THIEF_JOB[n.job]||D.THIEF_JOB.pick).verb:undefined,
      caption:`Level ${n.lvl}${kind==='thieve'&&n.job&&n.job!=='pick'&&D.THIEF_JOB?`, ${D.THIEF_JOB[n.job].label}`:''}${regional||!DQ.nodeDiscovered(n)?`, ${esc(town.name)}`:''}${n.item&&UI.effectShort(n.item)?`, ${UI.effectShort(n.item)}`:''}`,
      info:`${kind==='thieve'&&UI.thiefJobHtml?UI.thiefJobHtml(n):''}${kind==='thieve'&&UI.thiefPerks?UI.thiefPerks():''}<p class="activity-metrics">${(n.xp*DQ.xpMult(sk)).toFixed(1)} XP, ${(DQ.durFor(kind,n.id)/1000).toFixed(1)}s${kind==='thieve'?', '+Math.round(DQ.successChance(kind,n)*100)+'% success':''}${UI.floLine?UI.floLine(sk):''}</p><p class="activity-metrics">${n.item?`<b class="mono" data-b="count:${n.item}"></b> held`:`${n.cmin}–${n.cmax} coins, ${n.dmg} damage if caught`}</p>${UI.goalLine?UI.goalLine(sk):''}`};
  });
  /* the first visit after loading picks what you last worked on here, else the highest-level thing you can do (owner,
     22 Dec 2026: "Last used, else best"; S.lastPick, kept between sessions). Thieving's best is a pocket: a burglary or a
     heist is chosen on purpose */
  if(!UI.taskChoice[sk]&&!(DQ.act&&DQ.act.kind===kind)){const free=choices.filter(c=>!c.blocked&&!c.locked) /* locked too: a town not reached yet */,lvlOf=c=>(D.NODE[kind+':'+c.id]||{}).lvl||0,simple=free.filter(c=>{const j=(D.NODE[kind+':'+c.id]||{}).job;return !j||j==='pick';});
    UI.taskChoice[sk]=(free.find(c=>c.id===(S().lastPick||{})[sk])||(simple.length?simple:free).reduce((a,c)=>!a||lvlOf(c)>=lvlOf(a)?c:a,null))?.id;}
  return UI.taskPanel(sk,D.SK[sk].name,kind,choices,{fish:'Fish',wood:'Chop',mine:'Mine',thieve:'Pickpocket'}[kind])+`<section data-reference="true" class="panel reference-panel" id="${sk}-progress"><h3>Skill progress &amp; tools</h3>${UI.skillHero(sk,UI.toolLine(sk))}</section>`;
};

/* open a page with one card chosen, in its category, scrolled into view and briefly highlighted */
UI.revealCard = (el, how) => {
  if(!el)return;
  const behavior=how||(matchMedia('(prefers-reduced-motion: reduce)').matches||S().settings.reduceFx?'auto':'smooth');
  
  // Desktop is a fixed workspace: reveal the target inside its own catalogue, never scroll the shell.
  for(let box=el.parentElement;box&&box!==document.body;box=box.parentElement){
    if(box.id==='view')break;
    if(!/auto|scroll/.test(getComputedStyle(box).overflowY)||box.scrollHeight<=box.clientHeight+1)continue;
    const card=el.getBoundingClientRect(),area=box.getBoundingClientRect(),zoom=DQ.zoom||1;
    const top=card.top<area.top?card.top-area.top:card.bottom>area.bottom?card.bottom-area.bottom:0;
    if(top)box.scrollBy({top:top/zoom,behavior});break;
  }
};
UI.focusTask = (page, id, tab, sk) => {
  if (DQ.data.RECIPES[id]) { const r = DQ.data.RECIPES[id], g = DQ.recipeGroup(r); sk = r.skill; tab = g.g; UI.tab[sk + 'sub'] = g.s || null; }
  if (tab) { UI.tab[sk || page] = tab; UI.tab[(sk || page) + 'ready'] = false; }
  UI.taskChoice[page] = id; UI.spot = { id, until: Date.now() + 2600 }; if (UI.view === page) UI.render(false); else DQ.go(page);
  setTimeout(() => { const el = document.querySelector(`.illustrated-card[data-b="${id}"]`); if (!el) return;
    UI.revealCard(el); el.focus({ preventScroll: true }); }, 80);
};

/* ---------- Recipe pages ---------- */
/* recipe categories: first row by material or discipline, second row by type */
const METAL_BAR={Bronze:'bar_bronze',Iron:'bar_iron',Steel:'bar_steel',Mithril:'bar_mithril',Adamant:'bar_adamant',Runite:'bar_rune',Astral:'bar_astral',Smelting:'ore_copper'},METAL={bronze:'Bronze',iron:'Iron',steel:'Steel',mithril:'Mithril',adamant:'Adamant',rune:'Runite',runite:'Runite',fine:null,astral:'Astral'},HIDE={leather:'Leather',frost:'Frostpelt',bog:'Bogscale',drake:'Drakehide'};
const LR_RECIPES=['smithing','crafting','cooking','carpentry','herbalism','exploration','enchanting','farming'],LR_BENCH={smithing:'Forge',crafting:'Workbench',cooking:'Kitchen',carpentry:'Workshop',herbalism:'Still room',exploration:'Chart table',enchanting:'Rune table',farming:'Processing bench'};
DQ.recipeGroup = r => {
  if(r.secret)return {g:'Discovered recipes'};
  const out=Object.keys(r.out)[0],it=D.ITEMS[out]||{},m=out.split('_')[0];
  if(r.skill==='smithing'){ if(r.id.startsWith('smelt_')||it.ic==='bar')return {g:'Smelting'}; if(r.tab==='Tools')return {g:'Tools'}; return {g:METAL[m]||D.TIERS[it.tier]?.name||'Other',s:it.slot==='weapon'?'Weapons':'Armour'}; }
  if(r.skill==='crafting'){ if(r.tab==='Tools')return {g:'Tools'}; if(it.charm)return {g:'Charms'}; if(r.tab==='Jewellery')return {g:'Jewellery'}; if(r.tab==='Arrows')return {g:'Arrows'};
    if(it.slot&&HIDE[m]&&it.slot!=='weapon')return {g:'Armour',s:HIDE[m]}; if(r.tab==='Bows')return {g:'Wood',s:'Bows'}; if(r.tab==='Staves')return {g:'Wood',s:'Staves'}; if(r.tab==='Crossbows')return {g:'Wood',s:'Crossbows'}; if(r.tab==='Wands')return {g:'Wood',s:'Wands'}; if(r.tab==='Shields'||it.wood)return {g:'Wood',s:'Shields'}; return {g:'Basics'}; }
  /* the hunting ground's meat, its lures and Beastmastery's capture bait have their own categories (28 Nov 2026) */
  if(r.skill==='cooking'){ if(it.dish)return {g:'Fish suppers'}; if(r.tab==='Farmhouse'||r.tab==='Travel meals'||r.tab==='Your dishes')return {g:r.tab}; if(it.lure)return {g:'Lures'}; if(it.bait||r.tab==='Fishing bait')return {g:'Bait'}; if((D.ITEMS[Object.keys(r.in)[0]]||{}).hunt)return {g:'Game'}; const b=r.lvl<=25?'Level 1–25':r.lvl<=50?'Level 26–50':r.lvl<=75?'Level 51–75':'Level 76–99'; return {g:'Fish',s:b}; }
  return {g:r.tab||'All'};
};
UI.V.recipes = sk => {
  /* Categories by material, then by type (Nov 2026): Smithing groups by metal (weapons / armour), Crafting by what you
     make (armour by hide, wood by bows / staves / shields). Each chip says how many are ready, or the level it opens at. */
  /* every list in level order, so new additions never trail at the end */
  const openRecipe=r=>DQ.recipeLvlOk(r)&&DQ.recipeDiscovered(r)?1:0; /* unlocked before locked, then by level (owner, 26 Nov) */
  const list=D.RLIST[sk].filter(r=>!DQ.recipeShown||DQ.recipeShown(r)).sort((a,b)=>(openRecipe(b)-openRecipe(a))||a.lvl-b.lvl||a.name.localeCompare(b.name)),grp=r=>DQ.recipeGroup(r),order=['Fish','Fish suppers','Game','Farmhouse','Travel meals','Your dishes','Lures','Bait','Smelting','Bronze','Iron','Steel','Mithril','Adamant','Runite','Astral','Basics','Armour','Wood','Arrows','Jewellery','Charms','Tools','Planks','Workshop','Boat fittings','Furniture','Discovered recipes'],groups=[...new Set(list.map(r=>grp(r).g))].sort((a,b)=>(order.indexOf(a)+1||99)-(order.indexOf(b)+1||99));
  const g=UI.tab[sk]=groups.includes(UI.tab[sk])?UI.tab[sk]:(groups.find(x=>list.some(r=>grp(r).g===x&&DQ.recipeLvlOk(r)&&DQ.recipeDiscovered(r)&&DQ.canMake(r)))||groups[0]);
  const from=y=>+(/^Level (\d+)/.exec(y)||[])[1]||0,subs=[...new Set(list.filter(r=>grp(r).g===g).map(r=>grp(r).s).filter(Boolean))].sort((a,b)=>from(a)-from(b)),sub=UI.tab[sk+'sub']=subs.includes(UI.tab[sk+'sub'])?UI.tab[sk+'sub']:subs[0],only=UI.tab[sk+'ready'];
  const inG=(r,x,y)=>grp(r).g===x&&(!y||grp(r).s===y),chip=(x,y,on,act,b)=>{const rs=list.filter(r=>inG(r,x,y)),ready=rs.filter(r=>DQ.recipeLvlOk(r)&&DQ.recipeDiscovered(r)&&DQ.canMake(r)).length,min=Math.min(...rs.map(r=>r.lvl)),locked=(DQ.lvl(sk)<min&&!rs.some(r=>DQ.recipeLvlOk(r)))||rs.every(r=>!DQ.recipeDiscovered(r)&&!(r.secret&&DQ.recipeKnown(r.secret)));
    const metalBar=!y&&sk==='smithing'&&METAL_BAR[x],pic=metalBar&&D.ITEMS[metalBar]?metalBar:x==='Tools'&&sk==='smithing'?'tool_pick_1':Object.keys((rs[0]||{out:{}}).out)[0],art=pic&&D.ITEMS[pic]?`<span class="rc-art ${locked||rs[0]&&!DQ.recipeDiscovered(rs[0])?'blackout':''}">${DQ.itemIco(D.ITEMS[pic])}</span>`:'';
    /* a category can be locked by level or by an ingredient not found yet; say which (27 Nov 2026 audit: "Steel Lv 30"
       showed greyed at Smithing 30 when the real lock was Coal ore) */
    const byLvl=DQ.lvl(sk)<min&&!rs.some(r=>DQ.recipeLvlOk(r)),first=rs.reduce((a,r)=>r.lvl<a.lvl?r:a,rs[0]),disc=locked&&!byLvl&&first?DQ.recipeDiscovery(first):null,
      lockLabel=byLvl||!disc?`Lv ${min}`:`${DQ.findVerb(disc.item)} ${D.ITEMS[disc.item].name}`,lockTip=byLvl||!disc?`Opens at ${D.SK[sk].name} ${min}`:disc.reason;
    /* every category opens; the cards inside say what each recipe needs, the button only names the category (owner,
       29 Nov 2026: "it shouldn't show you in the button itself how to get to that level ... A bit of exploration is fine") */
    void lockLabel; void lockTip;
    return `<button class="chip rc-chip ${on?'on':''}" data-do="tab" data-a="${act}" data-b="${esc(b)}" aria-pressed="${on}">${art}<span>${esc(y||x)}</span>${!locked&&ready?`<small>${ready} ready</small>`:''}</button>`;};
  /* Smithing's categories in three labelled rows: smelting, the alloys you smith with, and everything else (owner, 29 Nov
     2026: "separate smelting, the alloys you can smith with and then the others") */
  const clusterOf=x=>x==='Smelting'?'Smelting':Object.values(METAL).includes(x)?'Alloys':'Other';
  const toggle=`<button class="filter-toggle ${only?'on':''}" role="switch" aria-checked="${only?'true':'false'}" data-do="readyonly" data-a="${sk}"><span class="ft-track" aria-hidden="true"><span class="ft-knob"></span></span><span>Ready to make</span><b>${only?'On':'Off'}</b></button>`;
  if(sk==='smithing'){ const row=(name,last)=>{const gs=groups.filter(x=>clusterOf(x)===name);return gs.length||last?`<div class="rc-row"><span class="rc-label">${name}</span><div class="rc-chips">${gs.map(x=>chip(x,null,x===g,sk,x)).join('')}${last?`<span class="rc-push" aria-hidden="true"></span>${toggle}`:''}</div></div>`:'';};
    UI.taskToolbar[sk]=`<div class="recipe-categories rc-clustered" role="group" aria-label="Category">${row('Smelting')}${row('Alloys')}${row('Other',true)}</div>${subs.length>1?`<div class="recipe-categories recipe-sub" role="group" aria-label="Type">${subs.map(y=>chip(g,y,y===sub,sk+'sub',y)).join('')}</div>`:''}`; }
  else UI.taskToolbar[sk]=`<div class="recipe-categories" role="group" aria-label="Category">${groups.map(x=>chip(x,null,x===g,sk,x)).join('')}<span class="filter-sep" aria-hidden="true"></span><button class="filter-toggle ${only?'on':''}" role="switch" aria-checked="${only?'true':'false'}" data-do="readyonly" data-a="${sk}"><span class="ft-track" aria-hidden="true"><span class="ft-knob"></span></span><span>Ready to make</span><b>${only?'On':'Off'}</b></button></div>${subs.length>1?`<div class="recipe-categories recipe-sub" role="group" aria-label="Type">${subs.map(y=>chip(g,y,y===sub,sk+'sub',y)).join('')}</div>`:''}`;
  const missingOf=r=>Object.entries(DQ.recipeIn(r)).filter(([id,n])=>DQ.have(id)<n).map(([id,n])=>`${n-DQ.have(id)} ${D.ITEMS[id].name.toLowerCase()}`);
  const choices=list.map(r=>{if(r.secret&&DQ.recipeUsable&&!DQ.recipeUsable(r))return {id:r.id,name:'???',artKind:'item',artId:Object.keys(r.out)[0],visible:inG(r,g,subs.length>1?sub:null)&&!only,locked:true,blocked:true,short:'A rumour',reason:D.SECRET[r.secret].rumour};const outId=Object.keys(r.out)[0],it=D.ITEMS[outId],discovery=DQ.recipeDiscovery(r),undiscovered=!!discovery,gate=DQ.recipeGate?.(r)||'',complete=!!r.once&&DQ.itemDiscovered(outId),lvlLock=!complete&&(!DQ.skillUnlocked(sk)||!DQ.recipeLvlOk(r)||undiscovered||!!gate),miss=lvlLock||complete?[]:missingOf(r);
    return {id:r.id,name:r.name,verb:r.verb,...(UI.recipeAct?UI.recipeAct(sk,r):{}),secret:!!r.secret,revealed:!!r.secret&&DQ.recipeKnown(r.secret),artKind:'item',artId:outId,visible:inG(r,g,subs.length>1?sub:null)&&(!only||DQ.canMake(r)||r.secret&&DQ.recipeKnown(r.secret)),locked:lvlLock,done:complete,missing:!lvlLock&&miss.length>0,blocked:complete||lvlLock||miss.length>0,
    discoverItem:undiscovered?discovery.item:null,short:gate?gate:undiscovered?UI.actWords(DQ.findVerb(discovery.item),D.ITEMS[discovery.item].name):undefined,reason:complete?'Completed, kept permanently':undiscovered?discovery.reason:gate?gate:lvlLock?`Needs ${D.SK[sk].name} ${r.lvl}`:miss.length?`Missing ${miss.join(', ')}`:'',
    stateText:complete?'✓ Kept':gate?gate:lvlLock?`${D.SK[sk].name} ${r.lvl} (you are ${DQ.lvl(sk)})`:miss.length?`Missing ${miss.length===1?miss[0]:miss.length+' materials'}`:'',
    caption:`Level ${r.lvl}${it&&it.heal?`, +${it.heal} HP`:''}`,
    info:`${UI.recipeGateLinks?UI.recipeGateLinks(r):''}${r.note?`<p>${esc(r.note)}</p>`:''}<p class="activity-metrics">${(r.xp*DQ.xpMult(sk)).toFixed(1)} XP, ${(DQ.durFor('recipe',r.id)/1000).toFixed(1)}s${r.burn?`, ${Math.round(DQ.burnChance(r)*100)}% burn chance`:''}${it&&it.heal?`, heals ${it.heal} health`:''}${UI.floLine&&!r.once?UI.floLine(sk):''}</p>${UI.goalLine?UI.goalLine(sk):''}<div class="recipe-ingredients">${Object.entries(DQ.recipeIn(r)).map(([id,n])=>UI.needTile(id,n,{live:true})).join('')}</div>`};});
  const verb=sk==='exploration'?'Start':sk==='cooking'?'Cook':sk==='smithing'||sk==='carpentry'?'Make':sk==='herbalism'?'Brew':'Craft';
  /* Smithing and Crafting read left to right (owner, 11 Dec 2026: "Do Crafting and Smithing like this next", Melvor's
     flow, as Hunting): the categories in a column with their types under the chosen one, that category's recipes, the
     picked recipe with its picture, and the work scene only while that recipe is being made (css/journal.css .lr-flow) */
  if(LR_RECIPES.includes(sk)){
    UI.taskToolbar[sk]='';
    const cat=(x,y,on,act,b,cls)=>{const rs=list.filter(r=>inG(r,x,y)),ready=rs.filter(r=>DQ.recipeLvlOk(r)&&DQ.recipeDiscovered(r)&&DQ.canMake(r)).length,shut=rs.every(r=>!DQ.recipeDiscovered(r)&&!(r.secret&&DQ.recipeKnown(r.secret)));
      const metalBar=!y&&sk==='smithing'&&METAL_BAR[x],pic=metalBar&&D.ITEMS[metalBar]?metalBar:x==='Tools'&&sk==='smithing'?'tool_pick_1':Object.keys((rs[0]||{out:{}}).out)[0];
      const art=pic&&D.ITEMS[pic]?`<span class="rc-art ${shut?'blackout':''}">${DQ.itemIco(D.ITEMS[pic])}</span>`:'';
      const working=DQ.act&&DQ.act.kind==='recipe'&&rs.some(r=>r.id===DQ.act.id);
      return `<button class="lr-cat ${cls} ${on?'on':''}" role="tab" aria-selected="${on}" data-do="tab" data-a="${act}" data-b="${esc(b)}"><span class="lr-c-name">${art}<span>${esc(y||x)}</span></span>${working||!shut&&ready?`<small class="lr-c-count">${working?'<i class="lr-dot" title="Being made"></i>':''}${!shut&&ready?`${ready} ready`:''}</small>`:''}</button>`;};
    let navBody='';
    for(const x of groups)navBody+=cat(x,null,x===g,sk,x,'');
    const subTabs=subs.length>1?`<div class="lr-subtabs" role="group" aria-label="Type">${subs.map(y=>chip(g,y,y===sub,sk+'sub',y).replace(/<span class="rc-art[^"]*">.*?<\/span>(?=<span>)/,'')).join('')}</div>`:'';
    const nav=`<nav class="lr-cats panel" role="group" aria-label="Category"><div class="phead"><h2>${LR_BENCH[sk]}</h2></div>${navBody}<span class="lr-push" aria-hidden="true"></span>${toggle}</nav>`;
    const h=UI.taskPanel(sk,D.SK[sk].name,'recipe',choices,verb),pc=choices.find(c=>c.id===UI.taskChoice[sk]),pid=pc&&pc.artId,shutP=pc&&pc.locked&&!pc.revealed;
    const portrait=pid&&D.ITEMS[pid]?`<div class="lr-portrait ${shutP?'blackout':''}" aria-hidden="true">${DQ.pixelArt.hasItemBig&&DQ.pixelArt.hasItemBig(pid)?DQ.artImage('item',pid,64,'',''):`<span class="activity-item-art" style="--art-size:64px">${DQ.itemIco(D.ITEMS[pid])}</span>`}</div>`:'';
    /* Keep the existing recipe actions, but put their output and requirements together before Start.
       Use the rendered tree: shared task headings may carry extra classes or attributes. */
    const layout=document.createElement('template');layout.innerHTML=h;
    const controls=layout.content.querySelector('.activity-controls'),head=controls?.querySelector('.phead'),summary=layout.content.querySelector('.task-summary');
    if(head){head.classList.add('lr-named');head.insertAdjacentHTML('afterbegin',portrait);}
    if(controls&&summary){const decision=document.createElement('div');decision.className='recipe-decision';
      for(const el of [summary.querySelector('.activity-metrics'),summary.querySelector('.recipe-ingredients')])if(el)decision.append(el);
      controls.querySelector('.activity-actions')?.before(decision);
    }
    return layout.innerHTML.replace('<div class="activity-workspace task-panel">',`<div class="activity-workspace task-panel lr-flow lr-recipes recipe-workbench">${nav}`)
      .replace(sk==='exploration'?'<h2>Where to go</h2>':'<h2>Choose what to make</h2>',`<h2>${esc(g)}</h2>`).replace('<div class="illustrated-choices">',`${subTabs}<div class="illustrated-choices">`)
      +`<section data-reference="true" class="panel reference-panel" id="${sk}-progress"><h3>Skill progress</h3>${UI.skillHero(sk)}</section>`;
  }
  return UI.taskPanel(sk,D.SK[sk].name,'recipe',choices,verb)+`<section data-reference="true" class="panel reference-panel" id="${sk}-progress"><h3>Skill progress</h3>${UI.skillHero(sk)}</section>`;
};

/* ---------- Magic page ---------- */
UI.V.magic = () => {
  /* opens on the Spellbook (20 Nov): Alchemy only works from Magic 16 */
  const tab=['Alchemy','Runes','Examination'].includes(UI.tab.magic)&&(UI.tab.magic!=='Examination'||DQ.trialPanel)?UI.tab.magic:'Spellbook',level=DQ.lvl('magic'),alchemy=DQ.alchSpell();
  const tabIco=t=>t==='Alchemy'?ico('coin'):t==='Spellbook'?ico('book'):t==='Examination'?ico('trophy'):DQ.itemIco(D.ITEMS.rune);
  const header = `<header class="panel magic-heading">
    <div class="magic-progress">${DQ.artImage('skill','magic',32)}<div><h2>Magic <span data-b="lvl:magic"></span></h2><span class="bar" role="img" aria-label="Magic XP"><i data-b="xpbar:magic"></i></span><small data-b="xpline:magic"></small></div></div>
    <nav class="tabs magic-tabs" aria-label="Magic workspaces">${['Spellbook','Runes','Alchemy',...(DQ.trialPanel?['Examination']:[])].map(t=>`<button type="button" class="tab ${t===tab?'on':''}" aria-pressed="${t===tab}" data-do="tab" data-a="magic" data-b="${t}">${tabIco(t)} ${t}</button>`).join('')}</nav>${UI.styleBountyLine?UI.styleBountyLine('magic'):''}
    <div class="magic-shortcuts"><button type="button" class="btn sm" data-do="perktrack" data-a="magic">${ico('star')}Perks</button><button type="button" class="btn sm route-icon" data-do="skillupgrades" data-a="magic" aria-label="Magic upgrades" data-tip="text:Magic upgrades">${ico('shop')}</button></div></header>`;
  if(tab==='Runes')return `<div class="magic-workshop magic-task magic-runes">${header}<div class="magic-body">${UI.V.recipes('magic').replace(/<section data-reference="true"[\s\S]*$/,'')}</div></div>`;
  if(tab==='Examination')return `<div class="magic-workshop magic-task magic-exam">${header}<div class="magic-body">${DQ.trialPanel('magic')}</div></div>`;
  let body;
  if(tab==='Alchemy'){
    const ids=Object.keys({...S().inv,...S().bank}).filter(id=>(D.ITEMS[id].val>=8||DQ.alchTurnOpen(id))&&!DQ.isEquipped(id)&&D.ITEMS[id].type!=='food'&&id!=='rune').sort((a,b)=>D.ITEMS[b].val-D.ITEMS[a].val);
    const choices=ids.map(id=>({id,name:D.ITEMS[id].name,artKind:'item',artId:id,blocked:!alchemy||DQ.have('rune')<alchemy.runes,caption:`${DQ.have(id)} held`,reason:alchemy?`Needs ${alchemy.runes} Arcane rune${alchemy.runes===1?'':'s'}. Make runes on the Runes tab.`:'Opens at a higher Magic level.',info:alchemy?`<div class="alchemy-outcome">${UI.alchWays?UI.alchWays(id):''}${(t=>t?`<span>${t.n} ${esc(DQ.countName(t.n,D.ITEMS[id].name.toLowerCase()))} →</span><b>1 ${esc(D.ITEMS[t.to].name.toLowerCase().replace(/ logs$/,' log'))}</b>`:`<span>1 item →</span><b>${UI.money(Math.round(D.ITEMS[id].val*alchemy.mult))}</b>`)(DQ.alchTurn(id))}</div><p class="sm">${esc(alchemy.name)} uses up the item you picked, never what you’re wearing.</p>${UI.needTiles({[id]:DQ.alchNeed(id),rune:alchemy.runes})}`:''}));
    body=!alchemy?`<section class="panel magic-empty"><h2>Alchemy opens at Magic ${D.ALCH[0].lvl}</h2><p>Train Magic by fighting with a staff or wand, or with a spell kept ready. Alchemy turns spare items into coins.</p><button class="btn primary" data-do="tab" data-a="magic" data-b="Spellbook">Prepare a combat spell</button></section>`:choices.length?UI.taskPanel('magic','Alchemy','alch',choices,'Transmute'):`<section class="panel magic-empty"><h2>No spare items to transmute</h2><p>Gather or make an item worth at least 8 coins.</p><button class="btn" data-do="go" data-a="character">Open inventory</button></section>`;
  }else{
    /* any weapon may keep one known spell ready (owner, 4 Dec 2026): it casts by itself on its own timer and spends its
       runes per cast; out of runes it rests. No staff is needed. */
    const spell=D.SPELLS.find(sp=>sp.id===S().spell&&sp.lvl<=level)||D.SPELLS[0],el=D.DTYPES[D.SPELL_EL[spell.id]],ready=DQ.spellOn(),casts=DQ.spellCasts(spell),every=DQ.spellEvery?Math.round(DQ.spellEvery(spell)/100)/10:D.SPELL_CAST/1000,runeWord=n=>`${n} Arcane rune${n===1?'':'s'}`;
    body=`<div class="magic-spellbook"><section class="panel magic-spell-focus"><div class="magic-emblem">${(DQ.movePic&&DQ.movePic('magic',spell.id,spell.name))||DQ.artImage('skill','magic',64)}</div><span class="k">${ready?'Spell kept ready':'Selected spell'}</span><h2>${esc(spell.name)}</h2><p>${esc(el.name)}, hits up to ${DQ.spellTop(spell)}</p><p class="dim">Casts by itself every ${every}s in a fight, with any weapon.</p>${UI.needTiles({rune:DQ.spellCost(spell)})}<div class="magic-readiness"><span class="${casts?'ok':'warn'}">${casts?fmt(casts)+(casts===1?' cast':' casts')+' in your runes':'Out of Arcane runes'}</span></div><div class="btnrow">${ready?`<button class="btn" data-do="spelltoggle">Put the spell away</button>`:`<button class="btn" data-do="spell" data-a="${spell.id}">Ready ${esc(spell.name)}</button>`}${casts?'':`<button class="btn" data-do="tab" data-a="magic" data-b="Runes">Make Arcane runes</button>`}<button class="btn primary" data-do="go" data-a="combat">Open Combat</button></div></section><section class="panel magic-spell-choices"><div class="phead"><h2>Choose a spell</h2></div><div class="spells">${(()=>{/* the list rule (UI.LOCKED_SHOWN): the next five locked spells, the rest behind a button; owner, 20 Dec 2026 */const lockedAll=D.SPELLS.filter(sp=>level<sp.lvl&&sp.id!==spell.id),openAll=(UI.lockedOpen||{}).spellbook,shown=openAll?D.SPELLS:D.SPELLS.filter(sp=>!lockedAll.includes(sp)||lockedAll.indexOf(sp)<UI.LOCKED_SHOWN),hid=D.SPELLS.length-shown.length;return shown.map(sp=>{const locked=level<sp.lvl,element=D.DTYPES[D.SPELL_EL[sp.id]];return `<button class="spell ${sp.id===spell.id?'on':''} ${locked?'locked':''}" data-do="spell" data-a="${sp.id}" aria-pressed="${sp.id===spell.id}" ${locked?'disabled':''}>${DQ.movePic?DQ.movePic('magic',sp.id,locked?'Unknown spell':sp.name):ico(locked?'lock':element.ic)}<b>${locked?'???':esc(sp.name)}</b><small>${locked?UI.toGo('Lv '+sp.lvl,'magic'):`${esc(element.name)}, ${sp.runes} ${sp.runes===1?'rune':'runes'} a cast`}</small></button>`;}).join('')+(hid||openAll&&lockedAll.length>UI.LOCKED_SHOWN?`<button class="btn sm locked-more" data-do="lockedmore" data-a="spellbook">${openAll?'Show fewer':`+ ${hid} more to discover`}</button>`:'');})()}</div></section></div>`;
  }
  return `<div class="magic-workshop ${tab==='Alchemy'?'magic-task':'magic-casting'}">${header}<div class="magic-body">${body}</div></div>`;
};

/* ---------- Combat page ---------- */
UI.foodChips = () => {
  const foods = DQ.foods();
  return foods.length ? foods.map(id => { const it = D.ITEMS[id]; return `<button class="chip" style="--c:${it.col}" data-do="eat" data-a="${id}" data-tip="item:${id}">${ico(it.ic)}${it.name} <b class="mono" data-b="count:${id}"></b><small class="mono">+${it.heal}</small></button>`; }).join('') : UI.emptyState('plate', 'An empty plate.', 'No food. Cook fish, or buy bread from the shop.', 'row');
};
/* One selected encounter for the whole combat page: the creature you are fighting, else the one you last chose,
   else the first ordinary creature here. The arena preview, the preparation brief and the start control all use it. */
/* what you picked: the fight, else a fight a route or the board sent you to, else the creature clicked in Where to fight, else
   the one a quest wants here; null when nothing is picked. What is said about "this creature" (how long your food lasts, the
   danger) reads this, never a creature nobody chose (owner, 1 Jan 2027) */
DQ.combatPick = () => { const town = S().town, here = id => { const m = id && D.MON[id]; return m && m.town === town ? m : null; }; const f = DQ.act && DQ.act.kind === 'fight' && D.MON[DQ.act.id]; if (f) return f;
  const c = here(UI.taskChoice.combat) || here(UI.cwCreature); if (c) return c;
  const q = here(DQ.questHuntTarget ? DQ.questHuntTarget() : null), a = q && !q.boss && !q.hl && DQ.areaForMonster && DQ.areaForMonster(q.id); return a && (!UI.cwArea || UI.cwArea === a.id || !(DQ.combatAreas ? DQ.combatAreas(town) : []).some(x => x.id === UI.cwArea)) ? q : null; };
/* the area open in Where to fight */
DQ.combatArea = () => { const areas = DQ.combatAreas ? DQ.combatAreas(S().town) : (D.AREAS || {})[S().town] || [], p = DQ.combatPick(), a = p && DQ.areaForMonster && DQ.areaForMonster(p.id); return areas.find(x => x.id === UI.cwArea) || areas.find(x => a && x.id === a.id) || areas.find(x => x.id === (S().hunt || {}).area) || areas[0] || null; };
DQ.combatFocus = () => { const p = DQ.combatPick(); if (p) return p; const a = DQ.combatArea(), first = a && a.monsters[0] && D.MON[a.monsters[0].id]; if (first) return first;
  const mons = D.MONLIST.filter(m => m.town === S().town); return mons.find(m => !m.boss && !m.hl) || mons[0]; };
/* Danger is a labelled judgement, not a colour legend: from the level gap, with the words always shown. */
DQ.dangerOf = m => { const d = m.cl - DQ.combatLvl(); return d <= 3 ? { key: 'easy', label: 'Low danger', why: `level ${m.cl}, you are combat ${DQ.combatLvl()}` } : d <= 14 ? { key: 'fair', label: 'Moderate danger', why: `level ${m.cl} is above your combat ${DQ.combatLvl()}` } : { key: 'hard', label: 'High danger', why: `level ${m.cl} is far above your combat ${DQ.combatLvl()}` }; };
UI.V.combat = () => {
  const town = S().town, mons = D.MONLIST.filter(m => m.town === town), boss = mons.find(m => m.boss);
  const f = DQ.act && DQ.act.kind === 'fight' ? D.MON[DQ.act.id] : null, st = DQ.weaponStyle(), ps = DQ.pstats(), sty = S().style;
  const preview = DQ.combatFocus();
  const met = preview && (f || (S().beast.kills[preview.id] || 0) > 0), pname = preview ? (met ? preview.name : 'Unknown creature') : '';
  const foe = preview ? `<div class="avatar foe-guide ${preview.boss ? 'boss' : ''}" id="av-foe" style="--c:${preview.col}" data-do="guide" data-a="${preview.id}" role="button" tabindex="0" aria-label="${esc(pname)}: open its field guide" data-tip="text:${esc(pname)}. Open its field guide">${DQ.battleFoe ? DQ.battleFoe(preview,!!met) : DQ.monSprite(preview,192,met?'':'sil')}</div><div class="nm">${esc(pname)} <span class="lvchip">Lv ${preview.cl}</span></div><span class="bar hpb"><i ${f?'data-b="fhp"':'style="width:100%"'}></i></span><small class="mono" ${f?'data-b="fhptxt"':''}>${preview.hp} / ${preview.hp}</small>`
    : `<div class="avatar idle" id="av-foe" style="--c:#4a5a5e">?</div><div class="empty-foe">Choose a target to start fighting.</div>`;
  const cur = st === 'melee' && sty[st] === 'accurate' ? 'aggressive' : sty[st]; /* Melee is one skill now: the old Accurate focus reads as Offensive */
  const wname = S().equip.weapon ? D.ITEMS[S().equip.weapon].name : 'Bare hands';
  /* the weapon you actually hold, drawn at 2x (owner, 27 Nov 2026: "show the real weapon sprite in Fighting style");
     bare hands keep the style's icon */
  const weaponArt = () => { const it = S().equip.weapon && D.ITEMS[S().equip.weapon]; return it ? `<span class="ss-wart">${DQ.itemIco(it)}</span>` : ico(st === 'ranged' ? 'bow' : st === 'magic' ? 'staff' : 'sword'); };
  let bossCard = '';
  const bossDone = boss && S().towns[town] && S().towns[town].boss;
  if (boss && bossDone) {
    const big = document.documentElement.classList.contains('short') ? 128 : 192;
    bossCard = `<section class="panel bosscard boss-rematch" style="--c:${boss.col}"><div class="bc-hero"><div class="avatar boss foe-guide" data-do="guide" data-a="${boss.id}" role="button" tabindex="0" aria-label="${esc(boss.name)}: open its field guide">${DQ.monSprite(boss, big, 'bob')}</div><h2>${esc(boss.name)}</h2><p>Beaten. Fight ${esc(boss.boss?.short || boss.name)} again for loot and maybe the trophy.</p><span class="bc-req ok">✓ Defeated</span></div><div class="bc-acts">${UI.bossActs(boss)}<button class="btn primary bc-btn" data-do="act" data-a="fight" data-b="${boss.id}">${f && f.id === boss.id ? 'Retreat' : 'Rematch'}</button></div></section>`;
  } else if (boss) {
    const t = D.TOWN[town], done = S().towns[town] && S().towns[town].boss, req = boss.boss.req, ok = DQ.combatLvl() >= req, next = D.TOWNS[t.idx + 1], on = f && f.id === boss.id;
    const big = document.documentElement.classList.contains('short') ? 128 : 192;
    bossCard = `<section class="panel bosscard fancy" style="--c:${boss.col}"><div class="bc-hero"><div class="avatar boss foe-guide" style="--c:${boss.col}" data-do="guide" data-a="${boss.id}" role="button" tabindex="0" aria-label="${esc(boss.name)}: open its field guide">${DQ.monSprite(boss, big, 'bob')}</div><h2>${esc(boss.name)}</h2>
      <p>${next && !DQ.townUnlocked(next.id) ? `Beat ${esc(boss.boss?.short || boss.name)} to open the road to <b>${next.name}</b>.` : next ? `The road to <b>${next.name}</b> is already open.` : 'This is the last boss.'}</p>
      <span class="bc-req ${ok ? 'ok' : 'bad'}">${ok ? '✓' : '✗'} Combat ${req} <span class="mono">(you: ${DQ.combatLvl()})</span></span></div>
      ${UI.bossIntel(boss)}
      <div class="bc-acts">${UI.bossActs(boss)}<button class="btn ${ok ? 'primary' : ''} bc-btn" ${ok ? `data-do="act" data-a="fight" data-b="${boss.id}"` : 'disabled'}>${on ? 'Retreat' : ok ? 'Challenge' : `Combat ${req}`}</button></div><span class="progw"><i data-prog="fight:${boss.id}"></i></span></section>`;
  }
  /* Your fighter: combat level, weapon and every combat skill exactly once, each beside what it does for you now
     and the button that makes your fights train it. */
  const trainBtn = (value, label) => `<button type="button" class="choice-button ftr-train ${cur === value ? 'on' : ''}" data-do="style" data-a="${st}" data-b="${value}" aria-pressed="${cur === value}">${cur === value ? 'Training' : 'Train'}<small>${label}</small></button>`;
  const trainFor = { melee: st === 'melee' ? trainBtn('aggressive', 'Offensive') : '', defence: '', ranged: st === 'ranged' ? trainBtn('offense', 'Offensive') : '', magic: st === 'magic' ? trainBtn('offense', 'Offensive') : '' };
  const offStyle = k => st !== k ? `<em>${k === 'ranged' ? 'With a bow, crossbow or knives' : k === 'magic' ? 'With runes, beside any weapon' : 'With a melee weapon'}</em>` : '';
  const does = {
    melee: `Hit chance and damage${st === 'melee' ? `, max hit <b class="mono">${ps.max}</b>` : ''}${offStyle('melee')}`,
    defence: `Turns blows aside, armour blocks <b class="mono">${Math.round(ps.red * 100)}%</b> of damage`, hitpoints: `Health <b class="mono" data-b="hptxt"></b>`,
    ranged: `Hit chance and damage${st === 'ranged' ? `, max hit <b class="mono">${ps.max}</b>` : ''}${offStyle('ranged')}`, magic: `Spell hit and accuracy${st === 'magic' ? `, max hit <b class="mono">${ps.max}</b>` : ''}${offStyle('magic')}`
  };
  const lockedStyles = ['ranged', 'magic'].filter(k => !DQ.skillUnlocked(k));
  const rows = ['melee', 'defence', 'hitpoints', 'ranged', 'magic'].filter(k => !lockedStyles.includes(k)).map(k => `<div class="ftr-row ${k === 'melee' && st !== 'melee' || (k === 'ranged' || k === 'magic') && st !== k ? 'idle' : ''}" style="--c:${D.SK[k].col}"><button class="ftr-skill" data-do="go" data-a="${D.SK[k].page}" data-tip="skill:${k}">${ico(k)}<span><b>${D.SK[k].name} <span class="mono" data-b="lvl:${k}"></span></b><span class="bar"><i data-b="xpbar:${k}"></i></span></span></button><span class="ftr-does">${does[k]}</span>${trainFor[k] || '<span></span>'}</div>`).join('');
  const lockNote = lockedStyles.length ? `<p class="style-note">${ico('lock')}<span>${lockedStyles.map(k => `<b>${D.SK[k].name}</b> is another fighting style (${k === 'ranged' ? 'bows, crossbows and knives' : 'staves, wands and spells'}). ${esc(DQ.skillTeacher ? DQ.skillTeacher(k) : DQ.unlockHow(k))}.`).join(' ')}</span></p>` : '';
  const fighter = `<section class="panel fighter"><div class="ftr-head"><div class="cl-num" data-tip="text:Combat level comes from Attack, Defence and Health"><span class="k">Combat level</span><b class="mono" data-b="combat"></b></div>
    <div class="cl-prog"><div class="cl-prog-top"><b>Next level</b><small class="mono" data-b="combatnext"></small></div><span class="bar"><i data-b="combatbar"></i></span><small data-b="combatroute"></small><small class="cl-boost" data-b="combatboost"></small></div></div>
    <div class="ftr-weapon">${weaponArt()}<div><div class="ftr-wname"><b>${esc(wname)}</b> <span class="tag">${st}</span></div>${UI.weaponLine()}${(t => t ? `<small class="dim">Speed: ${esc(t)}</small>` : '')(DQ.combatSpeedText().split(', ').slice(1).join(', '))}${st === 'ranged' ? `<div class="sm dim">Ammo: <span data-b="ammo"></span></div>` : ''}${DQ.spellOn() && DQ.spellKnown() ? `<div class="sm dim">Spell: <b>${DQ.spellKnown().name}</b>, Runes: <span class="mono" data-b="runes"></span></div>` : ''}</div></div>
    <div class="ftr-rows" role="group" aria-label="Combat skills and training focus">${rows}</div>${lockNote}</section>`;
  const choices = mons.map(m => ({ id: m.id, name: m.name, artKind: 'creature', caption: `Level ${m.cl}${m.boss ? ', boss' : ''}`, blocked: !!m.boss && DQ.combatLvl() < m.boss.req, locked: !!m.boss && DQ.combatLvl() < m.boss.req, reason: m.boss ? `Combat level ${m.boss.req} required` : '', info: `<p>Level ${m.cl}, ${m.hp} health${m.boss ? ', boss' : ''}. Your food heals ${fmt(DQ.foods().reduce((n, id) => n + DQ.have(id) * D.ITEMS[id].heal, 0))} health in all.</p>` }));
  const controls = UI.areaPanel ? UI.areaPanel(town) : UI.taskPanel('combat', 'Combat', 'fight', choices, 'Fight');
  const battle = `<section class="panel arena encounter-arena" style="--landscape:url('${DQ.sceneUrl ? DQ.sceneUrl(town) : ''}');background-image:linear-gradient(color-mix(in srgb,var(--panel) 45%,transparent),color-mix(in srgb,var(--panel) 70%,transparent)),var(--landscape)"><div class="side"><div class="splats" id="sp-you"></div><div class="avatar you" id="av-you">${DQ.battleHero ? DQ.battleHero() : `<img class="px encounter-hero" src="${DQ.heroFigureUrl(S().look)}" width="144" height="204" alt="Your equipped hero">`}</div><div class="nm">${esc(S().name)} <span class="lvchip you">Combat ${DQ.combatLvl()}</span></div><span class="bar hpb"><i data-b="hpbar"></i></span><small class="mono" data-b="hptxt"></small></div>
      <div class="mid"><span class="vs">vs</span>${f ? `<span class="bar prog" aria-label="Next attack" style="--c:var(--brass)"><i data-prog="fight:${f.id}"></i></span>` : `<small class="dim">Preview</small>`}</div>
      <div class="side"><div class="splats" id="sp-foe"></div>${foe}</div></section>`;
  const supplies = `<section class="panel combat-supplies"><div class="phead"><h2>Food</h2><button class="tog ${S().settings.autoEat ? 'on' : ''}" data-do="autoeat"><span class="sw"></span>Auto-eat ${S().settings.autoEat ? 'on' : 'off'}</button></div><div class="chips" id="foodbox">${UI.foodChips()}</div><div class="eat-step" role="group" aria-label="Eat below this health"><span>Eat below</span><button type="button" class="btn sm" data-do="eatstep" data-a="-10" aria-label="Eat at lower health" ${S().settings.eatAt <= 30 ? 'disabled' : ''}>−</button><output class="mono" aria-live="polite">${S().settings.eatAt}% health</output><button type="button" class="btn sm" data-do="eatstep" data-a="10" aria-label="Eat at higher health" ${S().settings.eatAt >= 70 ? 'disabled' : ''}>+</button></div></section>`;
  /* Left: you (the arena, your fighter, abilities, food). Right: the fight (where to hunt, the chosen foe, the boss, loot). */
  const area = preview && !preview.boss && DQ.areaForMonster ? DQ.areaForMonster(preview.id) : null, hunting = DQ.act && DQ.act.kind === 'fight';
  const arenaCtl = `<div class="arena-ctl">${hunting ? `<span>${f ? `Fighting <b>${esc(f.name)}</b>${DQ.act.area && D.AREAS ? ` in ${esc((Object.values(D.AREAS).flat().find(x => x.id === DQ.act.area) || {}).name || '')}` : ''}` : 'Fighting'}</span><button class="btn" data-do="stop">Retreat</button>` : area ? `<span>Selected: <b>${esc(pname)}</b>, found in ${esc(area.name)}</span><button class="btn primary" data-do="huntarea" data-a="${area.id}">Explore ${esc(area.name)}</button>` : preview && preview.boss ? `<span>Selected: <b>${esc(preview.name)}</b></span>` : ''}</div>`;
  /* Fighting style, always beside the fight: the weapon decides melee, ranged or magic; these buttons choose what your
     fights train. The same buttons also sit in the full fighter panel below. */
  const styleSk = { accurate: 'melee', aggressive: 'melee', defensive: 'defence', offense: st };
  const styleBtns = (st === 'melee' ? ['aggressive'] : ['offense']).map(v => {
    const skill = styleSk[v], paired = v === 'defensive' && st !== 'melee';
    const label = D.SK[skill].name; /* one skill per weapon now: nothing to choose, so it reads as the skill, not an order */
    return `<button type="button" class="choice-button ss-btn ${cur === v ? 'on' : ''}" data-do="style" data-a="${st}" data-b="${v}" aria-pressed="${cur === v}" data-tip="text:${esc(paired ? label + ' and ' + D.SK[st].name : label)}">
      ${ico(skill)}<span class="ss-copy"><span class="ss-title">${esc(label)}</span><small>Lv <b class="mono" data-b="lvl:${skill}"></b>${paired ? ' + ' + D.SK[st].name : ''}</small>${v !== 'defensive' && DQ.catchUp && DQ.catchUp(skill) > 1 ? '<em class="ss-fast" data-tip="text:3× XP until this style nears your best one">Catch-up XP</em>' : ''}<span class="bar ss-xp"><i data-b="xpbar:${skill}"></i></span></span></button>`;
  }).join('');
  /* the combat skills live on the style buttons (level and progress), with Health, which every fight trains, and the
     combat level beside them; the level opens the details */
  const styleExtra = `<span class="ss-hp" data-tip="skill:hitpoints">${ico('hitpoints')}<span>Health<small>Every fight <b class="mono" data-b="lvl:hitpoints"></b></small><span class="bar ss-xp"><i data-b="xpbar:hitpoints"></i></span></span></span><button class="ss-cl" data-do="combatmore" data-a="skills" data-tip="text:Combat level breakdown">${ico('attack')}<span>Combat <b class="mono" data-b="combat"></b><small>Details</small></span></button>`;
  const styleStrip = `<div class="style-strip panel" role="group" aria-label="Fighting style"><button class="ss-weapon" data-do="go" data-a="character" data-tip="text:A blade trains Melee, a bow Ranged and a staff Magic">${weaponArt()}<span><b>${esc(wname)}</b><small>Change</small></span></button><div class="ss-train"><span class="k">Train</span>${styleBtns}${styleExtra}</div></div>`;
  /* Three columns at 1920 wide: the fight (fixed) with you beneath it, the creatures to fight, then preparation, boss and loot. */
  return `<div class="combat-dashboard"><div class="combat-live">${battle}${arenaCtl}${styleStrip}<div class="combat-col">${fighter}${UI.abilityPanel()}${supplies}</div></div><div class="combat-targets">${controls}</div><div class="combat-side"><!--battle-brief-->${bossDone ? '' : bossCard}${UI.lootPanel()}${bossDone ? bossCard : ''}</div></div>`;
};
UI.tile = (sk, i = 0) => {
  const s = D.SK[sk], locked = !DQ.skillUnlocked(sk);
  return `<button class="tile ${locked ? 'locked' : ''}" data-skill="${sk}" style="--c:${s.col};--i:${i}" data-do="go" data-a="${s.page}" data-tip="skill:${sk}"><span class="t-ic">${ico(locked ? 'lock' : sk)}</span>${locked ? `<span class="t-lv mono sm">${s.actionReq ? 'Actions' : s.quest ? '★ Quest' : 'Lv ' + s.unlock}</span>` : `<span class="t-lv mono" data-b="lvl:${sk}"></span>`}<span class="t-nm">${s.name}</span><span class="bar"><i ${locked ? '' : `data-b="xpbar:${sk}"`}></i></span><span class="t-xp mono">${locked ? esc(DQ.unlockHow(sk)) : ''}<span ${locked ? '' : `data-b="toNext:${sk}"`}></span></span></button>`;
};

UI.renderLog = () => {
  const el = $('#loglist'); if (!el) return;
  el.innerHTML = S().log.slice(0, 14).map(l => { const d = new Date(l.t); return `<li class="${esc(l.k || '')}"><time>${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}</time><span>${esc(l.m)}</span></li>`; }).join('') || `<li class="log-empty">${UI.emptyState('inkpot', 'Nothing yet.', 'What you do gets written down here.', 'sm')}</li>`;
};
UI.chart = () => {
  /* the chart is drawn at its container's own width so its labels keep their size (a fixed 600-wide viewBox blew
     them up to ~30px on a wide Activity page) */
  const cw = ($('#chart') && $('#chart').clientWidth) || 600, W = Math.max(300, Math.min(2400, Math.round(cw))), H = 150, L = 36, T = 8, bw = (W - L) / 60, bk = DQ.hist.slice(-60), off = 60 - bk.length;
  const sums = bk.map(b => Object.values(b).reduce((a, v) => a + v, 0)), top = Math.max(50, Math.ceil(Math.max(50, ...sums) / 50) * 50), ph = H - T - 16;
  let g = '', bars = '';
  for (let i = 0; i <= 2; i++) { const y = T + ph - ph * i / 2; g += `<line class="gl" x1="${L}" x2="${W}" y1="${y}" y2="${y}"/><text x="${L - 6}" y="${y + 3}" text-anchor="end">${DQ.fmtK(top * i / 2)}</text>`; }
  bk.forEach((b, i) => { let y = T + ph; D.SKILLS.forEach(k => { const v = b[k.id]; if (!v) return; const h = v / top * ph; y -= h; bars += `<rect x="${(L + (off + i) * bw + 1).toFixed(1)}" y="${y.toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${h.toFixed(1)}" rx="1.5" fill="${k.col}"/>`; }); });
  const tot = bk.reduce((a, b) => a + Object.values(b).reduce((x, v) => x + v, 0), 0), secs = Math.max(30, Math.min(300, bk.length * 5));
  const c = $('#chart'), sig = bk.length + ':' + sums.join(',') + ':' + top + ':' + W;
  if (c && !(c.firstChild && (c.dataset.sig === sig || Date.now() - (+c.dataset.at || 0) < 6000))) { c.dataset.at = Date.now(); c.dataset.sig = sig; c.innerHTML = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Experience gained over the last five minutes">${g}${bars}<text x="${L}" y="${H - 2}">5 min ago</text><text x="${W}" y="${H - 2}" text-anchor="end">now</text></svg>`; }
  const xph = $('#xph'); if (xph) UI.set(xph, `${DQ.fmt(tot / secs * 3600)} XP / hr`);
};
})();

(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, S = () => DQ.S, { ico, fmt } = DQ;
UI.petBadge = () => { const p = S().pets.active && D.PET[S().pets.active]; return p ? `<button class="hud-pet" data-do="petpet" data-tip="text:${p.name} the ${p.kind.toLowerCase()}. ${p.text}.">${DQ.petSprite(p, 34, 'bob')}</button>` : ''; };
})();
