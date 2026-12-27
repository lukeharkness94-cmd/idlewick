/* The Notice board (owner, 21 Dec 2026, polish sweep decision 25: "Quests → Notice board", "Board picks, pages show
   progress"): every "someone wants N of X" job on one page in the Quests group. Orders holds up to three notes from people
   you've worked for (js/orders.js; owner, 24 Dec 2026, in place of the daily errands and an order a skill), Wanted Rook's
   warrant (js/wanted.js), the Melee, Ranged and Magic bounties and the champions (js/champions.js), Challenges the
   regions' challenge fights. The rules stay in their own files; this page only gathers them, and every button on it is
   the same action the job's own row used. The hearth's notice board opens it. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, ico } = Q;
UI.boardTab = 'orders';
const orderSkills = () => (Q.depthOrderSkills ? Q.depthOrderSkills() : []);
const ready = sk => !!(Q.depthOrderReady && Q.depthOrderReady(sk));
const champs = () => D.MONLIST.filter(m => m.champ && Q.champOffered && Q.champOffered(m));
const challenges = () => D.MONLIST.filter(m => m.mini && !m.tower && !m.champ && Q.townUnlocked(m.town)).sort((a, b) => a.cl - b.cl);
const beaten = m => (S().beast.kills[m.id] || 0) > 0;
/* how many jobs in a tab can be handed in now */
const counts = () => { const os = orderSkills();
  const orders = Q.ordersReady ? Q.ordersReady() : 0;
  const p = Q.warrantProgress && Q.warrantProgress(), wanted = (p && p.got >= p.w.n ? 1 : 0) + os.filter(ready).length;
  const chall = challenges().filter(m => !beaten(m) && Q.combatLvl() >= m.mini.req).length;
  /* a warrant nobody has taken down yet: something to do, though nothing to hand in */
  const offer = !p && Q.wantedOpen && Q.wantedOpen() && Q.warrantOffer && Q.warrantOffer() ? 1 : 0;
  return { orders, wanted, chall, offer }; };
const TABS = [['orders', 'Orders', 'quest'], ['wanted', 'Wanted', 'attack'], ['challenges', 'Challenges', 'skull']];
const section = (label, body) => body ? `<section class="nb-sec"><h3 class="nb-label">${label}</h3>${body}</section>` : '';
/* a bounty: the person asking, what they want beaten with its picture and count, the pay and one button */
const orderCard = sk => { const r = Q.depthOrderInfo(sk); if (!r) return ''; const o = r.o, pic = Q.monSprite(r.mon, 48);
  const swap = r.wait > 0 ? `<span class="nb-wait" data-tip="text:You can swap a bounty for another once every ${r.swapEvery} minutes of play">New bounty in <b class="mono">${r.waitTxt}</b></span>` : `<button class="btn sm nb-swap" data-do="depthneworder" data-a="${sk}" data-tip="text:Swap for another bounty (once every ${r.swapEvery} minutes)">Swap</button>`;
  return `<article class="nb-order ${r.ready ? 'ready' : ''}" data-sk="${sk}"><span class="nb-face">${Q.folkPortrait ? Q.folkPortrait(o.giver, 64) : ''}</span>
    <span class="nb-t"><small class="nb-who">${ico(sk)}${esc(o.giver)}, ${esc(D.SK[sk].name)}</small><b>Wants ${esc(r.what)}</b><span class="nb-prog"><span class="bar"><i style="width:${Math.round(100 * r.have / o.n)}%"></i></span><span class="mono">${Q.fmt(r.have)} / ${Q.fmt(o.n)}</span></span></span>
    <span class="nb-pic">${pic}</span>
    <span class="nb-act"><span class="nb-pay">${UI.money(Q.orderCoins(o))}<small>${Q.fmt(o.xp)} XP</small></span><button class="btn ${r.ready ? 'primary' : ''}" data-do="depthdeliver" data-a="${sk}" ${r.ready ? '' : 'disabled'}>Claim</button>${swap}</span></article>`; };
