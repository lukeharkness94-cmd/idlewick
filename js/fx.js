/* Idlewick: visual effects, notifications, tooltips and modals. */
(() => {
const DQ = window.DQ, { $, $$, ico, esc } = DQ;
const reduceOS = matchMedia('(prefers-reduced-motion: reduce)').matches;
const calm = () => reduceOS || DQ.S.settings.reduceFx;
let fxEl, cv, cx, parts = [], running = false, notesEl, particleTime=0;

DQ.fxInit = () => {
  fxEl = $('#fx'); cv = $('#confetti'); cx = cv.getContext('2d'); notesEl = $('#notes');
  const fit = () => { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; };
  fit(); addEventListener('resize', fit);
  document.addEventListener('pointerdown', e => {
    if (calm() || e.button) return;
    const inter = e.target.closest('button,[data-do],a,.slot');
    // Pointer coordinates are viewport pixels; the effects layer inherits the UI zoom.
    ripple(DQ.toPage(e.clientX), DQ.toPage(e.clientY), !!inter);
    if (inter && !inter.closest('.rail,.hud')) DQ.sfx('click');
  }, { passive: true });
  initTips();
};

/* ---------- click ripple ---------- */
function ring(x, y, size, dur, delay, col, bw) {
  const d = document.createElement('div'); d.className = 'tap-fx tap-ring';
  d.style.cssText = `position:absolute;box-sizing:border-box;left:${x}px;top:${y}px;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;border-radius:50%;border:${bw}px solid ${col}`;
  fxEl.appendChild(d);
  const a = d.animate([{ transform: 'scale(.1)', opacity: .9 }, { transform: 'scale(1)', opacity: 0 }], { duration: dur, delay, easing: 'cubic-bezier(.2,.45,.35,1)', fill: 'both' });
  a.onfinish = () => d.remove();
}
function ripple(x, y, big) {
  ring(x, y, big ? 96 : 56, 380, 0, '#d8a64a', 2);
  ring(x, y, big ? 58 : 32, 320, 35, '#f3d58a', 1.5);
  if (!big) return;
  for (let i = 0; i < 4; i++) {
    const s = document.createElement('div'), sz = 3 + Math.random() * 3;
    s.className = 'tap-fx tap-spark';
    s.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${sz}px;height:${sz}px;margin:${-sz / 2}px;background:${i % 3 ? '#f3d58a' : '#d8a64a'};transform:rotate(45deg)`;
    fxEl.appendChild(s);
    const ang = i / 4 * 6.283 + Math.random() * .6, dist = 26 + Math.random() * 36;
    const a = s.animate([{ transform: 'translate(0,0) rotate(45deg) scale(1)', opacity: 1 }, { transform: `translate(${Math.cos(ang) * dist}px,${Math.sin(ang) * dist + 8}px) rotate(200deg) scale(0)`, opacity: 0 }], { duration: 360 + Math.random() * 80, easing: 'cubic-bezier(.2,.45,.35,1)', fill: 'both' });
    a.onfinish = () => s.remove();
  }
}

/* ---------- floating text ---------- */
DQ.floatAt = (el, html, col) => {
  if (DQ.sim.on || document.hidden || !el || !fxEl) return;
  const r = el.getBoundingClientRect(); if (!r.width && !r.height) return;
  const f = document.createElement('div'); f.className = 'fl'; f.style.setProperty('--c', col || '#f3d58a');
  f.style.left = DQ.toPage(r.left + r.width / 2 + (Math.random() - .5) * Math.min(70, r.width * .5)) + 'px';
  /* over a fighter (the foe or the hero on the stage) it starts above the sprite and rises away from it, so the text never
     covers the creature (Part C Task 24 A); elsewhere it starts inside the element as before */
  const fighter = el.id === 'av-foe' || el.id === 'av-hero' || el.closest?.('.side');
  if (fighter) { f.classList.add('over-fighter'); f.style.left = DQ.toPage(r.left + r.width / 2) + 'px'; }
  /* floats over a fighter stack upward: a new one starts a line above the highest still in the air, wherever it has
     risen to, so "+2 XP" never lands on "Defeated" (visual sweep, 7 Dec 2026) */
  let top = fighter ? r.top - 30 : r.top + Math.min(r.height / 2, 36);
  if (fighter) fxEl.querySelectorAll('.fl.over-fighter').forEach(o => { const b = o.getBoundingClientRect(); if (b.height && b.top < top && b.bottom > top - b.height) top = b.top - 2; }); /* drawn translated up by its own height */
  f.style.top = DQ.toPage(top) + 'px';
  f.innerHTML = html; fxEl.appendChild(f); f.addEventListener('animationend', () => f.remove());
  const live = fxEl.querySelectorAll('.fl'); if (live.length > 9) live[0].remove();
};
DQ.pulse = sel => { if (DQ.sim.on) return; $$(sel).forEach(el => { el.classList.remove('gain'); void el.offsetWidth; el.classList.add('gain'); }); };
DQ.flash = (el, cls) => { if (!el || DQ.sim.on) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

/* ---------- particles ---------- */
DQ.burstAt = (x, y, col, n = 30) => {
  if (calm() || DQ.sim.on) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, v = 1.5 + Math.random() * 5;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.5, life: 1, d: .012 + Math.random() * .014, s: 2.5 + Math.random() * 3.5, c: Math.random() < .6 ? col : '#f3d58a' });
  }
  if (!running) { running = true; particleTime=performance.now(); DQ.frame.add(loop); }
};
DQ.burstEl = (el, col, n) => { if (!el) return; const r = el.getBoundingClientRect(); DQ.burstAt(r.left + r.width / 2, r.top + r.height / 2, col, n); };
/* Exact time-based integration keeps the same motion at 60, 120 or 144 Hz. */
DQ.stepParticle = (p, ms) => {
  const frames=ms/(1000/60), rate=-Math.log(.985), drag=Math.exp(-rate*frames);
  p.x+=p.vx*(1-drag)/rate;p.vx*=drag;
  p.y+=p.vy*frames+.08*frames*frames;p.vy+=.16*frames;p.life-=p.d*frames;
};
function loop(dt0, now) { /* on the shared animation clock (util.js); returning false ends it */
  const dt=Math.max(0,Math.min(100,now-particleTime));particleTime=now;
  if(document.hidden||calm()){parts=[];running=false;cx.clearRect(0,0,innerWidth,innerHeight);return false;}
  cx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => p.life > 0);
  for (const p of parts) { DQ.stepParticle(p,dt); cx.globalAlpha = Math.max(0, p.life); cx.fillStyle = p.c; cx.fillRect(p.x, p.y, p.s, p.s * .6); }
  if (!parts.length) { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); return false; }
}

/* ---------- toast ---------- */
/* where the last button was pressed: its box and page at that moment (buttons are often redrawn by the press itself) */
const lastPress = { rect: null, at: 0, view: null, modal: false, el: null };
const press = b => { const r = b.getBoundingClientRect(); lastPress.rect = { left: r.left, top: r.top, width: r.width, height: r.height }; lastPress.at = performance.now(); lastPress.view = DQ.ui && DQ.ui.view; lastPress.modal = !!b.closest('.modal'); lastPress.el = b; };
/* a reason something could not be done sits beside the control that was pressed (owner, 18 Dec 2026, Pass 1: "Put
   recoverable errors beside their field or action ... don't rely on a floating toast for correction"): a note under
   the control (above it near the window's foot), read out at once, linked to it, and kept until the player moves on
   (a press elsewhere, Escape, a scroll or another page); the press keeps its focus */
let blockNote = null;
const dropBlock = () => { if (!blockNote) return; const { box, el } = blockNote; blockNote = null; box.remove(); if (el && el.getAttribute('aria-describedby') === 'lw-blocked') el.removeAttribute('aria-describedby'); };
const blockAt = msg => {
  const r0 = lastPress.el && lastPress.el.isConnected ? lastPress.el.getBoundingClientRect() : lastPress.rect; if (!r0 || !r0.width) return false;
  dropBlock();
  const z = DQ.toPage ? DQ.toPage : v => v, W = z(innerWidth), H = z(innerHeight), box = document.createElement('div');
  box.className = 'lw-blocked'; box.id = 'lw-blocked'; box.setAttribute('role', 'alert'); box.textContent = msg;
  const layer = document.getElementById('toastlayer') || fxEl; layer.appendChild(box);
  const w = Math.min(box.offsetWidth, W - 24), below = z(r0.top + r0.height) + 8, up = z(r0.top) - 8;
  box.style.left = Math.max(12, Math.min(W - w - 12, z(r0.left))) + 'px';
  if (below + box.offsetHeight > H - 12) { box.classList.add('up'); box.style.top = up + 'px'; } else box.style.top = below + 'px';
  const el = lastPress.el && lastPress.el.isConnected ? lastPress.el : null; if (el && !el.hasAttribute('aria-describedby')) el.setAttribute('aria-describedby', 'lw-blocked');
  const q = v => CSS.escape(String(v)), d = el && el.dataset, sel = d && d.do ? `[data-do="${q(d.do)}"]` + (d.a != null ? `[data-a="${q(d.a)}"]` : '') + (d.b != null ? `[data-b="${q(d.b)}"]` : '') : null;
  blockNote = { box, el, sel, view: DQ.ui && DQ.ui.view }; return true;
};
document.addEventListener('pointerdown', e => { if (blockNote && !blockNote.box.contains(e.target)) dropBlock(); }, true);
document.addEventListener('keydown', e => { if (blockNote && e.key === 'Escape') dropBlock(); }, true);
addEventListener('wheel', () => dropBlock(), { capture: true, passive: true });
/* a redraw replaces the pressed button: the note stays and links to its new copy; another page drops it */
const relink = () => { if (!blockNote) return; if ((DQ.ui && DQ.ui.view) !== blockNote.view) return dropBlock(); const el = blockNote.el; if (!el || el.isConnected || !blockNote.sel) return;
  const n = document.querySelector(blockNote.sel); blockNote.el = n; if (n && !n.hasAttribute('aria-describedby')) n.setAttribute('aria-describedby', 'lw-blocked'); };
DQ.on && DQ.on('ui', relink);
document.addEventListener('pointerdown', e => { const b = e.target.closest && e.target.closest('button,[role="button"],a'); if (b) press(b); }, true);
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && document.activeElement && document.activeElement.closest('button')) press(document.activeElement); }, true);
/* a field's own error, under it (Pass 1, 18 Dec 2026): the entry is kept, the field is marked and focused, typing clears it */
DQ.fieldError = (field, msg) => {
  if (!field) return; const id = (field.id || 'lw-field') + '-err'; let p = document.getElementById(id);
  if (!p) { p = document.createElement('p'); p.id = id; p.className = 'field-error'; p.setAttribute('role', 'alert'); field.insertAdjacentElement('afterend', p);
    field.addEventListener('input', () => { p.remove(); field.removeAttribute('aria-invalid'); field.removeAttribute('aria-describedby'); }, { once: true }); }
  p.textContent = msg; field.setAttribute('aria-invalid', 'true'); field.setAttribute('aria-describedby', id); if (DQ.sfx) DQ.sfx('error');
  field.focus({ preventScroll: true });
};
DQ.toast = (msg, bad) => {
  if (DQ.sim.on) return; if (bad) DQ.sfx('error');
  /* a press that could not be done: its reason beside it, not in a passing toast */
  if (bad && performance.now() - lastPress.at < 1500 && (DQ.ui && DQ.ui.view) === lastPress.view && lastPress.modal === !!document.querySelector('.modal') && blockAt(msg)) return;
  const t = document.createElement('div'); t.className = 'toast' + (bad ? ' bad' : ''); t.textContent = msg;
  /* beside the button just pressed (within the last second and a half), otherwise at the bottom of the window */
  const layer = document.getElementById('toastlayer') || fxEl, r = lastPress.rect, near = r && performance.now() - lastPress.at < 1500 && (DQ.ui && DQ.ui.view) === lastPress.view && lastPress.modal === !!document.querySelector('.modal');
  if (near) { const z = DQ.toPage ? DQ.toPage : v => v; if (r.width) { t.classList.add('at-btn'); const W = z(innerWidth); t.style.left = Math.min(W - 180, Math.max(180, z(r.left + r.width / 2))) + 'px'; t.style.top = Math.max(60, z(r.top) - 8) + 'px'; } }
  $$('.toast').forEach(x => x.remove()); layer.appendChild(t); setTimeout(() => t.remove(), 2600);
};

/* Routine progress stays in the interface and recent activity.
   Unlocks, interruptions and boss victories receive a corner card. */
/* Live notes (Part C Task 21): one on screen at a time (the existing rise-from-the-bottom design), at most two more
   waiting (three in any burst), the rest go straight to the bell; every note leaves after NOTE_TTL, whatever its kind;
   and none overlays the Combat page during a fight (its Food and ability panels sit where notes rise). */
const queue = [], MAX_NOW = 1, MAX_WAIT = 2, NOTE_TTL = 6000;
DQ.NOTE_TTL = NOTE_TTL;
const inFight = () => DQ.ui && DQ.ui.view === 'combat' && DQ.act && DQ.act.kind === 'fight';
const live = () => $$('.note', notesEl).filter(n => !n.classList.contains('out'));
const nowLive = () => live().length;
DQ.noteLog = [];
DQ.unreadNotes = 0;
/* There is no activity digest (owner, 4 Dec 2026): nothing is batched into a summary. Items you gain fly to the
   backpack and are not listed anywhere. The bell is the history of every note, not a digest.
   One notification hierarchy (owner, 7 Dec 2026: "Big moments get full pop-ups; everyday things get small side toasts;
   never a notification bar"). Every note has exactly one tier, the first row of DQ.NOTE_TIERS that matches its key:
   big    the closed list: a skill or a system opens (a Stage 2 system arrives with its level), a road or town opens, a
          boss is beaten, a main or town-closing quest is finished, a legend or rare find, a companion gained, the first
          time you meet a system (the field guide's first entry); one full-screen moment at a time (js/new_moment.js)
   toast  everyday news: a small note at the side under the live-note limits (one on screen, three a burst)
   log    the bell only
   A note with no matching key goes by its kind (NOTE_KIND). tests/note-tiers.cjs checks every DQ.notify call site. */
const BIG = 'big', TOAST = 'toast', LOG = 'log';
const T_ = (tier, re, ribbon) => ({ tier, re, ribbon: ribbon || null });
DQ.NOTE_TIERS = [
  /* big: the closed list */
  T_(BIG, /^unlock:/, 'New skill'),
  T_(BIG, /^feature:guide-first$/, 'Field guide'),
  T_(TOAST, /^feature:discovery-/),
  /* Ordinary catalogue unlocks are small notices, even on their own skill page. */
  T_(TOAST, /^feature:[^:]+:\d+:/),
  /* full-screen moments are for new skills and roads (owner, 19 Dec 2026, polish sweep): these features are toasts */
  T_(TOAST, /^(feature:(house|hirelings|tower)|plan)$/),
  T_(BIG, /^(feature:|plan$)/, 'New feature'),
  T_(BIG, /^(boss:|grand:)/, 'The road is open'),
  /* a town's great event, three in the game (js/town_events.js); the signs before it are for the bell */
  T_(BIG, /^townevent:/, 'Big news'),
  T_(LOG, /^townsign:/),
  T_(BIG, /^(depthlegend:|dplong:)/, 'Legendary find'),
  T_(BIG, /^(unique:|depthrare1:)/, 'Rare find'),
  T_(BIG, /^(capture:|pet:)/, 'New companion'),
  T_(BIG, /^questmaster$/, 'Every quest done'),
  T_(BIG, /^qd:cosy:/, 'Quest complete'),
  T_(BIG, /^(lvlsys|sysopen):/, 'Something new'),
  /* toast: everyday news */
  T_(TOAST, /^(lvl:|adv$|perk:|mastery$|creature:)/),
  T_(TOAST, /^(qr:|qo:|qnew$|qd:|qtw:|mq:|project:|house$|warrant:|orders:|made:)/),
  /* a stopped task says why on the Now card, with a restart (owner, 19 Dec 2026, polish sweep); the bell keeps it */
  T_(LOG, /^stopped$/),
  T_(TOAST, /^(mini:|death$|qskip$|unpaid$|firstarmour$|overflow$)/),
  T_(TOAST, /^(ach:|ach$|slayer:|wing:|guildinvite:|race:|wreck:)/),
  /* a first find of an ordinary item and every Field guide entry: the bell only, always (owner, 26 Dec 2026: "Bell
     only"); the bell shows what is in it until it is opened (js/bell_tag.js) */
  T_(LOG, /^(discovery:|research:|beast:|mast:)/),
  T_(TOAST, /^(chart:|safebp:|depthrare:|dpcross:|recipe:|tech:|egg:|folk:|letter:|relics:)/),
  T_(TOAST, /^depthevent$/),
  /* log: the bell keeps them */
  T_(LOG, /^lvlq:/),
  T_(LOG, /^(parcel:|keptoffer:|worker-done:|w:|furn:|museum$|rumour:|restock$|lure:|read:|dpbait:|dpline:|herd$|flaskout:|offline$|qnext$|taskdone$|chest$|drop:|rare:)/),
];
const NOTE_KIND = { level: TOAST, adv: TOAST, perk: TOAST, quest: TOAST, boss: TOAST, death: TOAST, warn: TOAST, ach: TOAST, folk: TOAST, discovery: TOAST, event: TOAST, unlock: TOAST, loot: LOG, info: LOG };
/* a level that opens a skill's own Stage 2 system is that system's big moment (one treatment, not a level note too) */
/* systems open one at a time (owner, 13 Dec 2026; js/depth_stages.js): a level that reaches one still waiting on the
   one before it is an ordinary level note; a signature step is a system too */
const sysIdOf = x => (x.sys && x.sys.id) || (x.kind === 'signature' && x.arg && x.arg.id) || null;
const sysOpened = o => { if (o.kind !== 'level' || !o.skill || !Number.isFinite(o.to)) return null; const R = DQ.data.DEPTH_REWARDS && DQ.data.DEPTH_REWARDS[o.skill];
  return (R || []).find(x => sysIdOf(x) && x.lvl > (o.from || 0) && x.lvl <= o.to && (!DQ.depthSysOpen || DQ.depthSysOpen(o.skill, sysIdOf(x)))) || null; };
/* a level toasts only when it opens something new or is a milestone (owner, 19 Dec 2026, polish sweep); the rest go to
   the bell, and the rail's bar still fills. A note that does not say (o.news undefined) keeps its toast. */
DQ.LEVEL_MARKS = [10, 25, 50, 75, 90, 99];
const quietLevel = o => (o.kind === 'level' || o.kind === 'adv') && o.news === false && Number.isFinite(o.to)
  && !DQ.LEVEL_MARKS.some(m => m > (o.from || 0) && m <= o.to);
const keyOf = o => { const k = o.key || ''; if (sysOpened(o)) return 'lvlsys:' + o.skill; if (quietLevel(o)) return 'lvlq:' + (o.skill || 'hero'); if (k.startsWith('qd:') && DQ.data.QM && (DQ.data.QM[k.slice(3)] || {}).cosy) return 'qd:cosy:' + k.slice(3);
  if (k.startsWith('depthrare:') && o.first) return 'depthrare1:' + k.slice(10); return k; };
DQ.noteRow = o => { const k = keyOf(o); return k ? DQ.NOTE_TIERS.find(r => r.re.test(k)) || null : null; };
DQ.noteTier = o => { const r = DQ.noteRow(o); return r ? r.tier : NOTE_KIND[o.kind] || LOG; };
/* older name, kept for callers: the same answer */
DQ.notificationTier = DQ.noteTier;
/* acting now: a toast that also lights its own page's notice when you are already there */
const urgent = o => ['death', 'warn', 'boss', 'quest'].includes(o.kind) || o.thanks || /^(qr:|qo:|qnew$|project:)/.test(o.key || '');
DQ.notificationPage = o => {
  if (o.page) return o.page;
  const k = o.key || '', D = DQ.data;
  if (k.startsWith('orders:')) return 'noticeboard';
  if (/^(q|mq:)/.test(k)) return 'quests';
  if (k.startsWith('unlock:')) return (D.SK[k.slice(7)] || {}).page || 'skillsummary';
  if (k.startsWith('lvl:')) return (D.SK[k.slice(4)] || {}).page || 'skillsummary';
  if (k.startsWith('perk:')) return (D.SK[Object.keys(D.SK).find(sk => k.startsWith('perk:' + sk))] || {}).page || 'skillsummary';
  if (k === 'adv') return 'skillsummary';
  if (k.startsWith('ach') || k === 'mastery') return 'achievements';
  if (/^(beast:|research:|pet:|bond$)/.test(k)) return 'bestiary';
  if (k.startsWith('tech:')) return 'research';
  if (k.startsWith('project:')) return 'projects';
  if (k === 'house' || k.startsWith('furn:')) return 'house';
  if (k.startsWith('w:') || k === 'unpaid') return 'hirelings';
  if (k === 'overflow') return 'bank';
  if (o.kind === 'loot') return 'character';
  if (o.kind === 'discovery') return 'character';
  if (o.kind === 'boss') return 'combat';
  if (o.kind === 'death') return 'combat';
  return 'overview';
};
/* Menu counts describe current decisions, never unread history. */
DQ.actionTargets = page => {
  const s = DQ.S, D = DQ.data;
  // Home and Activity are summaries/history, not duplicate quest-action menus.
  const owed=q=>!!(DQ.questPayPending&&DQ.questPayPending(q.id)),rank=q=>owed(q)?2:DQ.questState(q)==='ready'?1:0;
  if(page==='quests')return D.QUESTS.filter(q=>['new','ready'].includes(DQ.questState(q))||owed(q)).sort((a,b)=>rank(b)-rank(a)).map(q=>({page,id:q.id,kind:owed(q)?'quest-pay':DQ.questState(q)==='ready'?'quest-ready':'quest-new'}));
  // Village signals only a project you can finish now, not one you could merely add to (20 Nov, owner).
  if(page==='projects')return Object.entries(D.PROJECTS||{}).filter(([id,p])=>p.town===s.town&&!s.projects[id]&&(DQ.projectReady ? DQ.projectReady(id) : DQ.canAfford(p.cost))).map(([id])=>({page,id}));
  if(page==='farming'&&DQ.skillUnlocked('farming'))return [...s.farm.plots.map((p,i)=>DQ.plotRipe(p)?{page,id:i,kind:'crop'}:null),...s.farm.animals.map((a,i)=>a.stored>0?{page,id:i,kind:'animal'}:null)].filter(Boolean);
  if(page==='research'&&DQ.scholarOpen?.()&&DQ.researchSlots){const free=DQ.studySlotsFree();return D.TECHS.filter(t=>!DQ.techReason(t)&&DQ.techCanAfford(t)).slice(0,free).map(t=>({page,id:t.id}));}
  return [];
};
DQ.actionCount = page => DQ.actionTargets(page).length;
DQ.noticeCount = pages => [...new Set(Array.isArray(pages) ? pages : [pages])].reduce((n, page) => n + DQ.actionCount(page), 0);
DQ.markNoticesRead = page => {
  // Discard legacy unread badges; actions remain visible until resolved.
  if (DQ.S.noticeBadges) delete DQ.S.noticeBadges[page];
  $$('.note', notesEl).filter(el => el.dataset.page === page && !['unlock','level','adv'].includes(el.dataset.kind)).forEach(dismiss);
};
/* The bell keeps its newest 50 notes in the save (owner, 5 Dec 2026) as plain data (DQ.bellRecord: text, kind, key,
   time), so the history survives a reload; a restored note's button is worked out again from its key. Simulations
   never reach here and forecasts never write it. */
/* unread: it went quietly to the bell and nothing else on screen said so. An ordinary level shows on the rail's bar and a
   stopped task on the Now card, so they are kept without lighting the bell (owner, 26 Dec 2026: "I don't want a load of
   stuff to be missed": the count is only of things you could miss). */
const shownElsewhere = o => quietLevel(o) || o.key === 'stopped' || /^lvlq:/.test(o.key || '');
const fresh = e => { if (e.fresh) return; e.fresh = true; DQ.unreadNotes++; DQ.emit && DQ.emit('bell', e.o); };
/* opened: everything in it has been seen. The time is saved, so what is unread stays unread through a reload. */
DQ.readBell = () => { for (const e of DQ.noteLog) e.fresh = false; DQ.unreadNotes = 0; if (DQ.S && !DQ.forecasting) DQ.S.bellSeen = Date.now(); };
const logNote = o => {
  const silent = DQ.noteTier(o) === LOG, t = Date.now();
  let rec = null;
  if (!DQ.forecasting && DQ.S) { rec = DQ.bellRecord(o, t, silent); if (rec) { const B = Array.isArray(DQ.S.bell) ? DQ.S.bell : (DQ.S.bell = []); B.unshift(rec); if (B.length > DQ.BELL_CAP) B.length = DQ.BELL_CAP; } }
  const e = { t, o, silent, rec }; DQ.noteLog.unshift(e);
  if (DQ.noteLog.length > 150) DQ.noteLog.pop();
  if (silent && !shownElsewhere(o)) fresh(e);
};
/* went quietly to the bell because of what was on screen (a fight, a hidden window, a full queue): this session's bell
   shows it quiet, but the save keeps only the note's own tier, so the save never depends on the presentation */
const markSilent = (o, seen) => { const e = DQ.noteLog.find(x => x.o === o); if (e && !e.silent) { e.silent = true; if (!seen) fresh(e); } };
/* after a load or an import: the bell shows the hero's saved history */
DQ.restoreBell = () => {
  DQ.noteLog.length = 0; DQ.unreadNotes = 0;
  for (const rec of (DQ.S && Array.isArray(DQ.S.bell) ? DQ.S.bell : [])) DQ.noteLog.push({ t: rec.t, o: { kind: rec.kind, key: rec.key, icon: rec.icon, col: rec.col || undefined, title: rec.title, text: rec.text }, silent: rec.silent, rec });
  const seen = DQ.S && Number.isFinite(DQ.S.bellSeen) ? DQ.S.bellSeen : Infinity;
  for (const e of DQ.noteLog) if (e.silent && e.t > seen && !shownElsewhere(e.o)) { e.fresh = true; DQ.unreadNotes++; }
};
{ const load0 = DQ.load, import0 = DQ.importSave;
  if (load0) DQ.load = (...a) => { const ok = load0(...a); if (ok) DQ.restoreBell(); return ok; };
  if (import0) DQ.importSave = (...a) => { const ok = import0(...a); if (ok) DQ.restoreBell(); return ok; }; }
/* kept as no-ops for older callers: gained items are not listed (they fly to the backpack) */
DQ.noteItemGain = () => {};
let openingReveals = 0, revealHero;
/* New skills and first-time features (the museum, the field guide, ...) open their celebration pop-up again by default
   (owner, 26 Nov 2026: "the pop up for unlocking new skills is gone, also the first time I experience something is gone");
   only an explicit Off in Settings stops them. Automated browsers skip them unless a test asks (as the opening does). */
/* a stored false counts only when the player switched it off themselves (settings.unlockRevealsChosen); Part B saves
   stored false by default and get the pop-ups back */
DQ.unlockRevealsOn = () => { const s = DQ.S.settings, v = s.unlockReveals === false && !s.unlockRevealsChosen ? undefined : s.unlockReveals; return v === true || (v == null && (!navigator.webdriver || localStorage.getItem('idlewick.reveals') === '1')); };
DQ.allowAutomaticReveal = () => {
  if (modalEl || document.querySelector('#intro,.quest-reveal,.unlock-moment,.chest-moment') || document.hidden) return false;
  /* not over a fight you are watching (27 Nov 2026 audit: "Task planning unlocked" covered a boss); the bell keeps it */
  if (DQ.act && DQ.act.kind === 'fight' && DQ.ui && DQ.ui.view === 'combat') return false;
  if (revealHero !== DQ.S) { revealHero = DQ.S; openingReveals = 0; }
  if ((DQ.S.playtime || 0) >= 5 * 60000) return true;
  if (openingReveals >= 3) return false;
  openingReveals++;
  return true;
};
/* a new skill or feature is a full-screen moment (js/new_moment.js, owner 6 Dec 2026: "I want new skill unlocks to be a
   big thing"); the old dialog stays only as a fallback */
const showUnlockDialog = (o, boss) => {
  const id = (o.key || '').slice(7), sk = DQ.data.SK[id];
  const art = (sk && DQ.artImage('skill', id, 96, '', sk.name)) || ico(o.icon || 'star');
  const action = inferActions(o)[0];
  DQ.modal({ title: o.title, wide: true, body: `<div class="level-reveal lr-v2 lr-unlock" style="--c:${o.col || '#d8a64a'}"><div class="lr-stage"><span class="lr-glow" aria-hidden="true"></span><div class="level-emblem">${art}</div></div><p>${esc(o.text || '')}</p></div>`,
    actions: [...(action ? [{ ...action, primary: true, fn: () => { DQ.closeModal(); action.fn(); } }] : []), { label: 'Later' }] });
  if (boss) bossDialog = true;
  DQ.sfx('unlock');
};
/* unlocks never drop (owner, 6 Dec 2026: "when I unlock a new skill, it doesn't pop up"): one that can't show yet waits
   here, one moment at a time, and shows as soon as nothing is in the way */
// Classify once at the time of earning it. A queued notice keeps its destination.
const unlockPage = o => {
  const key = o.key || '';
  const sk = o.skill || (key.startsWith('unlock:') && key.slice(7));
  if (!sk || !(/^unlock:|^sysopen:|^feature:/.test(key) || sysOpened(o))) return '';
  return o.page || DQ.data.SK[sk]?.page || '';
};
const onSkill = page => DQ.ui.view === page ||
  (DQ.ui.view === 'combat' && ['melee', 'ranged', 'magic'].includes(page)) ||
  (page === 'combat' && ['melee', 'ranged', 'magic', 'tower'].includes(DQ.ui.view));
const pendingUnlocks = []; let unlockTimer = 0, pendingHero = null;
/* systems waiting for their page: kept in memory for this hero (the dot is saved; a reload keeps the dot only) */
const waiting = []; let waitHero = null;
const ackShown = o => { if (DQ.ackUnlock) { if (o.key) DQ.ackUnlock(o.key); if (o.sysKey) DQ.ackUnlock(o.sysKey); } };
const waitForPage = (o, page) => { if (waitHero !== DQ.S) { waitHero = DQ.S; waiting.length = 0; } DQ.markNewUnlock?.({ ...o, page });
  const i = waiting.findIndex(w => w.o.key === o.key); if (i >= 0) waiting.splice(i, 1); waiting.push({ o, page }); };
const arrive = () => { if (waitHero !== DQ.S || !waiting.length || !DQ.ui) return;
  for (const w of waiting.slice()) if (onSkill(w.page)) { waiting.splice(waiting.indexOf(w), 1); ackShown(w.o); showUnlock({ ...w.o, localUnlock: true }); } };
DQ.waitingUnlocks = () => waitHero === DQ.S ? waiting.map(w => w.o.key) : [];
addEventListener('load', () => { const r0 = DQ.ui && DQ.ui.render; if (!r0) return; DQ.ui.render = (...a) => { const r = r0(...a); setTimeout(arrive, 0); return r; }; });
/* a new skill never waits (owner, 27 Dec 2026: "this should pop up straight away"): not for its page, not for the gap, not for
   the fight on screen; only for a pop-up already open */
const newSkill = o => /^unlock:/.test(o.key || '');
const unlockBlocked = o => !!(modalEl || document.querySelector('#intro,.quest-reveal,body>.modal') || document.hidden || (DQ.unlockMomentOpen && DQ.unlockMomentOpen())
  || (!o.localUnlock && !newSkill(o) && DQ.act && DQ.act.kind === 'fight' && DQ.ui && DQ.ui.view === 'combat') || (!o.localUnlock && DQ.ui && DQ.ui.view === 'combat' && (DQ.ui.stageOutroUntil || 0) > performance.now()) || !DQ.started);
/* moments that land together are spaced out (owner, 19 Dec 2026, polish sweep): an unlock moment waits until
   DQ.MOMENT_GAP_MS after the last one began. A road (a boss beaten, a grand opening) and a moment you walked to (its
   page) never wait; they still count as the last moment. Automated browsers use no gap unless
   localStorage['idlewick.momentGap'] = '1'. */
DQ.MOMENT_GAP_MS = 180000;
const gapMs = () => navigator.webdriver && localStorage.getItem('idlewick.momentGap') !== '1' ? 0 : DQ.MOMENT_GAP_MS;
const noGap = o => !!o.localUnlock || newSkill(o) || /^(boss:|grand:)/.test(o.key || '');
let lastMoment = -Infinity;
DQ.momentWait = () => Math.max(0, lastMoment + gapMs() - performance.now());
const pumpUnlocks = () => {
  unlockTimer = 0; if (pendingHero !== DQ.S) { pendingUnlocks.length = 0; return; }
  if (!pendingUnlocks.length) return;
  /* a road or a moment you walked to goes ahead of unlocks still waiting out the gap */
  const j = pendingUnlocks.findIndex(noGap); if (j > 0) pendingUnlocks.unshift(...pendingUnlocks.splice(j, 1));
  if (unlockBlocked(pendingUnlocks[0])) { unlockTimer = setTimeout(pumpUnlocks, 1200); return; }
  const wait = noGap(pendingUnlocks[0]) ? 0 : DQ.momentWait();
  if (wait > 0) { unlockTimer = setTimeout(pumpUnlocks, Math.min(wait + 50, 30000)); return; }
  lastMoment = performance.now();
  const o = pendingUnlocks.shift(), action = inferActions(o)[0], boss = /^boss:/.test(o.key || '');
  const shown = DQ.unlockMoment ? DQ.unlockMoment(o, action, () => { if (boss && DQ.releaseBossHold) DQ.releaseBossHold(); if (pendingUnlocks.length && !unlockTimer) unlockTimer = setTimeout(pumpUnlocks, 400); }) : false;
  if (!shown) { showUnlockDialog(o, boss); if (pendingUnlocks.length) unlockTimer = setTimeout(pumpUnlocks, 1200); }
};
const showUnlock = o => {
  if (pendingHero !== DQ.S) { pendingHero = DQ.S; pendingUnlocks.length = 0; lastMoment = -Infinity; }
  const i = pendingUnlocks.findIndex(q => q.key === o.key); if (i >= 0) pendingUnlocks.splice(i, 1);

  pendingUnlocks.push(o);
  if (unlockTimer) clearTimeout(unlockTimer); unlockTimer = 0; pumpUnlocks();
};
DQ.pendingUnlocks = () => pendingUnlocks.map(o => o.key);
/* one event, one treatment: notes raised together by one act (a quest hand-in that teaches a skill, levels it and
   finishes the quest) are folded. The biggest leads (a big moment, else the story scene the act opens, else the quest's
   own note, else the first toast) and the rest go quietly to the bell. */
let fold = null;
DQ.foldNotes = (fn, opts = {}) => { if (fold || DQ.sim.on) return fn(); const f = fold = { notes: [], scene: false, ...opts }; let r;
  try { r = fn(); } finally { fold = null; settleFold(f); } return r; };
DQ.foldScene = () => { if (fold) fold.scene = true; };
/* a quest hand-in is one act: the outermost claimQuest (every wrapper has loaded by the page's load event) folds its notes */
if (typeof addEventListener === 'function') addEventListener('load', () => { const c = DQ.claimQuest; if (c && !c.folded) { DQ.claimQuest = (...a) => DQ.foldNotes(() => c(...a)); DQ.claimQuest.folded = true; } });
const settleFold = f => { const L = f.notes; if (!L.length) return;
  const lead = L.find(o => DQ.noteTier(o) === BIG) || (f.scene ? null : L.find(o => o.key && o.key.startsWith('qd:')) || L.find(o => DQ.noteTier(o) === TOAST));
  for (const o of L) { if (o === lead || unlockPage(o) || o.kind === 'level' && o.skill && o.to > o.from) notify(o); else { logNote(o); markSilent(o); if (o.sound && ['quest', 'boss'].includes(o.kind) && !lead && !DQ.forecasting) DQ.sfx(o.sound); } } };
DQ.notify = o => {
  if (DQ.sim.on) { DQ.sim.notes.push(o); return; }
  if (fold) { fold.notes.push(o); return; }
  notify(o);
};
const notify = o => {
  const s = DQ.S.settings, tier = DQ.noteTier(o);
  logNote(o);
  // A single XP grant may cross several actual recipe, spot or technique unlocks.
  // Keep the level record, but give each new option its own action and reveal.
  // Build the same bell history whether or not celebrations are enabled.
  // The display preferences apply below, after the unlock has been recorded.
  if (o.kind === 'level' && o.skill && o.to > o.from && !DQ.sim.on) {
    const sk = o.skill, sd = DQ.data.SK[sk], book = DQ.unlockNews(sk);
    let announced = false;
    for (let level = o.from + 1; level <= o.to; level++) {
      for (const name of new Set(book[level] || [])) {
        if (DQ.data.DEPTH_SYSTEM_LABELS?.has(`${sk}:${level}:${name}`)) continue;
        /* the unlock list drops a batch's count ("Bronze arrows" for "Bronze arrows (12)"), so names are compared without it */
        const bare = t => String(t || '').replace(/\s*\(\d+\)$/, '');
        const recipe = DQ.data.RLIST[sk]?.find(r => r.lvl === level && r.name === name) || DQ.data.RLIST[sk]?.find(r => r.lvl === level && bare(r.name) === bare(name));
        if (recipe?.secret && !DQ.recipeUsable?.(recipe)) continue;
        const target = recipe || Object.values(DQ.data.NODE).find(n => n.skill === sk && n.lvl === level && bare(n.name) === bare(name));
        notify({ kind: 'unlock', key: 'feature:' + sk + ':' + level + ':' + name, levelReward: true, skill: sk, page: sd.page,
          icon: sk, col: sd.col, name, title: name, ribbon: 'New in ' + sd.name, text: sd.name + ', level ' + level,
          action: { label: 'Open ' + sd.name, fn: () => target && DQ.ui.focusTask ?
            DQ.ui.focusTask(sd.page, target.id, recipe?.tab || null, sk) : DQ.go(sd.page) } });
        announced = true;
      }
    }
    /* the level-up toast stays and names what opened (owner, 18 Dec 2026); the new things themselves only get a dot */
    void announced;
  }
  if (tier === LOG) return;
  /* a routine unlock (a new fish, rock or recipe) has one home: a dot on its row until it is picked (owner, 18 Dec 2026) */
  if (o.levelReward) { markSilent(o, true); return; }
  if (tier === BIG) {
    const k = o.key || '', id = k.startsWith('unlock:') ? k.slice(7) : k.startsWith('feature:') ? k.slice(8) : null;
    if (id && !o.levelReward) {
      DQ.S.seen['tutorial:' + id] = true;
      if (DQ.S.tut?.done) delete DQ.S.tut.done['lesson:' + id];
    }
    const row = DQ.noteRow(o); if (row && row.ribbon && !o.ribbon) o.ribbon = row.ribbon;
    const sys = sysOpened(o); if (sys && !o.sysName) { const id = sysIdOf(sys); o.sysName = DQ.depthSysName ? DQ.depthSysName(id) : sys.name; o.name = o.sysName; o.ribbon = `New in ${(DQ.data.SK[o.skill] || {}).name || 'your skill'}`; if (DQ.depthGuideLine) o.line = DQ.depthGuideLine(o.skill, id) || o.line; o.sysKey = 'sysopen:' + o.skill + ':' + id; DQ.markNewUnlock?.({...o, key:o.sysKey}); }
    if (s.notify && DQ.unlockRevealsOn()) {
      const page = unlockPage(o);
      /* a system opened while you are elsewhere waits for you (owner, 18 Dec 2026): a dot on its rail row, and the moment
         plays when you next open its page */
      if (page && !onSkill(page) && !newSkill(o)) { markSilent(o, true); waitForPage(o, page); }
      else { ackShown(o); showUnlock({ ...o, localUnlock: !!page }); }
    } else { markSilent(o); if (/^boss:/.test(k) && DQ.releaseBossHold) setTimeout(DQ.releaseBossHold, 0); }
    return;
  }
  if (o.popup) return;
  /* a quest or boss moment keeps its sound even when its card is not shown (on its own page, during a fight, or past the
     on-screen limit); routine notes stay quiet */
  const chime = () => { if (o.sound && ['quest', 'boss'].includes(o.kind) && !DQ.forecasting) DQ.sfx(o.sound); };
  if (DQ.ui && DQ.ui.view === DQ.notificationPage(o) && !['unlock','level','adv'].includes(o.kind)) {
    markSilent(o, urgent(o)); chime(); /* an urgent note shows in the page's own notice: seen, not unread */
    if (urgent(o) && o.key !== 'qnew') { /* the Quests page lists its new quests itself: no notice over the quest row (owner, 1 Jan 2027) */
      DQ.ui.pageNotice = { page: DQ.notificationPage(o), title: String(o.title || ''), text: String(o.text || '') };
      if (DQ.ui.renderPageNotice) DQ.ui.renderPageNotice();
    }
    return;
  }
  if (!s.notify && !o.force) { markSilent(o); return; }
  if (o.key) { $$('.note', notesEl).filter(n => n.dataset.key === o.key).forEach(n => n.remove()); const i = queue.findIndex(q => q.key === o.key); if (i >= 0) queue.splice(i, 1); }
  if (inFight()) { markSilent(o); chime(); return; }
  if (document.hidden || DQ.holdNotes || nowLive() >= MAX_NOW) { if (queue.length < MAX_WAIT) queue.push(o); else { markSilent(o); chime(); } return; }
  showNote(o);
};
/* Time away (owner, 7 Dec 2026: "no backlog of pop-ups"): everything it raised goes to the bell and Welcome Back lists
   it; afterwards at most one big moment plays, the largest by the table's order. A short gap with no Welcome Back lets
   its toasts rise as usual under the live-note limits. */
DQ.awayNotes = (notes, report) => {
  const rank = o => { const r = DQ.noteRow(o); return r ? DQ.NOTE_TIERS.indexOf(r) : 1e3; };
  const lead = notes.filter(o => DQ.noteTier(o) === BIG).sort((a, b) => rank(a) - rank(b))[0] || null;
  for (const o of notes) { if (o === lead) continue; if (report || DQ.noteTier(o) !== TOAST) { logNote(o); markSilent(o); } else notify(o); }
  if (lead) notify(lead);
  return lead;
};
/* Cards wait behind the welcome-back summary, then follow it one at a time. */
function pump() { if (document.hidden || DQ.holdNotes) return; while (queue.length && nowLive() < MAX_NOW) { const o = queue.shift(); if (!o.sideUnlock && inFight()) markSilent(o); else showNote(o); } }

const trunc = (t, n) => { t = String(t || '').replace(/<[^>]+>/g, ''); return t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t; };
/* The bell keeps routine information; actionable alerts appear in context. */
const ago = t => { const s = Math.round((Date.now() - t) / 1000); return s < 60 ? 'just now' : s < 3600 ? `${Math.round(s / 60)} min ago` : `${Math.round(s / 3600)} h ago`; };
DQ.openBell = () => {
  const L = DQ.noteLog; /* the full history: urgent notes too (owner, 7 Dec 2026) */
  /* what is new since it was last opened comes first, under its own heading */
  const news = L.filter(e => e.fresh), order = news.length ? [...news, ...L.filter(e => !e.fresh)] : L;
  const head = (e, j) => !news.length ? '' : j === 0 ? `<h3 class="bell-h">New since you last looked (${news.length})</h3>` : j === news.length ? '<h3 class="bell-h">Earlier</h3>' : '';
  const body = L.length ? `<div class="bell-list">${order.map((e, j) => { const o = e.o, i = L.indexOf(e), a = inferActions(o)[0]; return `${head(e, j)}<div class="bell-row ${e.fresh ? 'fresh' : e.silent ? 'quiet' : ''}" style="--c:${o.col || '#d8a64a'}"><span class="n-ic">${DQ.bellPic && DQ.bellPic(o) ? DQ.bellPic(o) : DQ.data.ITEMS[o.icon] ? DQ.itemIco(DQ.data.ITEMS[o.icon]) : DQ.data.SK[o.icon] && DQ.artImage ? DQ.artImage('skill', o.icon, 32, '', '') : ico(o.icon || 'star')}</span><div class="bell-t"><b>${esc(o.title)}</b>${o.text ? `<span>${esc(o.kind === 'loot' ? o.text : trunc(o.text, 190))}</span>` : ''}<small>${ago(e.t)}</small></div>${a ? `<button class="btn sm" data-i="${i}">${esc(a.label)}</button>` : ''}</div>`; }).join('')}</div>` : (DQ.ui && DQ.ui.emptyState ? DQ.ui.emptyState('inkpot', 'Nothing to write down yet.', 'Your news and finds are listed here.', 'sm') : '<p class="dim" style="margin:0">Nothing yet. Your news and finds are listed here.</p>');
  DQ.readBell();
  DQ.modal({ title: 'Recent activity', wide: true, body, actions: [{ label: 'Close', primary: true }] });
  /* the rows cascade in like a dropdown's options (owner, 18 Dec 2026; css/hearthside.css), all in by 0.12 s */
  { const list = document.querySelector('.bell-list'); if (list) { list.querySelectorAll('.bell-row').forEach((r, i) => r.style.setProperty('--dd-delay', Math.min(i * 20, 120) + 'ms')); list.classList.add('lw-dd-anim'); } }
  $$('.bell-row .btn').forEach(b => b.onclick = () => { const e = L[+b.dataset.i], a = e && inferActions(e.o)[0]; DQ.closeModal(); a && a.fn && a.fn(); });
};
/* Every notification gets somewhere to go. Explicit actions win; otherwise infer from what it is about. */
const go = (page, extra) => () => { if (extra) extra(); DQ.go(page); };
DQ.noteActions = o => inferActions(o); /* what a note's button does, for the tests */
function inferActions(o) {
  if (o.actions) return o.actions; if (o.action) return [o.action];
  const k = o.key || '', D = DQ.data, txt = (o.text || '') + ' ' + o.title;
  const skillPage = sk => D.SK[sk] ? D.SK[sk].page : 'overview';
  if (k.startsWith('unlock:')) return [{ label: `Open ${D.SK[k.slice(7)]?.name || 'skill'}`, fn: go(skillPage(k.slice(7))) }];
  if (k.startsWith('sysopen:')) { const sk = k.split(':')[1]; return [{ label: `Open ${D.SK[sk]?.name || 'skill'}`, fn: go(skillPage(sk)) }]; }
  if (/^feature:[^:]+:\d+:/.test(k)) { const [,sk,level,...title] = k.split(':'); const name = (D.UNL[sk]?.[level] || []).find(n => n === o.title || n === o.name) || title.join(':');
    const r = DQ.unlockDestination?.(sk, Number(level), name);
    return D.SK[sk] ? [{label:'Open ' + D.SK[sk].name, fn:() => { r ? r.go() : DQ.go(skillPage(sk)); }}] : []; }
  if (k.startsWith('lvl:') || k.startsWith('perk:')) { const sk = k.startsWith('lvl:') ? k.slice(4) : Object.keys(D.SK).find(s => k.startsWith('perk:' + s)); return [{ label: `Open ${D.SK[sk] ? D.SK[sk].name : 'skill'}`, fn: go(skillPage(sk)) }]; }
  if (k.startsWith('orders:')) return [{ label: 'Open Notice board', fn: go('noticeboard') }];
  if (k === 'adv') return [{ label: 'See your skills', fn: go('skillsummary') }];
  if (k.startsWith('ach')) return [{ label: 'View achievements', fn: go('achievements') }];
  if (k.startsWith('qd:') || k.startsWith('qr') || k.startsWith('q')) return [{ label: 'Open quests', fn: go('quests') }];
  if (k === 'death') return [{ label: 'Check gear', fn: go('character') }, { label: 'Combat page', fn: go('combat') }];
  if (k === 'stopped') {
    if (/arrow|rune/i.test(txt)) return [{ label: 'Go to shop', fn: go('shop') }, { label: 'Plan', fn: () => DQ.ui.openPlan() }];
    if (/food|health/i.test(txt)) return [{ label: 'Cook food', fn: go('cooking') }, { label: 'Shop', fn: go('shop') }];
    if (/material|transmute/i.test(txt)) return [{ label: 'Open bank', fn: go('bank') }, { label: 'Shop', fn: go('shop') }];
    return [{ label: 'Open plan', fn: () => DQ.ui.openPlan() }];
  }
  if (k.startsWith('rare:') || k.startsWith('drop:') || k.startsWith('discovery:') || k === 'chest' || k.startsWith('pet:')) { const id = k.split(':')[1], it = id && D.ITEMS[id]; if (!it) return [{ label: 'Open inventory', fn: go('character') }]; return [{ label: `See the ${DQ.nameOr(it.name, it.slot ? 'gear' : 'item')}`, fn: () => DQ.ui.showItem(id) }]; }
  if (k === 'overflow') return [{ label: 'Open bank', fn: go('bank') }, { label: 'Backpack', fn: go('character') }];
  if (k === 'taskdone' || k === 'qnext' || k === 'qskip' || k === 'offline') return [{ label: 'Open plan', fn: () => DQ.ui.openPlan() }];
  if (k === 'bond') return [{ label: 'Open Beastmastery', fn: go('beastmastery') }];
  if (k.startsWith('folk:')) return [{ label: 'Open People', fn: go('people') }];
  if (/^(beast|research):/.test(k)) { const id = k.split(':')[1]; return [{ label: 'Open the page', fn: () => D.MON[id] && DQ.ui.openGuide ? DQ.ui.openGuide(id) : DQ.go('bestiary') }]; }
  if (k.startsWith('mast:')) { const [, kind, ...id] = k.split(':'); return [{ label: 'Open the page', fn: () => DQ.openMast ? DQ.openMast(kind, id.join(':')) : DQ.go('bestiary') }]; }
  if (k === 'house' || k.startsWith('furn:')) return [{ label: 'Open house', fn: go('house') }];
  if (k.startsWith('w:') || k === 'unpaid') return [{ label: 'Open workers', fn: go('hirelings') }];
  if (k.startsWith('boss:')) return [{ label: 'Open map', fn: go('map') }];
  if (o.art && o.art.kind === 'item' && D.ITEMS[o.art.id]) return [{ label: `See the ${DQ.nameOr(D.ITEMS[o.art.id].name, 'item')}`, fn: () => DQ.ui.showItem(o.art.id) }];
  return [{ label: 'Open Home', fn: go('overview') }];
}
/* toasts rise at the bottom right; on Combat they rise above the tray under the stage so they never cover Food,
   Auto-eat or the boss card (polish sweep, 20 Dec 2026) */
const placeNotes = () => { if (!notesEl) return;
  const tray = DQ.ui && DQ.ui.view === 'combat' && document.querySelector('#view .combat-hud, #view .combat-food, #view .combat-supplies'), r = tray && tray.getBoundingClientRect();
  /* no glide while it is placed: it is measured from its resting place, never from halfway there (reduced motion gives
     everything a very short transition, which left it over the button on every second go) */
  notesEl.style.setProperty('transition', 'none', 'important');
  if (r && r.height) notesEl.style.setProperty('bottom', Math.round((DQ.toPage ? DQ.toPage(innerHeight - r.top) : innerHeight - r.top) + 12) + 'px', 'important');
  else notesEl.style.removeProperty('bottom');
  clearOfActions(); };
/* a toast never sits on a gold button (the shop's Buy at the bottom right): it rises above any it would cover, and stays
   where it was when there is no room above (22 Dec 2026) */
const clearOfActions = () => { const el = live()[0]; if (!el || !el.offsetHeight) return;
  const z = DQ.zoom || 1, box = notesEl.getBoundingClientRect(), high = el.offsetHeight * z, gold = $$('#view :is([data-ui-role="commit"],.shop-short)').map(b => b.getBoundingClientRect()).filter(r => r.width && r.top < innerHeight && r.right > box.left && r.left < box.right);
  let foot = box.bottom, moved = false;
  for (let i = 0; i < 6; i++) { const r = gold.find(q => q.top < foot + 8 && q.bottom > foot - high - 8); if (!r) break; foot = r.top - 12; moved = true; }
  if (moved && foot - high > innerHeight * .15) notesEl.style.setProperty('bottom', Math.round((innerHeight - foot) / z) + 'px', 'important'); };
DQ.placeNotes = () => { if (notesEl && live().length) placeNotes(); }; /* also called as a page's buttons get their roles (js/control_language.js) */
addEventListener('resize', () => placeNotes());
function showNote(o) {
  if (!notesEl) return; /* no notification area yet (before start-up, or headless tests) */
  if (DQ.ui && DQ.ui.view === DQ.notificationPage(o) && !['unlock','level','adv'].includes(o.kind)) return;
  /* a level note over its own skill's page names what opened and offers no "Open …": the row there already says New
     (owner, 18 Dec 2026, Pass 1); the bell keeps the route */
  const acts = o.kind === 'level' && DQ.ui && DQ.ui.view === DQ.notificationPage(o) ? [] : inferActions(o);
  const el = document.createElement('div'); el.className = 'note ' + (o.kind || ''); el.style.setProperty('--c', o.col || '#d8a64a'); if (o.key) el.dataset.key = o.key;
  el.setAttribute('role', 'status'); el.dataset.page = DQ.notificationPage(o); el.dataset.kind = o.kind || ''; el._notification = o;
  el.innerHTML = `<span class="n-ic">${ico(o.icon || 'star')}</span><div class="n-b"><b>${esc(o.title)}</b>${o.text ? `<span>${esc(o.text)}</span>` : ''}${acts.length ? `<span class="n-acts">${acts.map((a, i) => `<button class="n-act" data-i="${i}">${esc(a.label)}</button>`).join('')}</span>` : ''}</div><button class="n-x" aria-label="Dismiss">${ico('close')}</button><i class="n-t"></i>`;
  notesEl.appendChild(el); placeNotes();
  if (o.sideUnlock) {
    el.classList.add('skill-arrival');
    const tag = document.createElement('strong');
    tag.textContent = o.ribbon || 'Unlocked';
    el.querySelector('.n-b').prepend(tag);
  }
  const ttl = NOTE_TTL; let timer, left = ttl, started = performance.now();
  const bar = $('.n-t', el); bar.style.animationDuration = ttl + 'ms'; bar.style.animationPlayState = 'paused';
  const arm = () => { if (timer || document.hidden || el.contains(document.activeElement) || el.matches(':hover')) return; started = performance.now(); timer = setTimeout(() => dismiss(el), left); bar.style.animationPlayState = 'running'; };
  const pause = () => { if (timer) { clearTimeout(timer); timer = null; left = Math.max(0, left - (performance.now() - started)); } bar.style.animationPlayState = 'paused'; };
  el._pauseNote = pause; el._resumeNote = arm;
  el.addEventListener('mouseenter', pause); el.addEventListener('mouseleave', arm);
  el.addEventListener('focusin', pause); el.addEventListener('focusout', () => setTimeout(arm, 0)); arm();
  $('.n-x', el).onclick = () => dismiss(el);
  $$('.n-act', el).forEach(b => b.onclick = () => { dismiss(el); acts[+b.dataset.i].fn(); });
  if (o.sound !== false) DQ.sfx(o.sound || 'notify');
  if (o.burst) setTimeout(() => DQ.burstEl($('.n-ic', el), o.col || '#d8a64a', 22), 120);
  return el;
}
document.addEventListener('visibilitychange', () => {
  live().forEach(el => document.hidden ? el._pauseNote?.() : el._resumeNote?.());
  if (!document.hidden) pump();
});
/* a note already up when a fight starts on the Combat page leaves the screen (its bell entry stays) */
DQ.on && DQ.on('ui', () => { if (inFight()) live().forEach(dismiss); else if (notesEl && live().length) requestAnimationFrame(placeNotes); });
function dismiss(el) { if (!el || el.classList.contains('out')) return; el.classList.add('out'); setTimeout(() => { el.remove(); pump(); }, 320); }

/* ---------- modal ---------- */
let modalEl = null, modalTrigger = null;
const inertBefore = new Map();
let bossDialog = false;
DQ.closeModal = () => {
  if (bossDialog) { bossDialog = false; setTimeout(() => DQ.releaseBossHold && DQ.releaseBossHold(), 0); }
  if (!modalEl) return;
  modalEl.remove(); modalEl = null;
  for (const [el, inert] of inertBefore) el.inert = inert;
  inertBefore.clear();
  if (modalTrigger && modalTrigger.isConnected) modalTrigger.focus();
  if (DQ.holdNotes) { DQ.holdNotes = false; setTimeout(pump, 250); }
};
/* Older discovery callers supply a title and a route. Keep those in the digest. */
DQ.popupQueue = o => DQ.notify({ kind: 'discovery', title: o.title, text: o.text || (o.body ? String(o.body).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 220) : ''), action: o.actions?.find(a => a.fn) });
/* a pop-up's main button is gold when it does something and pale when it only closes; `role` on an action says otherwise
   ('commit', 'danger' or 'plain'; owner, 22 Dec 2026: gold means act now) */
DQ.modal = o => {
  DQ.hideTip?.();
  DQ.closeModal(); modalTrigger = document.activeElement;
  const m = document.createElement('div'); m.className = 'modal';
  m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
  m.setAttribute('aria-labelledby', 'active-dialog-title'); m.dataset.sticky = o.sticky ? 'true' : 'false';
  m.innerHTML = `<div class="m-card ${o.wide ? 'wide' : ''}"><h2 id="active-dialog-title">${esc(o.title)}</h2><div class="m-body">${o.body || ''}</div><div class="m-act">${(o.actions || [{ label: 'Close' }]).map((a, i) => `<button class="btn ${a.primary ? 'primary' : ''}" data-i="${i}" data-ui-act="${a.role || (a.primary && a.fn ? 'commit' : 'plain')}">${esc(a.label)}</button>`).join('')}</div></div>`;
  for (const el of document.body.children) { inertBefore.set(el, el.inert); el.inert = true; }
  document.body.appendChild(m); modalEl = m;
  $$('.m-act .btn', m).forEach(b => b.onclick = () => {
    const a = (o.actions || [{}])[+b.dataset.i];
    if (a.fn && a.fn(m) === false) return;
    if (modalEl === m) DQ.closeModal();
  });
  m.addEventListener('pointerdown', e => { if (e.target === m && !o.sticky) DQ.closeModal(); });
  /* focus a button for the keyboard without scrolling to it: a long pop-up (the welcome back) always opens at its top */
  const f = $('.m-act .btn.primary', m) || $('.btn.primary', m) || $('.btn', m); if (f) f.focus({ preventScroll: true });
  m.scrollTop = 0; $$('.m-card, .m-body', m).forEach(el => { el.scrollTop = 0; });
  return m;
};
addEventListener('keydown', e => {
  if (!modalEl) return;
  if (e.key === 'Escape' && modalEl.dataset.sticky !== 'true') { e.preventDefault(); DQ.closeModal(); }
  if (e.key !== 'Tab') return;
  const controls = [...modalEl.querySelectorAll('button, input, select, textarea, a[href], [tabindex="0"]')].filter(el => !el.disabled && el.tabIndex >= 0 && el.offsetParent); /* a list of choices is one stop (js/choice_keys.js) */
  const first = controls[0], last = controls[controls.length - 1];
  if (!first) { e.preventDefault(); return; }
  if (e.shiftKey && (document.activeElement === first || !modalEl.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && (document.activeElement === last || !modalEl.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
});

/* ---------- tooltips ---------- */
DQ.tips = {};
/* js/tip_card.js arranges each tooltip into the one card; without it the builders' own HTML shows */
DQ.tipCard = DQ.tipCard || ((kind, arg, html) => html);
let tipEl, tipTimer, tipTarget, tipLeaveTimer, tipFullTimer, shiftHeld = false;
DQ.TIP_NAME_MS = 150; DQ.TIP_FULL_MS = 500;
addEventListener('keydown', e => { if (e.key === 'Shift') { shiftHeld = true; if (tipEl && tipEl.classList.contains('brief')) tipEl.classList.remove('brief'); } });
addEventListener('keyup', e => { if (e.key === 'Shift') shiftHeld = false; });
addEventListener('blur', () => { shiftHeld = false; });
function initTips() {
  tipEl = document.createElement('div'); tipEl.id = 'tip'; tipEl.setAttribute('role', 'tooltip'); tipEl.hidden = true; document.body.appendChild(tipEl);
  const show = (t, x, y) => {
    if (t.matches('.lw-dd-btn[aria-expanded="true"]')) return;
    if(t.closest('.blackout,.sil'))return hide();
    const v = t.dataset.tip; if (!v) return hide(); /* the thing under the pointer changed before its card was due */ const i = v.indexOf(':'), kind = v.slice(0, i), arg = v.slice(i + 1);
    let html = kind === 'text' ? esc(arg) : (DQ.tips[kind] ? DQ.tips[kind](arg, t) : ''); html = DQ.tipCard(kind, arg, html, t); if (!html) return hide();
    clearTimeout(tipLeaveTimer);tipEl.setAttribute('role','tooltip');
    tipEl.innerHTML = html; tipEl.hidden = false; tipEl.classList.add('on'); t.setAttribute('aria-describedby', [t.getAttribute('aria-describedby'), 'tip'].filter(Boolean).join(' '));
    /* two speeds (owner, 7 Dec 2026): a card with more than its name shows the name first and the rest a moment later;
       Shift, or reaching it by keyboard, shows it all at once */
    clearTimeout(tipFullTimer); const brief = x !== null && !shiftHeld && tipEl.children.length > 1; tipEl.classList.toggle('brief', brief); place(x, y, t);
    if (brief) tipFullTimer = setTimeout(() => { if (tipTarget === t) { tipEl.classList.remove('brief'); place(x, y, t); } }, DQ.TIP_FULL_MS - DQ.TIP_NAME_MS);
  };
  const place = (x, y, t) => {
    const r = tipEl.getBoundingClientRect(), tr = t.getBoundingClientRect(); let px = x + 16, py = y + 18;
    if (x === null) { px = tr.left + tr.width / 2 - r.width / 2; py = tr.bottom + 8; }
    if (px + r.width > innerWidth - 8) px = innerWidth - r.width - 8; if (px < 8) px = 8;
    if (py + r.height > innerHeight - 8) py = (x === null ? tr.top - r.height - 8 : y - r.height - 14); if (py < 8) py = 8;
    tipEl.style.transform = `translate(${DQ.toPage(px)}px,${DQ.toPage(py)}px)`;
  };
  const hide = () => { clearTimeout(tipLeaveTimer);clearTimeout(tipTimer);clearTimeout(tipFullTimer); if(tipTarget){const ids=(tipTarget.getAttribute('aria-describedby')||'').split(' ').filter(x=>x&&x!=='tip');if(ids.length)tipTarget.setAttribute('aria-describedby',ids.join(' '));else tipTarget.removeAttribute('aria-describedby');} tipTarget = null; tipEl.classList.remove('on'); tipEl.hidden = true; };
  document.addEventListener('mouseover', e => {
    if(e.target.closest('#tip')){clearTimeout(tipLeaveTimer);return;}
    const t = e.target.closest('[data-tip]'); if (t === tipTarget){clearTimeout(tipLeaveTimer);return;} hide();
    if (!t || !DQ.S.settings.tips) return; tipTarget = t;
    tipTimer = setTimeout(() => show(t, e.clientX, e.clientY), DQ.TIP_NAME_MS);
  });
  // Keep the card still so its icon routes can be reached with the pointer.
  const hideSoon=()=>{clearTimeout(tipLeaveTimer);tipLeaveTimer=setTimeout(hide,240);};
  document.addEventListener('mouseout', e => {if(e.relatedTarget?.closest?.('#tip')||e.relatedTarget?.closest?.('[data-tip]'))return;hideSoon();});
  document.addEventListener('pointerdown', e=>{if(!e.target.closest('#tip'))hide();}, { passive: true });
  document.addEventListener('focusin', e => { if(e.target.closest?.('#tip')){clearTimeout(tipLeaveTimer);return;}const t = e.target.closest && e.target.closest('[data-tip]'); if (t && DQ.S.settings.tips) { tipTarget = t; show(t, null, null); } });
  document.addEventListener('focusout',e=>{if(!e.relatedTarget?.closest?.('#tip'))hideSoon();});
  // Keyboard focus exposes static information too. On touch, hold an action for information;
  // releasing after a hold never also buys, equips or starts that action.
  DQ.prepareTips = root => { if(!root)return;root.querySelectorAll('[data-tip]').forEach(t=>{if(t.closest('[aria-hidden="true"],.blackout,.sil'))return;if(!t.matches('button,a,input,[tabindex]')&&!t.closest('button,a'))t.tabIndex=0;}); };
  let held=null,holdTimer=0,heldAt=0,origin=null;
  document.addEventListener('pointerdown', e=>{if(e.pointerType!=='touch')return;const t=e.target.closest?.('[data-tip]');if(!t||!DQ.S.settings.tips)return;origin=[e.clientX,e.clientY];holdTimer=setTimeout(()=>{tipTarget=t;show(t,null,null);held=t;heldAt=Date.now();},480);},{passive:true});
  document.addEventListener('pointermove',e=>{if(origin&&Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>10){clearTimeout(holdTimer);origin=null;}},{passive:true});
  for(const ev of ['pointerup','pointercancel'])document.addEventListener(ev,()=>{clearTimeout(holdTimer);origin=null;},{passive:true});
  document.addEventListener('click',e=>{if(held&&Date.now()-heldAt<1200&&held.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();held=null;}},true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hide();});
  DQ.hideTip = hide;
}
})();
