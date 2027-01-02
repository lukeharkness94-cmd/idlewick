/* Simple Combat page: the fight, your fighting style with each combat skill's level and progress on it, your ability
   slots and your food are on screen, beside the creatures to fight (Nov 2026: what you act on is never hidden).
   Reference detail (combat level breakdown, the full and future ability list, the selected creature's preparation, the
   boss and loot) opens from buttons as a live pop-up: the full panel is still drawn by the page (hidden), and the
   pop-up re-reads it after every change, so buttons inside it work and update in place. */
(() => {
  const DQ = window.DQ, UI = DQ.ui, { esc, ico } = DQ;
  /* Each button shows its key state, so most checks need no click: the danger of the creature you are looking at,
     how much food you carry and whether auto-eat is on, how many ability slots are filled, how many gear slots are
     worn, and whether the boss is within reach. A warning tone marks the one that needs attention. */
  const S = () => DQ.S, D = DQ.data;
  const foodHeal = () => (DQ.foods ? DQ.foods() : []).reduce((n, id) => n + DQ.have(id) * (D.ITEMS[id].heal || 0), 0);
  const focus = () => DQ.combatFocus && DQ.combatFocus();
  const bossOf = () => (D.MONLIST || []).find(m => m.boss && m.town === S().town);
  const POPS = [
    { key: 'prep', label: 'Prepare', ic: 'info', title: 'Preparation', from: '.combat-side .battle-brief',
      badge: () => { const m = DQ.combatPick(), open = m ? null : DQ.combatArea(), d = m && DQ.dangerOf ? DQ.dangerOf(m) : null; return d ? { t: d.label, tone: d.key === 'easy' ? 'ok' : d.key === 'deadly' || d.key === 'hard' ? 'bad' : 'warn' } : null; } },
    { key: 'gear', label: 'Equipment', ic: 'bag', title: 'Equipment', go: 'character',
      badge: () => { const slots = ['head', 'body', 'legs', 'shield', 'weapon', 'amulet', 'ring'], n = slots.filter(k => S().equip[k]).length; return { t: `${n}/${slots.length} worn`, tone: n < 4 ? 'warn' : '' }; } },
    { key: 'food', label: 'Food', bar: false, ic: 'heart', title: 'Food', from: '.combat-col .combat-supplies',
      badge: () => { const h = foodHeal(); return { t: h ? `${h} health${S().settings.autoEat ? ', auto' : ''}` : 'None', tone: h ? '' : 'bad' }; } },
    { key: 'abilities', label: 'Abilities', bar: false, ic: 'star', title: 'Abilities', from: '.combat-col .abilp',
      badge: () => { const n = (S().abilities || []).length, m = DQ.abilSlots ? DQ.abilSlots() : 0; return m ? { t: `${n}/${m}`, tone: n < m && D.ABIL.some(a => DQ.abilUnlocked(a) && !(S().abilities || []).includes(a.id)) ? 'warn' : '' } : null; } },
    { key: 'skills', label: 'Combat level', bar: false, ic: 'attack', title: 'Combat level', from: '.combat-col .fighter', badge: () => ({ t: 'Lv ' + DQ.combatLvl() }) },
    { key: 'boss', label: 'Boss', ic: 'trophy', title: 'Boss', from: '.combat-side .bosscard',
      badge: () => { const b = bossOf(); if (!b) return null; const done = !!(S().towns && S().towns[S().town] && S().towns[S().town].boss), ok = DQ.combatLvl() >= b.boss.req; return done ? { t: 'Defeated' } : { t: ok ? 'Ready' : `Combat ${b.boss.req}`, tone: ok ? 'ok' : '' }; } },
    { key: 'loot', label: 'Loot', ic: 'pouch', title: 'Loot', from: '.combat-side .lootp' },
  ];
  const byKey = k => POPS.find(p => p.key === k);
  let open = null;
  const bodyOf = key => { const el = document.querySelector('#view ' + byKey(key).from); if (!el) return '';
    const supply = key === 'boss' && DQ.act?.id !== (bossOf()?.id) ? UI.fightSupplyEntry?.() : '';
    const card = el.cloneNode(true);
    if (supply) for (const button of card.querySelectorAll('[data-do="act"][data-a="fight"]')) button.disabled = true;
    return `<div class="combat-pop">${supply || ''}${card.outerHTML}</div>`; };
  const refresh = () => {
    if (!open) return; const m = document.querySelector('.modal[data-more]');
    if (!m) { open = null; return; }
    if (!document.querySelector('#view .combat-dashboard')) { open = null; DQ.closeModal(); return; }
    const b = m.querySelector('.m-body'), html = bodyOf(open); if (b && html) { b.innerHTML = html; UI.upd && UI.upd(); }
  };
  UI.DO.combatmore = key => {
    const p = byKey(key); if (!p) return; if (p.go) { DQ.go(p.go); return; } const html = bodyOf(key); if (!html) return;
    const m = DQ.modal({ title: p.title, body: html, wide: true });
    m.dataset.more = key; open = key; UI.upd && UI.upd();
  };
  /* Layout D (Nov 2026, chosen by the player from four concepts): 1 Choose on the left (areas and creatures, the boss
     at the foot); on the right 2 a one-line Ready check (danger, food, gear, with Details and Loot), 3 the fight as
     the biggest thing on screen, and under it one action bar: Train (each style with its skill level), Abilities
     (slots and every ability you can slot) and Food. The stage gives way on small screens, never the action bar. */
  const dashHas = sel => !!document.querySelector('#view .combat-dashboard ' + sel);
  /* how long your food lasts against this creature (a dry-run forecast with your gear); opens the food plan */
  const foodPill = (heal, tight) => { if (isFinite(DQ.mealsLeft())) return ''; /* the Food panel counts this fight's meals */ let e = null; try { e = DQ.expedition && DQ.expedition(); } catch (x) { e = null; }
    if (!heal && !DQ.combatPick()) return `<span class="rl-i warn cx-pick" data-tip="text:No food packed. Pick a creature to plan how much to bring">! ${ico('food')} No food packed</span>`;
    if (!heal) return `<button class="rl-i warn" data-do="planfood" data-a="60" data-tip="text:No food packed. Plan some for a longer trip">! ${ico('food')} None</button>`;
    if (!DQ.combatPick()) return `<span class="rl-i cx-pick">${ico('food')} Pick a creature to see how long your food lasts</span>`;
    if (!e || e.unknown) return `<button class="rl-i ok" data-do="planfood" data-a="60" data-tip="text:Food heals ${heal} health in all">✓ ${ico('food')} ${heal} hp</button>`;
    if (e.died) return `<button class="rl-i warn" data-do="planfood" data-a="60" data-tip="text:${esc(DQ.monName(e.m))} beats you however much you eat. Wear better armour or pick a weaker creature">! ${ico('food')} Too strong</button>`;
    const low = e.minutes < 30, long = DQ.expeditionSpan(e.minutes), said = (/^\d/.test(long) ? 'about ' : '') + long; return `<button class="rl-i ${low ? 'warn' : 'ok'}" data-do="planfood" data-a="60" data-tip="text:Food lasts ${esc(said)} vs ${esc(DQ.monName(e.m))}. Click to plan">${low ? '!' : '✓'} ${ico('food')} ${esc(said.replace(/^./, c => c.toUpperCase()))}</button>`; };
  /* ---------- Layout E (Dec 2026, from the player: "the combat screen looks poor again"). One header bar names what you
     are fighting or looking at, with its danger, your food and gear, the reference buttons and the one main button
     (Explore, Retreat or Challenge). Under it the fight, on a calm backdrop of the area itself, and under that three
     equal panels: fighting style, food, abilities. Where to fight stays on the left, the boss directly under the
     challenges. No numbered steps, no second bar inside the fight. ---------- */
  const areaKey = () => { const a = DQ.act && DQ.act.kind === 'fight' && DQ.act.area, R = DQ.backdropKeys ? DQ.backdropKeys() : [];
    if (a && R.includes(a)) return a; const m = focus(), ar = m && DQ.areaForMonster && DQ.areaForMonster(m.id); if (ar && R.includes(ar.id)) return ar.id;
    const t = S().town; return R.includes(t + ':0') ? t + ':0' : R.includes(t + ':1') ? t + ':1' : null; };
  const header = () => {
    const m = DQ.combatPick(), open = m ? null : DQ.combatArea(), d = m && DQ.dangerOf ? DQ.dangerOf(m) : null, heal = foodHeal(), slots = ['head', 'body', 'legs', 'shield', 'weapon', 'amulet', 'ring'], worn = slots.filter(k => S().equip[k]).length;
    const fighting = DQ.act && DQ.act.kind === 'fight', fm = fighting && D.MON[DQ.act.id], tm = fm || m;
    const met = tm && ((S().beast.kills[tm.id] || 0) > 0 || fighting), nm = tm ? (met ? tm.name : 'Unknown creature') : open ? open.name : 'Choose where to fight';
    const area = tm ? !tm.boss && !tm.mini && DQ.areaForMonster ? DQ.areaForMonster(tm.id) : null : open, areaName = fighting && DQ.act.area && D.AREAS ? ((Object.values(D.AREAS).flat().find(x => x.id === DQ.act.area) || {}).name || '') : area ? area.name : '';
    const tone = d ? (d.key === 'easy' ? 'ok' : d.key === 'fair' ? 'warn' : 'bad') : '';
    const go = fighting ? `<button class="btn cx-go" data-do="stop">Retreat</button>`
      : tm && (tm.boss || tm.mini || tm.tower) ? (DQ.combatLvl() >= ((tm.boss || tm.mini).req || 0) ? `<button class="btn primary cx-go" data-do="act" data-a="fight" data-b="${tm.id}">Challenge</button>` : `<button class="btn cx-go" disabled>Combat ${(tm.boss || tm.mini).req}</button>`)
      : area ? `<button class="btn primary cx-go" data-do="huntarea" data-a="${area.id}">Explore ${esc(area.name)}</button>` : '';
    return `<div class="ready-line cx-head tone-${tone || 'none'}"><div class="arena-ctl cx-title"${fighting ? ' hidden' : ''}>${tm ? `<b>${esc(nm)}${areaName ? `<span class="cx-area">, ${esc(areaName)}</span>` : ''}</b><span class="lvchip">Lv ${tm.cl}</span>` : `<b>${nm}</b>`}</div>
      <div class="cx-chips">${d ? `<span class="rl-i ${tone}" data-tip="text:${esc(d.label)}: ${esc(d.why || '')}" aria-label="${esc(d.label)}">${tone === 'ok' ? '✓' : '!'} ${ico('skull')} ${esc(d.label.replace(/ danger$/, ''))}</span>` : ''}${foodPill(heal, false)}<button class="rl-i ${worn < 4 ? 'warn' : 'ok'}" data-do="combatgear" data-tip="text:Equipment: view and change your equipped gear here" aria-label="Equipment ${worn} of ${slots.length} worn">${S().equip.weapon?DQ.itemIco(D.ITEMS[S().equip.weapon]):ico('bag')} ${worn}/${slots.length}</button></div>
      <div class="cx-tools">${tm ? `<button class="btn sm" data-do="guide" data-a="${tm.id}" aria-label="Guide">${ico('book')}<span class="cx-tl">Guide</span></button>` : ''}${dashHas(byKey('prep').from) ? `<button class="btn sm" data-do="combatmore" data-a="prep" aria-label="Details">${ico('info')}<span class="cx-tl">Details</span></button>` : ''}${dashHas(byKey('loot').from) ? `<button class="btn sm" data-do="combatmore" data-a="loot" aria-label="Loot">${ico('pouch')}<span class="cx-tl">Loot</span></button>` : ''}</div>${go}</div>`;
  };
  UI.updateCombatHeader=()=>{const el=document.querySelector('#view .ready-line');if(el)el.outerHTML=header();};
  /* Entry rules mirror startAct: level and current combat preparation, not a win prediction. */
  /* the next boss in a few plain lines (owner, 22 Dec 2026): each thing once, in words a person would use */
    const bossEntry = b => {
    const level = DQ.combatLvl(), required = b.boss.req, prep = DQ.openingCombatNeed?.(), supply = DQ.fightSupplyNeed?.();
    const him = (b.boss.short || b.name).replace(/^The /, 'the '), Him = him.charAt(0).toUpperCase() + him.slice(1);
    const done = !!S().towns?.[b.town]?.boss, available = level >= required && !prep && !supply;
    const line = (ok, text) => `<span class="bf-check ${ok ? 'met' : 'unmet'}"><span>${esc(text)}</span></span>`;
    const checks = (level < required ? line(false, `Needs combat ${required}. You’re ${level}.`) : done ? line(true, `You’ve beaten ${him} before.`) : available ? line(true, `You can take ${him} on now.`) : '') + (prep ? line(false, prep.title || prep.detail) : '') + (supply ? line(false, supply.reason) : '');
    const types = DQ.weakKnown?.(b) ? DQ.weakOf(b) : { weak: [], resist: [] }, names = xs => xs.map(k => (D.DTYPES[k]?.name || k).toLowerCase()).join(' or ');
    const mine = DQ.myDtype?.(), weapon = b.id === 'hollowking' ? `${Him}’s weak spot changes as he gets hurt` : types.weak.includes(mine) ? `Your weapon hits ${him}’s weak spot` : types.weak.length ? `Weak to ${names(types.weak)}` : 'No weak spot you know of';
    const heal = foodHeal(), target = Math.round(DQ.maxHp() * 2.5), plan = DQ.mealPlan(b), low = plan ? plan.n < plan.cap : heal < target, food = (plan ? (low ? plan.n ? `You’ve packed ${plan.n} of the ${plan.cap} meals you can eat.` : `No food packed. You can eat ${plan.cap} times.` : `You have the ${plan.cap} meals you can eat`) : heal >= target * 2 ? 'You have more than enough food' : heal >= target ? 'You have enough food' : heal > 0 ? `Your food heals ${DQ.fmt(heal)}. Bring about ${DQ.fmt(target)}.` : `No food packed. Bring enough to heal ${DQ.fmt(target)}.`) + (S().settings.autoEat ? '' : ' Auto-eat is off.');
    const sp = b.boss.special, special = sp ? `${sp.name} every ${sp.every} attacks` : 'No special attack';
    const t = D.TOWN[b.town], next = D.TOWNS[t.idx + 1], payoff = done || !next ? '' : DQ.townUnlocked(next.id) ? `The road to ${next.name} is already open` : `Beat ${him} to reach ${next.name}`;
    const row = (ic, text, cls = '') => `<span class="bf-prep-line ${cls}">${ico(ic)}<span>${esc(text)}</span></span>`;
    const advice = `<span class="bf-advice">${row('attack', weapon)}${row('food', food)}${row('clock', special, 'bf-expanded')}</span>`;
    return { available, html: `<span class="bf-main"><span class="bf-portrait" aria-hidden="true">${DQ.monSprite(b, 56)}</span><span class="bf-copy"><span class="bf-heading"><b>${esc(b.boss.short || b.name)}</b></span><span class="bf-checklist">${checks}</span><span class="bf-expanded bf-boss-stats">Level ${b.cl}, ${b.hp} health, hits for up to ${b.max}</span></span></span>${advice}${payoff ? `<span class="bf-payoff">${ico('map')}<span>${esc(payoff)}</span></span>` : ''}<span class="bf-compact-note" data-tip="text:${esc(`${weapon}. ${food.replace(/\.$/, '')}. ${special}.${payoff ? ` ${payoff}.` : ''}`)}">${esc(low ? food : weapon)}</span><span class="bf-detail">${available ? done ? `Fight ${him} again` : `Fight ${him}` : `Look ${him} up`}</span>` };
  };
  UI.B.mealsleft = el => { const n = DQ.mealsLeft(); UI.set(el, isFinite(n) ? n ? `${n} meal${n === 1 ? '' : 's'} left` : 'No meals left' : ''); el.classList.toggle('out', n === 0); };
  UI.B.bossentry = (el, id) => { const b = D.MON[id]; if (!b?.boss) return; const state = bossEntry(b); if (el._bossEntry !== state.html) { el.innerHTML = state.html; el._bossEntry = state.html; } };
  const bossBtn = withMinis => { const b = bossOf(), p = byKey('boss'); if (!b || !dashHas(p.from)) return '';
    return `<button type="button" class="boss-foot" data-do="combatmore" data-a="boss" data-b="bossentry:${b.id}">${bossEntry(b).html}</button>`; };

  const trainPanel = strip => {
    const w = strip.querySelector('.ss-weapon'), btns = [...strip.querySelectorAll('.ss-btn')];
    const hp = `<span class="ss-hp" data-tip="text:Health is how much you can take. It grows each time a creature falls${DQ.lvl('hitpoints') >= D.SECOND_WIND.lvl ? '. When it gets low in a fight you get a second wind, and Tactics is where you choose what that does' : '; at Health ' + D.SECOND_WIND.lvl + ' you learn Second wind'}.">${ico('hitpoints')}<span>Health <b class="mono" data-b="lvl:hitpoints"></b><span class="bar ss-xp"><i data-b="xpbar:hitpoints"></i></span></span></span>`;
    const df = `<span class="ss-hp ss-def" data-tip="text:Defence turns blows aside and lets you wear heavier armour. It grows with every blow you block and every fight you come through.${DQ.lvl('defence') >= 40 ? ' Tactics is where you choose how you stand.' : ''}">${ico('defence')}<span>Defence <b class="mono" data-b="lvl:defence"></b><span class="bar ss-xp"><i data-b="xpbar:defence"></i></span></span></span>`;
    const at = `<span class="ss-hp ss-atk" data-tip="text:Attack is your base hit: level ${DQ.attackLvl()} hits for up to ${DQ.attackLvl()} before your weapon. It rises with every fight, whatever you hold.">${ico('attack')}<span>Attack <b class="mono" data-b="attacklvl"></b><span class="bar ss-xp"><i data-b="attackbar"></i></span></span></span>`;
    const cl = `<button class="ss-cl" data-do="combatmore" data-a="skills" data-tip="text:Combat level breakdown">${ico('attack')}<span>Combat <b class="mono" data-b="combat"></b><small>Breakdown</small></span></button>`;
    return `<section class="panel hud-train"><div class="kit-head"><span class="k">Fighting style</span>${w ? w.outerHTML : ''}</div><div class="style-strip" role="group" aria-label="Fighting style"><div class="cx-styles">${btns.map(b => b.outerHTML).join('')}${cl}</div><div class="cx-stats cx-attrs">${at}${df}${hp}</div></div></section>`; };
  const addBar = () => {
    const dash = document.querySelector('#view .combat-dashboard'); if (!dash || dash.dataset.d) return;
    const live = dash.querySelector('.combat-live'), strip = live && live.querySelector('.style-strip'), arena = live && live.querySelector('.encounter-arena'), ctl = live && live.querySelector('.arena-ctl'), tg = dash.querySelector('.combat-targets');
    if (!live || !strip) return; dash.dataset.d = '1'; dash.classList.add('combat-d', 'combat-x');
    if (tg) { tg.insertAdjacentHTML('afterbegin', '<div class="step-h">Where to fight</div>'); const minis = tg.querySelector('.wh-minis'); if (minis) minis.insertAdjacentHTML('afterend', bossBtn(true)); else tg.insertAdjacentHTML('beforeend', bossBtn(false)); }
    if (ctl) ctl.remove();
    live.insertAdjacentHTML('afterbegin', header());
    /* the fight stands on its own area, at a whole-number scale (4x), never the busy town */
    const k = areaKey(); if (arena && k && DQ.backdropUrl) { arena.style.backgroundImage = `linear-gradient(color-mix(in srgb,var(--panel) 18%,transparent),color-mix(in srgb,var(--panel) 34%,transparent)),url('${DQ.backdropUrl(k)}')`; arena.classList.add('cx-stage'); }
    strip.insertAdjacentHTML('beforebegin', `<div class="combat-hud">${trainPanel(strip)}${foodPanel()}${abilPanel()}</div>`); strip.remove();
  };
  const abilPanel = () => {
    const on = S().abilities || [], slots = DQ.abilSlots ? DQ.abilSlots() : 0, ready = D.ABIL.filter(a => DQ.abilUnlocked(a)), spare = ready.filter(a => !on.includes(a.id));
    const wst = DQ.weaponStyle(), next = D.ABIL.filter(a => !a.trial && !DQ.abilUnlocked(a) && (!a.style || a.style === wst)).sort((x, y) => (x.lvl - DQ.lvl(x.skill)) - (y.lvl - DQ.lvl(y.skill)))[0];
    /* a slotted ability says when it acts (4 Dec 2026): "Every 4th attack", "Specials" */
    const why = a => DQ.ability(a.id) ? ((DQ.trigShort && DQ.trigShort(a.id)) || (a.text.includes(': ') ? a.text.split(': ')[0] : 'In use')) : a.needShield && !S().equip.shield ? 'Needs a shield' : a.style ? `${DQ.cap(a.style)} only` : 'Idle';
    /* the tooltip says the ability once: its line, then when it acts only where the line does not already say so */
    const tileTip = a => { const w = why(a), said = a.text.startsWith(w) || (/special/i.test(w) && /special/i.test(a.text)); return `${a.name}: ${a.text}${said ? '' : `. ${DQ.ability(a.id) ? 'When: ' : ''}${w}`}`; };
    const slotHtml = Array.from({ length: slots }, (_, i) => { const a = D.ABIL.find(x => x.id === on[i]);
      return a ? `<button class="ab-tile on ${DQ.ability(a.id) ? '' : 'idle'}" data-do="abil" data-a="${a.id}" aria-pressed="true" data-tip="text:${esc(tileTip(a))}. Click to remove">${ico(a.ic)}<b>${esc(a.name)}</b><small>${esc(why(a))}</small></button>`
        : `<button class="ab-tile empty" data-do="combatmore" data-a="abilities" aria-label="Choose ability for slot ${i+1}" data-tip="text:${spare.length ? 'Choose an ability' : 'Slot ' + (i + 1)}">${ico('star')}<b>Empty</b><small>${spare.length ? 'Choose an ability' : 'Slot ' + (i + 1)}</small></button>`; }).join('');
    /* no slot filled: one short line in place of a row of empty tiles (visual sweep, 7 Dec 2026) */
    /* the next slot's level lives in the heading's tooltip (Keep it short, 6 Dec 2026) */
    const nextSlot = '';
    const nxt = next ? (() => { const need = D.XPF[next.lvl] || 1, have = S().xp[next.skill] || 0; return `<div class="ab-next"><span>${ready.length ? 'Next' : 'First ability'}: <b>${esc(next.name)}</b> at ${esc(D.SK[next.skill].name)} ${next.lvl}</span><span class="bar"><i style="width:${Math.min(100, Math.round(have / need * 100))}%"></i></span></div>`; })() : '';
    return `<section class="panel combat-abils"><div class="kit-head"><span class="k"${slots < 4 ? ` data-tip="text:Slot ${slots + 1} opens at Combat ${slots < 3 ? 40 : 70}"` : ''}>Abilities <b class="mono">${on.length}/${slots}</b></span><button class="linkish" data-do="combatmore" data-a="abilities">Manage</button></div>
      ${on.length ? `<div class="ab-slots">${slotHtml}</div>` : spare.length ? `<button class="btn sm ab-none" data-do="combatmore" data-a="abilities">${ico('star')}<span>${DQ.boardAuto && DQ.boardAuto() ? 'Auto picks your abilities each fight' : 'Choose abilities'}</span></button>` : ''}${nextSlot}${ready.length ? '' : nxt}</section>`;
  };
  /* two rows on the lowest pages, so the creatures above keep their names; and in a fight on any short page, so the tray never
     climbs over the two of you (26 Dec 2026) */
  const foodShown = () => { const h = innerHeight / (DQ.zoom || 1); return h < 880 || h < 1000 && DQ.act && DQ.act.kind === 'fight' ? 4 : 6; };
  UI.DO.foodmore = () => { const t = document.querySelector('#view .combat-food .food-tiles'); UI.foodAll = UI.foodAll ? 0 : Math.max(60, t ? t.offsetHeight : 160); UI.render(false);
    /* opened, it shows the foods that were hidden */
    const list = UI.foodAll && document.querySelector('#view .combat-food .food-tiles'), next = list && list.children[foodShown()]; if (next) list.scrollTop = next.offsetTop - list.children[0].offsetTop; };
  /* which food Auto-eat eats (owner, 27 Dec 2026): Best fit, or one food from the bag; with none of it left, a line asks for another */
  const eatPickHtml = foods => {
    const pick = DQ.eatPick(), out = pick && !DQ.have(pick);
    if (!foods.length && !pick) return '';
    const opts = [{ value: '', label: 'Best fit', note: 'The meal closest to what you’ve lost' }]
      .concat(foods.map(id => ({ value: id, label: D.ITEMS[id].name, icon: DQ.itemIco(D.ITEMS[id]), note: `${DQ.fmt(DQ.have(id))} in your bag, +${D.ITEMS[id].heal} HP each` , ...(id === pick ? { tip: `Auto-eat eats only your ${D.ITEMS[id].name.toLowerCase()}` } : {}) })));
    /* with none of the pick left, the closed dropdown itself asks for another, so the tray keeps its height */
    if (out) opts.push({ value: pick, label: 'Pick food', note: `No ${D.ITEMS[pick].name.toLowerCase()} left`, tip: `You have no ${D.ITEMS[pick].name.toLowerCase()} left, so Auto-eat eats nothing until you pick another food.` });
    const dd = UI.dropdown({ id: 'eatpick', label: 'Auto-eat', value: pick, act: { do: 'eatpick', a: 'x' }, options: opts });
    return `<div class="eat-pick${out ? ' out' : pick ? ' picked' : ''}">${dd}</div>`;
  };
  UI.foodPanelHtml = () => foodPanel();
  UI.DO.eatpick = (a, v) => { S().settings.eatPick = v && D.ITEMS[v] && D.ITEMS[v].heal ? v : ''; UI.render(false); };
  const foodPanel = () => {
    const foods = (DQ.foods ? DQ.foods() : []).filter(id => DQ.have(id) > 0), heal = foodHeal(), at = S().settings.eatAt || 50;
    /* six shown (four on the lowest pages), the rest behind + N more, which scrolls in the space they had: the tray never grows (owner, 22 Dec 2026) */
    const all = !!UI.foodAll && foods.length > foodShown(), hidden = foods.length - foodShown();
    const tiles = (all ? foods : foods.slice(0, foodShown())).map(id => { const it = D.ITEMS[id]; return `<button class="food-tile" data-do="eat" data-a="${id}" data-tip="item:${id}">${DQ.itemIco(it)}<span><b>${esc(it.name)} <span class="mono" data-b="count:${id}"></span></b><small>+${it.heal} HP each</small></span></button>`; }).join('');
    return `<section class="panel combat-food"><div class="kit-head"><span class="k" data-tip="text:Your food heals ${heal} health in all">Food${isFinite(DQ.mealsLeft()) ? `<b class="meals-left" data-b="mealsleft" data-tip="text:You can eat ${D.BOSS_MEALS} times the first time you fight a town’s boss. After you’ve beaten the boss, eat as much as you like."></b>` : ''}</span><button class="tog ${S().settings.autoEat ? 'on' : ''}" data-do="autoeat" aria-pressed="${!!S().settings.autoEat}"><span class="sw"></span>Auto-eat</button></div>
      <div class="food-tiles${all ? ' all' : ''}"${all && UI.foodAll > 1 ? ` style="max-height:${UI.foodAll}px"` : ''}>${tiles || `<div class="food-none">${UI.emptyState('plate', 'An empty plate.', 'No food packed. Cook fish or buy bread.', 'row')}</div>`}</div>${hidden > 0 ? `<button type="button" class="btn sm food-more" data-do="foodmore" aria-expanded="${all}">${all ? 'Show fewer' : `+ ${hidden} more`}</button>` : ''}
      <div class="eat-step" role="group" aria-label="Eat below this health">${eatPickHtml(foods)}<span>Eat below</span><button type="button" class="btn sm" data-do="eatstep" data-a="-10" aria-label="Eat at lower health">−</button><output class="mono">${at}%</output><button type="button" class="btn sm" data-do="eatstep" data-a="10" aria-label="Eat at higher health">+</button></div></section>`;
  };
  UI.DO.abilswap = id => { const on = S().abilities || []; if (on.length >= DQ.abilSlots()) DQ.toggleAbility(on[on.length - 1]); if (DQ.toggleAbility(id)) DQ.sfx && DQ.sfx('equip'); UI.render(false); };
  const render = UI.render;
  UI.render = fresh => { render(fresh); addBar(); refresh(); };
})();