const champCard = m => { const done = Q.champBeaten(m.id), area = Object.values(D.AREAS || {}).flat().find(a => a.id === m.champ.area);
  return `<article class="nb-champ ${done ? 'done' : ''}"><span class="nb-art">${Q.monSprite(m, 64)}</span><span class="nb-t"><b>${esc(m.name)}</b><small>${esc(area ? `${area.name}, ${D.TOWN[m.town].name}` : D.TOWN[m.town].name)}, level ${m.cl}</small><small>${esc(m.champ.line)}</small></span>
    ${done ? `<span class="tag ok">✓ Beaten</span>` : `<button class="btn nb-route" data-do="boardfight" data-a="${m.id}">${ico('attack')}Find ${esc(DQ.nameOr(m.boss?.short || m.mini?.short || m.name, 'the fight'))}</button>`}</article>`; };
const challengeCard = m => { const done = beaten(m), ok = Q.combatLvl() >= m.mini.req, here = m.town === S().town;
  return `<article class="nb-champ ${done ? 'done' : ''}"><span class="nb-art">${Q.monSprite(m, 64)}</span><span class="nb-t"><b>${esc(m.name)}</b><small>${esc(D.TOWN[m.town].name)}, Combat ${m.mini.req}</small>${m.mini.line ? `<small>${esc(m.mini.line)}</small>` : ''}</span>
    ${done ? `<span class="tag ok">✓ Beaten</span>` : ok ? `<button class="btn nb-route" data-do="boardfight" data-a="${m.id}">${ico('attack')}${here ? 'To the fight' : `Travel to ${esc(D.TOWN[m.town].name)}`}</button>` : `<span class="tag">${ico('lock')}Combat ${m.mini.req}</span>`}</article>`; };
const body = tab => {
  if (tab === 'orders') return UI.ordersHtml ? UI.ordersHtml() : UI.emptyState('board', 'Nothing on the board but pins.', 'Finish somebody’s first job and they’ll start asking for things here.');
  if (tab === 'wanted') { const st = orderSkills(), w = UI.wantedStrip ? UI.wantedStrip() : '', cs = champs();
    const out = section('Rook’s warrant', w) + section('Bounties', st.length ? `<div class="nb-list">${st.map(orderCard).join('')}</div>` : '') + section('Champions', cs.length ? `<div class="nb-list">${cs.map(champCard).join('')}</div>` : '');
    return out || UI.emptyState('board', 'No posters up yet.', 'Warrants come at Combat 5; bounties at Melee, Ranged or Magic 60; a champion after 25 wins against its kind.'); }
  const cs = challenges(); return cs.length ? `<p class="nb-lede">The tough ones on the road to each town’s boss. Each pays its quest once.</p><div class="nb-list">${cs.map(challengeCard).join('')}</div>` : UI.emptyState('board', 'Nobody has asked yet.', 'Challenges appear as you reach new towns.'); };
UI.V.noticeboard = () => { orderSkills().forEach(sk => Q.depthOrder(sk)); const c = counts(), tab = UI.boardTab, n = { orders: c.orders, wanted: c.wanted, challenges: c.chall };
  const nav = `<nav class="lr-cats panel shop-cats nb-cats" role="tablist" aria-label="Notice board"><span class="lr-label">Jobs</span>${TABS.map(([k, name, ic]) => `<button class="lr-cat shop-cat ${tab === k ? 'on' : ''}" role="tab" aria-selected="${tab === k}" data-do="boardtab" data-a="${k}"><span class="lr-c-name">${ico(ic)}<span>${name}</span></span>${n[k] ? `<small class="lr-c-count ${k === 'challenges' ? '' : 'todo'}">${n[k]} ready</small>` : k === 'wanted' && c.offer ? `<small class="lr-c-count offer">${c.offer} to take</small>` : ''}</button>`).join('')}</nav>`;
  return `<div class="shop-shell notice-board">${nav}<section class="panel nb-main"><div class="phead"><h2>${TABS.find(t => t[0] === tab)[1]}</h2></div><div class="nb-body">${body(tab)}</div></section></div>`; };
/* the quiet line other pages keep for a job (owner, 21 Dec 2026: "One quiet progress line"): who, what and how far,
   a click opening its card on the board; handing in, taking and dropping happen only there */
