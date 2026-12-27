/* Champions in play (13 Dec 2026; data and rules in js/champions_data.js, drawings in js/pixel_champions.js).
   A champion turns up once the hero has beaten its creature D.CHAMPION_RULE.after times: its area's card in Where to
   fight gets a Champion button beside the area's name, which selects it (the stage's controls then read "Challenge
   <name>"; nothing starts until that is pressed), and the road map marks it on the area. Until then it is never named
   and cannot be fought. Its first win leaves a keepsake on the hearth's shelf and a line on its field guide page; both
   are read from the save (S.minis[id], set by the engine for any first challenge win), so nothing new is saved.
   Champions sit outside everything else that counts challenges: the Challenges strip, the Trophy Hall, the boss
   checklist, Collection and item routes leave them out (their own filters), so nothing waits on one. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, S = () => DQ.S, { esc, ico } = DQ;
const R = D.CHAMPION_RULE, all = () => Object.values(D.CHAMPIONS || {});
const kills = id => ((S() && S().beast && S().beast.kills) || {})[id] || 0;
DQ.champBeaten = id => !!(S() && S().minis && S().minis[id]);
/* offered: its creature beaten often enough, or met already (a save that fought it keeps it) */
DQ.champOffered = m => { m = typeof m === 'string' ? D.MON[m] : m; return !!(m && m.champ && S() && (kills(m.base) >= R.after || kills(m.id) > 0 || DQ.champBeaten(m.id))); };
DQ.champsIn = areaId => all().filter(m => m.champ.area === areaId);
DQ.champLeft = m => Math.max(0, R.after - kills(m.base));

/* the name: only once it has turned up */
const name0 = DQ.monName;
if (name0) DQ.monName = m => m && m.champ ? (DQ.champOffered(m) ? m.name : 'Unknown creature') : name0(m);
/* never fought before it turns up, whatever asks */
const start0 = DQ.startAct;
DQ.startAct = (kind, id, o) => { const m = kind === 'fight' && D.MON[id]; if (m && m.champ && !DQ.champOffered(m)) { if (!(o && o.quiet) && DQ.toast) DQ.toast('Nothing like that has turned up here yet.'); return false; } return start0(kind, id, o); };

/* ---------- Where to fight: the champion button on its area's card ---------- */
const selected = (area) => { const m = D.MON[UI.cwCreature]; return m && m.champ && m.champ.area === area.id ? m : null; };
UI.champChip = (area) => DQ.champsIn(area.id).filter(DQ.champOffered).map(m => { const on = selected(area) === m, done = DQ.champBeaten(m.id);
  return `<button type="button" class="cw-champ ${on ? 'on' : ''} ${done ? 'done' : ''}" data-do="cwchoose" data-a="${esc(area.id)}" data-b="${m.id}" aria-pressed="${on}" aria-label="Champion: ${esc(m.name)}, level ${m.cl}${done ? ', beaten' : ''}. Select it." data-tip="text:${esc(m.name)}, level ${m.cl}. ${esc(m.champ.line)}">${ico('medal')}<span>${esc(m.name)}</span>${done ? '<small>✓</small>' : ''}</button>`; }).join('');
UI.champControls = (area, needsSupply) => { const m = area && selected(area); if (!m) return '';
  const ok = DQ.combatLvl() >= m.mini.req;
  return `<div class="cw-selection"><button type="button" class="btn" data-do="huntarea" data-a="${esc(area.id)}" ${needsSupply ? 'disabled' : ''}>${ico('attack')}Explore ${esc(area.name)}</button><button type="button" class="btn primary cw-champ-go" ${ok && !needsSupply ? `data-do="act" data-a="fight" data-b="${m.id}"` : 'disabled'} ${ok ? '' : `data-tip="text:Challenge ${esc(m.name)} from Combat ${m.mini.req}"`}>${ico('medal')}${ok ? `Challenge ${esc(m.name)}` : `Combat ${m.mini.req}`}</button></div>`; };
/* picking the champion keeps focus on its button */
const choose0 = UI.DO.cwchoose;
if (choose0) UI.DO.cwchoose = (area, id) => { choose0(area, id); const m = D.MON[id]; if (m && m.champ) document.querySelector(`#view .cw-window .cw-champ[data-b="${id}"]`)?.focus({ preventScroll: true }); };

/* ---------- the road map: a medal on the area's stop, and its name in the stop's creatures ---------- */
UI.rmAreaExtra = area => DQ.champsIn(area.id).filter(DQ.champOffered).map(m => `<span class="rm-champ" data-tip="text:Champion: ${esc(m.name)}, level ${m.cl}">${ico('medal')}${esc(m.name)}${DQ.champBeaten(m.id) ? ' ✓' : ''}</span>`).join('');
UI.rmSig = () => all().map(m => (DQ.champOffered(m) ? 1 : 0) + (DQ.champBeaten(m.id) ? 1 : 0)).join('');

/* ---------- keepsakes: on the hearth's shelf, opening the champion's page ---------- */
DQ.champKeeps = () => all().filter(m => DQ.champBeaten(m.id)).map(m => ({ key: 'champ:' + m.id, id: 'keep_' + m.id, name: m.champ.keep, label: `${m.champ.keep}: ${m.champ.keepLine}`, act: ['hearthgo', 'guide:' + m.id] }));

/* ---------- the field guide: what it is, and what it leaves you ---------- */
const guide0 = UI.openGuide;
if (guide0) UI.openGuide = id => { guide0(id); const m = D.MON[id]; if (!m || !m.champ) return;
  const box = document.querySelector('.modal .fguide') || document.querySelector('.fguide'); if (!box) return;
  const known = DQ.champOffered(m), done = DQ.champBeaten(m.id), area = Object.values(D.AREAS || {}).flat().find(a => a.id === m.champ.area);
  /* what it is, under Sighted: the champion of which place, and the line it is known by */
  const sighted = box.querySelector('.gcol-know .gsec:not(.locked) p');
  if (known && sighted && !box.querySelector('.champ-line')) sighted.insertAdjacentHTML('afterend', `<p class="champ-line"><b>Champion${area ? ' of ' + esc(area.name) : ''}.</b> ${esc(m.champ.line)}</p>`);
  const art = DQ.pixelArt && DQ.pixelArt.keepsakeUrl && DQ.pixelArt.keepsakeUrl(m.id);
  const keep = `<div class="gsec champ-keep ${done ? 'got' : ''}"><div class="gh"><b>Keepsake</b><small>${done ? 'On your shelf at home' : 'Yours after one win'}</small></div><div class="champ-keep-row">${art ? `<img class="px ${done ? '' : 'champ-keep-sil'}" src="${art}" width="64" height="64" alt="">` : ''}<span><b>${known ? esc(m.champ.keep) : '???'}</b><small>${known && done ? esc(m.champ.keepLine) : known ? `Beat ${esc(m.name)} once.` : `Beat this champion’s creature ${DQ.champLeft(m)} more time${DQ.champLeft(m) === 1 ? '' : 's'}.`}</small></span></div></div>`;
  box.querySelector('.gcol-story .gcol-h')?.insertAdjacentHTML('afterend', keep); };
})();
