/* Idlewick: UI for task plans (pace, stop rules, queue), away decisions and combat builds. */
(() => {
const DQ = window.DQ, D = DQ.data, UI = DQ.ui, { $, $$, ico, fmt, fmtK, esc } = DQ;
const S = () => DQ.S;

/* ---------- Plan window ---------- */
const paceSeg = (cur, act) => `<div class="seg pace">${Object.entries(D.PACE).map(([k, p]) => `<button class="${cur === k ? 'on' : ''}" data-do="${act}" data-a="${k}" data-tip="text:${p.name}: ${esc(p.text)}">${p.name}</button>`).join('')}</div>`;
const ruleChips = (cur, act, extra = '') => `<div class="chips rules">${D.STOP_RULES.map(([k, n]) => `<button class="chip ${cur === k ? 'on' : ''}" data-do="${act}" data-a="${k}" ${extra}>${n}</button>`).join('')}</div>`;
function awayPreview(action, supplies) {
  const node = D.NODE[action.kind + ':' + action.id];
  const recipe = action.kind === 'recipe' && D.RECIPES[action.id];
  const skill = DQ.actSkill(action);
  const actions = 3600000 / DQ.actDur(action);
  const success = recipe?.burn ? 1 - Math.min(.92, DQ.burnChance(recipe) * D.PACE[action.pace || 'steady'].risk) :
    action.kind === 'thieve' ? DQ.riskFail(DQ.successChance('thieve', node)) : 1;
  const xp = (recipe || node)?.xp;
  const output = recipe ? Object.entries(recipe.out) : node?.item ? [[node.item, 1]] : [];
  const expectedYield = skill ? 1 + DQ.dblChance(skill) + (DQ.mastExtra?.(action.kind, action.id) || 0) : 1;
  const items = output.map(([id, n]) => `${fmt(n * actions * success * expectedYield)} ${D.ITEMS[id].name}`).join(' · ');
  const rates = xp && skill ? `${fmt(xp * actions * success * DQ.xpMult(skill))} XP per hour${items ? ' · ' + items + ' per hour' : ''}` : 'XP and item rates vary with encounters and outcomes.';
  const duration = supplies?.ms ? (supplies.ms >= DQ.OFFLINE_CAP ? 'Supplies are estimated to last through the offline cap.' :
    `Supplies may run out after ${DQ.fmtTime(supplies.ms)}.`) :
    (supplies ? 'Supplies depend on the tasks and encounters ahead.' : 'This activity has no material cost per action.');
  return `<div class="plan-away"><h4>While you are away</h4><p>${esc(DQ.offlinePolicy())}</p><p>${esc(rates)}</p><p>${esc(duration)}</p></div>`;
}
UI.levelStopHtml = a => {
  const skill = a && DQ.actSkill(a), level = skill ? DQ.lvl(skill) : 99;
  return level < 99 ? `<div class="plan-row"><label for="plan-target-level">Reach level</label><input type="number" id="plan-target-level" min="${level + 1}" max="99" step="1" value="${a.rule === 'level' && a.lvlTarget > level ? a.lvlTarget : level + 1}"><button class="btn" data-do="setlevelstop">Set level target</button></div>` : '';
};
UI.planHtml = () => {
  const a = DQ.act, Q = S().queue || [], slots = DQ.queueSlots();
  const prog = a && DQ.ruleProgress(a), sup = a && DQ.supplyInfo(a);
  const cur = a ? `<div class="plan-cur"><div class="k">Now</div><h3>${DQ.actLabel()}</h3>
      <div class="plan-row"><span class="k">Pace</span>${paceSeg(a.pace || 'steady', 'setpace')}</div><p class="sm dim">${D.PACE[a.pace || 'steady'].text}</p>
      <div class="plan-row"><span class="k">Stop</span>${ruleChips(a.rule || 'none', 'setrule')}</div>
      ${UI.levelStopHtml(a)}
      ${prog ? `<div class="sm">Progress: <b class="mono">${fmt(prog[0])} / ${fmt(prog[1])} ${prog[2]}</b></div>` : ''}
      ${sup ? `<div class="sm ${sup.n ? '' : 'bad'}">${ico('bag')} Supplies: ${sup.label}${sup.ms ? ` (about ${DQ.fmtTime(sup.ms)})` : ''}</div>` : ''}${awayPreview(a, sup)}</div>`
    : UI.emptyState('hourglass', 'Nothing is running. The sand has all settled.', 'Queue a task with the <b>+</b> button on any card, or just click a card to start it.', 'sm');
  const rows = Q.map((t, i) => `<div class="qitem"><span class="qn mono">${i + 1}</span><div class="qbody"><b>${DQ.actLabel(t)}</b>
      <div class="qctl">${UI.choiceButtons(`<select data-in="qrule" data-i="${i}" aria-label="Stop rule">${D.STOP_RULES.filter(r => r[0] !== 'none').map(([k, n]) => `<option value="${k}" ${t.rule === k ? 'selected' : ''}>${n}</option>`).join('')}</select>`)}
      ${UI.choiceButtons(`<select data-in="qpace" data-i="${i}" aria-label="Pace">${Object.entries(D.PACE).map(([k, p]) => `<option value="${k}" ${t.pace === k ? 'selected' : ''}>${p.name}</option>`).join('')}</select>`)}</div></div>
      <div class="qbtns"><button class="iconb sm" data-do="qup" data-a="${i}" aria-label="Move up" ${i ? '' : 'disabled'}>${ico('chevron', 'up')}</button><button class="iconb sm" data-do="qdel" data-a="${i}" aria-label="Remove">${ico('close')}</button></div></div>`).join('');
  return `${cur}<div class="plan-q"><div class="phead" style="margin:14px 0 8px"><h3>Queue <small class="mono">${Q.length} / ${slots}</small></h3>${Q.length ? '<button class="linkbtn" data-do="qclear">Clear</button>' : ''}</div>
    ${rows || '<p class="sm dim" style="margin:0">Empty. Queued tasks start when the current one ends, even while you are away.</p>'}
    <p class="hint">New tasks start at <b>${D.PACE[S().defPace || 'steady'].name}</b> pace. ${paceSeg(S().defPace || 'steady', 'defpace')}</p></div>`;
};
UI.openPlan = () => { const m = DQ.modal({ title: 'Task plan', wide: true, body: `<div id="planbody">${UI.planHtml()}</div>`, actions: [{ label: 'Done', primary: true }] }); m.classList.add('planmodal'); };
const replan = () => { const b = $('#planbody'); if (b) b.innerHTML = UI.planHtml(); UI.renderHud(); if (UI.view === 'overview') UI.refresh(); };
DQ.on('queue', replan);

/* ---------- Now playing: compact plan summary on the overview ---------- */
UI.planSummary = () => {
  const a = DQ.act, Q = S().queue || []; if (!a && !Q.length) return '';
  const prog = a && DQ.ruleProgress(a), sup = a && DQ.supplyInfo(a);
  return `<div class="plansum">${a ? `<span class="tag">${D.PACE[a.pace || 'steady'].name}</span> <span class="sm">${DQ.ruleText(a.rule, a)}${prog ? ` · <span class="mono">${fmt(prog[0])}/${fmt(prog[1])}</span>` : ''}</span>` : ''}
    ${sup ? `<div class="sm dim">${ico('bag')} ${sup.label}</div>` : ''}${Q.length ? `<div class="sm dim">Up next: ${Q.slice(0, 2).map(t => DQ.actLabel(t)).join(', ')}${Q.length > 2 ? '…' : ''}</div>` : ''}
    <button class="btn sm" data-do="plan">${ico('clock')} Plan and queue</button></div>`;
};

/* ---------- Decisions from time away ---------- */
/* the outcome of each choice made here, as a card in its place: what you chose, what happened, and tiles for every
   coin, item, point of health and effect it changed (Nov 2026) */
UI.eventResultHtml = r => { const tiles = [];
  if (r.coins) tiles.push(`<div class="evr-tile ${r.coins > 0 ? 'gain' : 'loss'}"><span class="evr-art">${ico('coin')}</span><b>${r.coins > 0 ? '+' : '−'}${fmt(Math.abs(r.coins))}</b><small>coins</small></div>`);
  for (const [k, n] of Object.entries(r.items || {})) tiles.push(`<div class="evr-tile ${n > 0 ? 'gain' : 'loss'}"><span class="evr-art">${DQ.itemIco(D.ITEMS[k])}</span><b>${n > 0 ? '+' : '−'}${fmt(Math.abs(n))}</b><small>${esc(D.ITEMS[k].name)}</small></div>`);
  for(const [sk,n] of Object.entries(r.xp||{}))if(D.SK[sk])tiles.push(`<div class="evr-tile gain"><span class="evr-art">${ico(sk)}</span><b>+${fmt(n)}</b><small>${esc(D.SK[sk].name)} XP</small></div>`);
  if (r.hp) tiles.push(`<div class="evr-tile ${r.hp > 0 ? 'gain' : 'loss'}"><span class="evr-art">${ico('heart')}</span><b>${r.hp > 0 ? '+' : '−'}${Math.abs(r.hp)}</b><small>health</small></div>`);
  for (const b of r.buffs || []) tiles.push(`<div class="evr-tile loss"><span class="evr-art">${ico('clock')}</span><b>${esc(b)}</b><small>for a while</small></div>`);
  return `<div class="ev-result ${r.bad ? 'bad' : ''}" data-event-id="${esc(r.id)}" tabindex="-1" role="status" aria-live="polite" style="--c:${r.col};min-height:${Math.max(0,Number(r.height)||0)}px"><div class="evr-head"><span class="ev-ic">${ico(r.ic)}</span><div><b>${esc(r.title)}</b>${r.chose ? `<small class="dim"> · you chose: ${esc(r.chose)}</small>` : ''}</div></div><p class="evr-msg">${r.bad ? '✗' : '✓'} ${esc(r.msg)}</p>${tiles.length ? `<div class="evr-tiles">${tiles.map((t, i) => t.replace('class="evr-tile', `style="--i:${i}" class="evr-tile`)).join('')}</div>` : ''}</div>`; };
/* a decision card: what happened, then each choice as an equal button saying exactly what it does (no choice is
   pre-highlighted as if recommended). Offers made in coins show what the item is worth to you, so you can tell a
   good deal from a bad one (Nov 2026, from the player). */
const dealHtml = e => { const it = D.ITEMS[e.item]; if (!it) return '';
  const row = (k, v, cls = '') => `<span class="dl-i ${cls}"><small>${k}</small><b>${v}</b></span>`;
  if (e.type === 'trader') { const shop = DQ.sellPrice(e.item) * e.n, offer = Math.round(it.val * 1.5 * e.n), diff = offer - shop;
    return `<div class="ev-deal"><span class="dl-art">${DQ.itemIco(it)}</span>${row('Offer for ' + fmt(e.n), fmt(offer) + ' coins')}${row('Shop pays', fmt(shop) + ' coins')}${row('Verdict', diff > 0 ? `Good deal · +${fmt(diff)}` : diff < 0 ? `Poor deal · −${fmt(-diff)}` : 'Same as the shop', diff > 0 ? 'good' : diff < 0 ? 'bad' : '')}</div>`; }
  if (e.type === 'rare') { const worth = DQ.sellPrice(e.item), buy = it.buy ? DQ.buyPrice(e.item) : 0, v = DQ.gearVerdict ? DQ.gearVerdict(e.item) : null, ce = DQ.canEquip(e.item), fair = buy ? e.price <= buy : false;
    return `<div class="ev-deal"><span class="dl-art">${DQ.itemIco(it)}</span>${row('Price', fmt(e.price) + ' coins')}${buy ? row('Shop price', fmt(buy) + ' coins') : ''}${row('Sells back for', fmt(worth) + ' coins')}${(it.slot ? row('For you', !ce.ok && !ce.equipped ? esc(ce.why || 'Cannot wear it yet') : v === 'up' ? '▲ Better than yours' : v === 'down' ? '▼ Worse than yours' : v ? '✦ Unique effect' : 'No better than yours', v === 'up' ? 'good' : v === 'down' || !ce.ok ? 'bad' : '') : '')}${buy ? row('Verdict', fair ? 'Fair price' : `Costs ${fmt(e.price - buy)} over the shop`, fair ? 'good' : 'bad') : ''}<span class="dl-afford ${S().coins >= e.price ? '' : 'bad'}">You have ${fmt(S().coins)} coins</span></div>`; }
  return ''; };
const optSub = (e, k, sub) => { const it = D.ITEMS[e.item];
  if (e.type === 'trader' && it && k === 'sell') return `Get ${fmt(Math.round(it.val * 1.5 * e.n))} coins for ${fmt(e.n)}`;
  if (e.type === 'trader' && it && k === 'haggle') return `50%: ${fmt(Math.round(it.val * 2.2 * e.n))} coins · 50%: they leave`;
  if (e.type === 'rare' && k === 'buy') return `Pay ${fmt(e.price)} coins`;
  return sub || (['no', 'pass', 'decline'].includes(k) ? 'Nothing happens' : ''); };
/* a kept offer (js/kept_offers.js) has one price: drawn as money, so a big spend holds to confirm like any other */
const priced = (e, k) => k === 'buy' && e.price > 0 && (DQ.data.KEPT_OFFERS || []).some(o => o.key === e.type);
const short = (e, k) => priced(e, k) && S().coins < e.price ? `Needs ${fmt(e.price - S().coins)} more coins` : '';
UI.inboxHtml = () => {
 DQ.inboxRefresh?.();
 const L=S().inbox||[],R=DQ.eventResults||[],all=[...L,...R],ids=new Set(all.map(e=>String(e.id)));
 DQ.eventDisplayOrder=(DQ.eventDisplayOrder||[]).filter(id=>ids.has(id));
 for(const e of all)if(!DQ.eventDisplayOrder.includes(String(e.id)))DQ.eventDisplayOrder.push(String(e.id));
 /* a quest's choice of two rewards is picked, then taken (owner, 11 Dec 2026; js/pick_confirm.js) */
 const card=e=>e.type==='questpay'&&UI.pickConfirm?`<div class="event" data-event-id="${esc(e.id)}" style="--c:${e.col}"><span class="ev-ic">${ico(e.ic)}</span><div class="ev-b"><b class="ev-t">${esc(e.title)}</b><p>${esc(e.text)}</p>${UI.pickConfirm({key:'qpay:'+e.q,act:'decide',a:e.id,confirm:'Take',label:'Choose your reward',cls:'ev-opts',opts:e.opts.map(([k,l,sub,no])=>({id:k,label:l,sub,disabled:!!no,why:no}))})}</div></div>`:`<div class="event" data-event-id="${esc(e.id)}" style="--c:${e.col}"><span class="ev-ic">${ico(e.ic)}</span><div class="ev-b"><b class="ev-t">${esc(e.title)}</b><p>${esc(e.text)}</p>${dealHtml(e)}<div class="ev-opts" role="group" aria-label="Choose one">${e.opts.map(([k, l, sub, no]) => (sub = optSub(e, k, sub), no = no || short(e, k), 0) || `<button class="btn ev-opt ${no ? 'ev-no' : ''}" data-do="decide" data-a="${e.id}" data-b="${k}" ${no ? 'disabled' : ''}><b>${priced(e, k) ? `Buy for ${UI.money(e.price)}` : esc(l)}</b><small>${esc(no ? `${sub ? sub + ' · ' : ''}${no}` : sub)}</small></button>`).join('')}</div></div></div>`;
 return DQ.eventDisplayOrder.map(id=>{const r=R.find(e=>String(e.id)===id);return r?UI.eventResultHtml(r):card(L.find(e=>String(e.id)===id));}).join('');
};
UI.inboxPanel = () => (S().inbox || []).length || (DQ.eventResults || []).length ? `<section class="panel inboxp fancy"><div class="phead"><h2>Decisions waiting</h2><small>${(S().inbox || []).some(e => e.type === 'world' || (DQ.data.KEPT_OFFERS || []).some(o => o.key === e.type)) ? 'Choose whenever you like; nothing here runs out' : 'From your time away'}</small></div><div class="events" id="inboxbox">${UI.inboxHtml()}</div></section>` : '';
UI.returnExtras = sum => {
  const L = S().inbox || [], tips = [];
  const raw = Object.keys(sum.items || {}).filter(id => id.startsWith('raw_') && DQ.have(id));
  if (raw.length && DQ.skillUnlocked('cooking')) { const id = raw.sort((a, b) => DQ.have(b) - DQ.have(a))[0], r = D.RECIPES['cook_' + id.slice(4)]; if (r && DQ.lvl('cooking') >= r.lvl) tips.push(`<button class="btn sm" data-do="qquick" data-a="recipe" data-b="${r.id}">${ico('cooking')} Queue cooking ${fmt(DQ.have(id))} ${D.ITEMS[id].name.toLowerCase()}</button>`); }
  const ore = Object.keys(sum.items || {}).find(id => id.startsWith('ore_')), sr = ore && D.RLIST.smithing.find(r => r.tab === 'Bars' && r.in[ore] && DQ.canMake(r) && DQ.lvl('smithing') >= r.lvl);
  if (sr && DQ.skillUnlocked('smithing')) tips.push(`<button class="btn sm" data-do="qquick" data-a="recipe" data-b="${sr.id}">${ico('smithing')} Queue smelting ${sr.name.toLowerCase()}</button>`);
  if (Object.keys({ ...S().inv, ...S().bank }).some(id => D.ITEMS[id].type === 'junk')) tips.push(`<button class="btn sm" data-do="sellall">${ico('coin')} Sell all junk</button>`);
  return (!UI.welcomeOwnsChips && (L.length || (DQ.eventResults || []).length) ? `<div class="k" style="margin:16px 0 8px">Decisions</div><div class="events" id="inboxbox">${UI.inboxHtml()}</div>` : '') + (tips.length ? `<div class="k" style="margin:16px 0 8px">What next?</div><div class="btnrow wrap">${tips.join('')}</div>` : '');
};
DQ.on('inbox', () => { $$('#inboxbox').forEach(b => b.innerHTML = UI.inboxHtml() || '<p class="sm dim" style="margin:0">All settled.</p>'); $$('.wb-decide-h').forEach(h => { const n = (S().inbox || []).length; h.innerHTML = `<span class="k">${n ? `Decide · ${n} still waiting` : 'All decided'}</span>${n ? '<small>Pick one choice for each. Each button says what it does.</small>' : ''}`; }); UI.renderHud(); if (UI.view === 'overview' && !(S().inbox || []).length && !document.querySelector('.modal #inboxbox')) UI.refresh(); });
/* results stay until you move on: another page, or closing the welcome-back pop-up */
{ const go0 = DQ.go; DQ.go = (...a) => { if (a[0] !== UI.view) DQ.eventResults = [], DQ.eventDisplayOrder=[]; return go0(...a); };
  const close0 = DQ.closeModal; DQ.closeModal = (...a) => { if (document.querySelector('.modal #inboxbox')) DQ.eventResults = [], DQ.eventDisplayOrder=[]; return close0(...a); }; }

/* ---------- Combat build pieces ---------- */
const dchip = (t, cls) => { const d = D.DTYPES[t]; return `<span class="dchip ${cls}" style="--c:${d.col}" data-tip="text:${d.name}">${ico(d.ic)}${d.name}</span>`; };
UI.weakChips = m => {
  if (!DQ.weakKnown(m)) return `<span class="dchip unk" data-tip="text:${D.STUDY_KILLS} defeats reveal weaknesses">? weakness</span>`;
  const w = DQ.weakOf(m); return w.weak.map(t => dchip(t, 'weak')).join('') + w.resist.slice(0, 2).map(t => dchip(t, 'res')).join('');
};
UI.weaponLine = () => {
  const wt = D.weaponType(), W = D.WTYPES[wt], dt = DQ.myDtype();
  const spells = DQ.skillUnlocked('magic') ? `<div class="chips spellpick">${D.SPELLS.filter(sp => DQ.lvl('magic') >= sp.lvl).map(sp => { const el = D.DTYPES[D.SPELL_EL[sp.id]]; return `<button class="chip ${DQ.spellOn() && S().spell === sp.id ? 'on' : ''}" style="--c:${el.col}" data-do="spell" data-a="${sp.id}">${ico(el.ic)}${sp.name}<small>${el.name} · ${sp.runes} rune${sp.runes > 1 ? 's' : ''}</small></button>`; }).join('')}<button class="chip ${DQ.spellOn() ? '' : 'on'}" data-do="spelltoggle" aria-pressed="${!DQ.spellOn()}" data-tip="text:Stop casting and keep your runes. Your weapon fights on as usual.">No spell</button></div>` : '';
  return `<div class="wline"><span class="tag">${W.name}</span> ${dt ? dchip(dt, '') : ''} <small class="mono">${(DQ.combatInterval() / 1000).toFixed(2)}s per attack</small></div><small class="dim">${W.note}. Change weapons on the Hero page.${DQ.skillUnlocked('magic') ? ' Your spell, beside any weapon:' : ''}</small>${spells}`;
};
UI.abilityPanel = () => {
  /* Slots first, each empty slot pointing at abilities you can use now; future abilities sit in their own tab so they
     stay discoverable without crowding a beginner's screen. */
  const on = S().abilities || [], slots = DQ.abilSlots(), tab = UI.tab.abil || 'ready';
  const ready = D.ABIL.filter(a => DQ.abilUnlocked(a)), future = D.ABIL.filter(a => !DQ.abilUnlocked(a)).sort((x, y) => (DQ.skillUnlocked(x.skill) ? 0 : 1) - (DQ.skillUnlocked(y.skill) ? 0 : 1) || (x.lvl - DQ.lvl(x.skill)) - (y.lvl - DQ.lvl(y.skill)));
  const card = a => { const unl = DQ.abilUnlocked(a), sel = on.includes(a.id), active = DQ.ability(a.id), why = !unl ? (a.needShort || `${D.SK[a.skill].name} ${a.lvl}`) : sel && !active ? (a.needShield && !S().equip.shield ? 'needs a shield' : `${a.style} only`) : '';
    return `<button class="abil ${sel ? 'on' : ''} ${unl ? '' : 'locked'} ${sel && !active ? 'idle' : ''}" data-do="abil" data-a="${a.id}" ${unl ? '' : 'disabled'} aria-pressed="${sel}" data-tip="text:${esc(a.name)}: ${esc(a.text)}">${ico(unl ? a.ic : 'lock')}<span><b>${unl ? (sel ? 'Unslot ' : 'Slot ') : ''}${a.name}</b><small>${unl ? (sel ? (why ? `Equipped · ${why}` : 'Equipped') : (a.style ? DQ.cap(a.style) : 'Any style')) : `Unlocks at ${why}`}</small></span></button>`; };
  const slotRow = Array.from({ length: slots }, (_, i) => { const a = D.ABIL.find(x => x.id === on[i]); return a ? `<span class="abil-slot full">${ico(a.ic)}<b>${a.name}</b></span>` : `<span class="abil-slot empty">${ico('plus' in (DQ.ICONS || {}) ? 'plus' : 'star')}<span>${ready.length ? 'Empty slot · choose below' : 'Empty slot · first ability at ' + (future.find(x => !x.trial) ? `${D.SK[future.find(x => !x.trial).skill].name} ${future.find(x => !x.trial).lvl}` : '')}</span></span>`; }).join('');
  const list = tab === 'future' ? future : ready;
  return `<section class="panel abilp"><div class="phead"><h2>Abilities</h2><small class="mono">${on.length} / ${slots} slots</small></div>
    <div class="abil-slots">${slotRow}</div>
    <div class="tabs abil-tabs" role="tablist"><button class="tab ${tab === 'ready' ? 'on' : ''}" role="tab" aria-selected="${tab === 'ready'}" data-do="tab" data-a="abil" data-b="ready">Ready to use <b class="mono">${ready.length}</b></button><button class="tab ${tab === 'future' ? 'on' : ''}" role="tab" aria-selected="${tab === 'future'}" data-do="tab" data-a="abil" data-b="future">Future <b class="mono">${future.length}</b></button><button class="tab ${tab === 'tech' ? 'on' : ''}" role="tab" aria-selected="${tab === 'tech'}" data-do="tab" data-a="abil" data-b="tech">Techniques <b class="mono">${(D.TECHNIQUES || []).filter(t => DQ.lvl(t.skill) >= t.lvl).length}/${(D.TECHNIQUES || []).length}</b></button></div>
    <div class="abils">${tab === 'tech' ? `<p class="dim sm tech-note">Techniques are always on once learned. They need no slot.</p>` + (D.TECHNIQUES || []).map(t => { const got = DQ.lvl(t.skill) >= t.lvl; return `<div class="abil tech ${got ? 'on' : 'locked'}">${ico(got ? t.skill : 'lock')}<span><b>${esc(t.name)}</b><small>${esc(t.text)} · ${got ? 'Learned' : `${D.SK[t.skill].name} ${t.lvl}`}</small></span></div>`; }).join('') : list.length ? list.map(card).join('') : `<p class="dim sm">${tab === 'ready' ? 'No abilities yet. Train combat skills: the Future tab shows when each one unlocks.' : 'Every ability is unlocked.'}</p>`}</div>
    <p class="hint">${slots < 3 ? 'Slot 3: Combat 40' : slots < 4 ? 'Slot 4: Combat 70' : ''}</p></section>`;
};
UI.forecastResults = {};
const showForecast = (id, text) => {
  UI.forecastResults[id] = text;
  const el = document.getElementById('fc-' + id);
  if (el) el.textContent = text;
};
/* The boss card (owner, 11 Dec 2026: "SO much text and also doesn't pass accessibility"): one line per thing that
   decides the fight (weapon, armour, food, its special), each with a mark, a few words and the one button that fixes
   it; the advice's full sentence, the counters and the rage live in tooltips. Nothing is said twice. */
UI.lastForecast = {};
const fixLabel = x => x.action === 'equip' ? 'Equip' : x.action === 'boardspell' ? 'Ready' : x.action === 'abil' || x.action === 'abilswap' ? (x.b ? 'Swap' : 'Slot') : x.a === 'shop' ? 'Shop' : x.a === 'bank' ? 'Bank' : x.a === 'character' ? 'Gear' : x.a === 'combat' ? 'Abilities' : D.SK[x.a] ? D.SK[x.a].name : x.action === 'route' ? 'Get' : 'Go';
const fixBtn = x => x && x.action && !x.info ? `<button class="btn sm bk-fix" data-do="${x.action}" data-a="${esc(x.a || '')}"${x.b ? ` data-b="${esc(x.b)}"` : ''} data-tip="text:${esc(x.title)}. ${esc(x.text)}">${fixLabel(x)}</button>` : '';
UI.bossReadiness = (m, fc) => {
  const adv = DQ.prepAdvice(m.id, fc || UI.lastForecast[m.id]), pick = (...keys) => adv.find(x => keys.some(k => x.key === k || String(x.key || '').startsWith(k + ':')));
  const row = (tone, label, text, fix, tip) => `<li class="bk-row ${tone}"${tip ? ` data-tip="text:${esc(tip)}"` : ''}><span class="bk-mark" aria-hidden="true">${tone === 'ok' ? '✓' : tone === 'warn' ? '!' : '•'}</span><b>${label}</b><span class="bk-txt">${text}</span>${fixBtn(fix)}</li>`;
  const rows = [];
  { const w = DQ.weakOf(m), dt = DQ.myDtype(), nm = t => D.DTYPES[t] ? D.DTYPES[t].name.toLowerCase() : t, weak = w.weak.map(nm).join(' or ');
    const fix = pick('weak', 'upgrade');
    if (m.id === 'hollowking') rows.push(row('info', 'Weapon', 'Its weak spot changes each phase', fix));
    else if (w.weak.includes(dt)) rows.push(row('ok', 'Weapon', `Your ${nm(dt)} hits its weak spot`, pick('upgrade')));
    else if (w.resist.includes(dt)) rows.push(row('warn', 'Weapon', `It shrugs off ${nm(dt)}${weak ? ` · weak to ${weak}` : ''}`, fix));
    else rows.push(row(fix ? 'warn' : 'info', 'Weapon', weak ? `Weak to ${weak}` : `${DQ.cap(nm(dt))} does normal damage`, fix)); }
  { const slots = ['head', 'body', 'legs', 'shield'].filter(k => k !== 'shield' || !(S().equip.weapon && D.ITEMS[S().equip.weapon].two)), worn = slots.filter(k => S().equip[k]).length;
    rows.push(row(worn === slots.length ? 'ok' : 'warn', 'Armour', worn === slots.length ? 'Every piece worn' : `${worn} of ${slots.length} pieces worn`, pick('equip', 'buy'))); }
  { const heal = DQ.foods().reduce((hp, id) => hp + D.ITEMS[id].heal * DQ.have(id), 0), target = Math.round(DQ.maxHp() * 2.5), auto = S().settings.autoEat;
    const low = heal < target, tone = !auto || low ? 'warn' : 'ok';
    rows.push(row(tone, 'Food', !auto ? 'Auto-eat is off' : low ? `${fmt(heal)} of ${fmt(target)} healing` : `${fmt(heal)} healing packed`, pick('food', 'rest'))); }
  const sp = m.boss && m.boss.special;
  if (sp) { const answers = ['bash', 'ward', 'brace'].filter(id => (S().abilities || []).includes(id) && DQ.ability(id)), B = D.BOSSMECH[m.id];
    const nth = n => n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th');
    const tip = `${sp.name}: every ${nth(sp.every)} attack, a sure hit of about ${Math.round(m.max * sp.mult)} before armour. Brace halves it; Shield Bash or Arcane Ward stops it.${B && B.text ? ' ' + B.text : ''}`;
    rows.push(row(answers.length ? 'ok' : 'warn', esc(sp.name), answers.length ? `${D.AB[answers[0]].name} ${answers[0] === 'brace' ? 'halves' : 'stops'} it` : `Every ${nth(sp.every)} attack lands in full`, pick('abil'), tip)); }
  return `<ul class="boss-check" aria-label="Ready for ${esc(m.name)}?">${rows.join('')}</ul>`;
};
UI.bossIntel = m => D.BOSSMECH[m.id] ? `<div class="intel">${UI.bossReadiness(m)}</div>` : '';
/* Scout and Odds, the secondary actions, sit with the main button in one row at the foot of a boss card. */
UI.bossActs = m => {
  const scout = DQ.scoutKnown && !DQ.scoutKnown(m.id) && D.BOSSMECH[m.id] ? `<button class="btn sm" data-do="scoutboss" data-a="${m.id}" data-tip="text:Watch it for 45 seconds to learn your real odds. Stops your current task.">${ico('paw')}Scout · 45 s</button>` : '';
  return `${scout}<button class="btn sm" data-do="forecast" data-a="${m.id}" data-tip="text:Simulate the fight with what you wear and carry now. Not a guarantee.">${ico('clock')}Odds</button><span id="fc-${m.id}" class="bk-fc" aria-live="polite">${esc(UI.forecastResults[m.id] || '')}</span>`;
};
DQ.tips.mon = (orig => id => { const m = D.MON[id]; let h = orig ? orig(id) : ''; if (DQ.weakKnown(m)) { const w = DQ.weakOf(m); h += `<div>Weak: ${w.weak.map(t => D.DTYPES[t].name).join(', ') || 'nothing'}</div><div class="dim">Resists: ${w.resist.map(t => D.DTYPES[t].name).join(', ') || 'nothing'}</div>`; } else h += `<div class="dim">${D.STUDY_KILLS} defeats reveal weaknesses.</div>`; return h; })(DQ.tips.mon);

/* ---------- Queue buttons on every task card ---------- */
const origRender = UI.render;
UI.render = fresh => {
  origRender(fresh);
  $$('#view .card[data-do="act"]:not(.locked)').forEach(c => { const s = document.createElement('span'); s.className = 'qadd'; s.setAttribute('role', 'button'); s.dataset.do = 'queueadd'; s.dataset.a = c.dataset.a; s.dataset.b = c.dataset.b; s.dataset.tip = 'text:Add to your queue'; s.innerHTML = ico('arrow'); c.appendChild(s); });
};

/* ---------- Actions ---------- */
Object.assign(UI.DO, {
  plan: () => UI.openPlan(),
  setpace: a => { if (!DQ.act) return; DQ.act.pace = a; S().act.pace = a; S().lastPace = a; DQ.act.dur = DQ.actDur(DQ.act); DQ.sfx('tab'); replan(); },
  setrule: a => { if (!DQ.act) return; DQ.act.rule = a; S().act.rule = a; DQ.act.count = 0; DQ.act.elapsed = 0; const sk = DQ.actSkill(DQ.act); DQ.act.lvlTarget = sk ? DQ.lvl(sk) + 1 : 0; S().act.lvlTarget = DQ.act.lvlTarget; DQ.sfx('tab'); replan(); },
  setlevelstop: () => {
    const input = $('#plan-target-level');
    if (!DQ.act || !input || !input.reportValidity()) return;
    const level = input.valueAsNumber, skill = DQ.actSkill(DQ.act);
    if (!skill || !Number.isInteger(level) || level <= DQ.lvl(skill) || level > 99) return;
    for (const act of [DQ.act, S().act]) Object.assign(act, { rule: 'level', lvlTarget: level });
    DQ.save();
    replan();
    $('[data-do="setlevelstop"]')?.focus();
  },
  defpace: a => { S().defPace = a; DQ.sfx('tab'); replan(); },
  /* queueing asks how long, as plain buttons, so a chain is planned in one go: "200 oak logs, then planks" */
  queueadd: (a, b) => { if (!DQ.planUnlocked()) return DQ.toast(`The task queue unlocks at Hero level ${D.PLAN_ADV}`, true);
    const Q = S().queue || [], slots = DQ.queueSlots(), full = Q.length >= slots, label = DQ.actLabel({ kind: a, id: b });
    const m = DQ.modal({ title: `Queue: ${label}`, body: `<p class="sm">${DQ.act ? `Starts after <b>${esc(DQ.actLabel())}</b>.` : 'Starts now.'}</p>
      <div class="k">How long?</div><div class="chips rules queue-rules">${D.STOP_RULES.map(([k, n]) => `<button class="chip" data-do="queuepick" data-a="${a}" data-b="${b}" data-c="${k}" ${full ? 'disabled' : ''}>${k === 'none' && a === 'recipe' ? 'Until supplies run out' : n}</button>`).join('')}</div>
      <p class="hint">Queue <b class="mono">${Q.length} / ${slots}</b>${full ? ' · full' : ''}${Q.length ? ` · queued: ${Q.map(t => esc(DQ.actLabel(t))).join(', ')}` : ''}</p>`, actions: [{ label: 'Cancel' }] }); m.classList.add('queuemodal'); },
  queuepick: (a, b, t) => { DQ.closeModal(); DQ.queueAdd(a, b, (t && t.dataset && t.dataset.c) || 'time:30'); },
  qquick: (a, b) => { DQ.queueAdd(a, b, 'none'); DQ.closeModal(); },
  qdel: a => { S().queue.splice(+a, 1); DQ.emit('queue'); },
  qup: a => { const Q = S().queue, i = +a; if (i > 0) { [Q[i - 1], Q[i]] = [Q[i], Q[i - 1]]; DQ.emit('queue'); } },
  qclear: () => { S().queue = []; DQ.emit('queue'); },
  decide: (a, b) => DQ.resolveEvent(a, b),
  abil: a => { if (DQ.toggleAbility(a)) { DQ.sfx('equip'); UI.render(false); } },
  abilswap: (off, on) => { const L = DQ.S.abilities || []; if (L.includes(off)) DQ.toggleAbility(off); if (on && DQ.data.AB[on] && !(DQ.S.abilities || []).includes(on)) DQ.toggleAbility(on); DQ.sfx('equip'); DQ.save && DQ.save(); UI.render(false); },
  eatstep: d => { const st = S().settings; st.eatAt = Math.max(30, Math.min(70, (st.eatAt || 50) + (+d || 0))); UI.render(false); },
  comparegear: (a, b) => {
    const el = document.getElementById('fc-' + a); if (!el) return;
    showForecast(a, 'Comparing builds…');
    setTimeout(() => {
      const current = DQ.forecast(a), candidate = DQ.forecast(a, b);
      if (!current || !candidate || current.blocked || candidate.blocked) { showForecast(a, 'This build cannot start the fight. Check level, location and ammunition.'); return; }
      showForecast(a, `Current build: ${current.wins}/${current.trials} wins. With ${D.ITEMS[b].name}: ${candidate.wins}/${candidate.trials} wins. Simulated estimate at your current health and food, not a guarantee; equipment stays as equipped.`);
    }, 30);
  },
  forecast: a => {
    showForecast(a, 'Simulating…');
    setTimeout(() => {
      const r = DQ.forecast(a);
      if (!r || r.blocked) return showForecast(a, 'Cannot fight it right now. Check level, location and ammunition.');
      const pct = Math.round(r.winRate * 100); UI.lastForecast[a] = r;
      showForecast(a, `${pct >= 80 ? 'Favourable' : pct >= 40 ? 'Even' : 'Risky'}: ${r.wins} of ${r.trials} simulated wins${r.wins ? ` · about ${Math.round(r.avgMs / 1000)} s` : ''}`);
    }, 30);
  },
});
document.addEventListener('change', e => {
  const t = e.target, k = t.dataset && t.dataset.in; if (k !== 'qrule' && k !== 'qpace') return;
  const q = S().queue[+t.dataset.i]; if (!q) return; if (k === 'qrule') q.rule = t.value; else q.pace = t.value; DQ.emit('queue');
});
})();