UI.boardLine = (tab, sk) => { let face = '', txt = '', done = false;
  if (tab === 'wanted' && !sk) { const p = Q.warrantProgress && Q.warrantProgress(), w = p ? p.w : Q.wantedOpen && Q.wantedOpen() && Q.warrantOffer && Q.warrantOffer(); if (!w) return '';
    const m = D.MON[w.mon]; face = Q.folkPortrait ? Q.folkPortrait(w.giver, 32, 'nb-line-face') : ''; done = !!(p && p.got >= w.n);
    txt = p ? `Rook’s warrant: <span class="mono">${p.got} / ${w.n}</span> ${esc((Q.monName ? Q.monName(m) : m.name).toLowerCase())}` : `Rook has a warrant for you`; }
  else if (tab === 'orders') { const o = Q.orderFor(sk); if (!o) return ''; const f = D.FOLK.find(x => x.id === o.who); face = Q.folkPortrait ? Q.folkPortrait(f.n, 32, 'nb-line-face') : ''; done = Q.orderReady(o);
    txt = `${esc(Q.folkShort(f.n))}: <span class="mono">${Q.fmt(Q.orderHave(o))} / ${Q.fmt(o.n)}</span> ${esc(Q.orderWhat(o).replace(/^./, c => c.toLowerCase()))}`; }
  else { const r = Q.depthOrderInfo && Q.depthOrderInfo(sk); if (!r) return ''; face = Q.folkPortrait ? Q.folkPortrait(r.o.giver, 32, 'nb-line-face') : ''; done = r.ready;
    const who = String(r.o.giver).split(' ').filter(x => !/^(the|Old|Elder|Sergeant|Seamstress|Hunter|Archivist|Harbourmaster|Mother|Granny|Foreman|Warden|Abbot|Smith|Captain|Coach|Fencing-master|Fletcher|Examiner)$/i.test(x))[0] || r.o.giver;
    txt = `${esc(who)}: <span class="mono">${Q.fmt(r.have)} / ${Q.fmt(r.o.n)}</span> ${esc(r.what.replace(/^\d+ /, ''))}`; }
  return `<button type="button" class="nb-line ${done ? 'ready' : ''}" data-do="noticeopen" data-a="${tab}"${sk ? ` data-b="${sk}"` : ''} data-tip="text:${done ? 'Ready to hand in on the Notice board' : 'Open this job on the Notice board'}">${face}<span>${txt}</span>${done ? '<b class="nb-line-go">Ready</b>' : ''}${ico('pin')}</button>`; };
UI.DO.noticeopen = (tab, sk) => { UI.boardTab = TABS.some(t => t[0] === tab) ? tab : 'orders'; Q.go('noticeboard');
  setTimeout(() => { const el = sk ? document.querySelector(`#view :is(.nb-order,.order-note)[data-sk="${sk}"]`) : document.querySelector('#view .wanted-strip'); if (el) { el.scrollIntoView({ block: 'nearest' }); (el.querySelector('.btn:not([disabled])') || el).focus?.({ preventScroll: true }); } }, 0); };
/* the Quests menu's dot: a board job to hand in now (challenges are fights, never a hand-in) */
Q.boardOffers = () => counts().offer;
Q.boardReady = () => { const c = counts(); return c.orders + c.wanted; };
const now0 = Q.nowCount; if (now0) Q.nowCount = pages => now0(pages) + (pages.includes('noticeboard') ? Q.boardReady() : 0);
UI.DO.boardtab = a => { if (TABS.some(t => t[0] === a)) { UI.boardTab = a; UI.render(false); } };
/* a fight on the board: selects it in Where to fight (travelling first if it is elsewhere), never starts it */
UI.DO.boardfight = id => { const m = D.MON[id]; if (!m) return; if (m.town !== S().town) { if (!Q.townUnlocked(m.town)) return; Q.travel(m.town); }
  if (m.champ && UI.DO.cwchoose) { Q.go('combat'); UI.DO.cwchoose(m.champ.area, m.id); return; }
  Q.go('combat'); setTimeout(() => { const b = document.querySelector(`#view .combat-hud .wh-mini-art[data-a="${id}"]`)?.closest('.wh-mini')?.querySelector('.btn'); if (b) { b.scrollIntoView({ block: 'nearest' }); b.focus({ preventScroll: true }); } }, 0); };
})();
