/* Idlewick: attuning a weapon (owner, 24 Dec 2026, programme step 5: "Hits that weak spot too"; docs/programme-2026-12-22.md
   part 5). At the enchanting bench five shards put an element on a weapon, for good until it is changed. From then on its
   hits also count as that element: a creature weak to fire takes the weak-spot bonus from a sword with fire on it, at the
   same bonus any weak spot gives (never more, and never resisted because of the element), so the most a prepared hero can
   do does not rise. From Enchanting 62 a weapon holds two. The element belongs to the weapon's kind, as its enchantment
   rank does: every handle and finish of an iron sword shares it. Saved in S.attune = { weaponId: ['fire'] }.
   DQ.countsAs(m, f, dtype, weapon) is the one rule: the engine, the foe card, the journal's tags, the boss advice and the
   damage estimate all ask it. It shows on the weapon's own drawing (js/hand_elements.js), in the hand on the fight stage
   (js/combat_motion.js), and once a fight, when it first finds the weak spot, in a line on the stage. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, { esc, ico } = Q; if (!D.ELEMENT) return;
const EL = D.ELEMENTS || [], AT = D.ATTUNE || { cost: 5, xp: 20, twin: 62 }, elName = e => D.DTYPES[e].name.toLowerCase();
const key = Q.attuneKey = id => { const it = D.ITEMS[id]; return it && it.build ? it.build.base : id; };
const isWeapon = id => { const it = D.ITEMS[id]; return !!it && it.slot === 'weapon'; };
/* the elements on a weapon (the one in the hero's hand when none is named), oldest first */
Q.elementsOn = id => { const w = id || (S() && S().equip && S().equip.weapon), a = w && S().attune && S().attune[key(w)]; return Array.isArray(a) ? a : []; };
Q.countsAs = (m, f, dt, id) => { const els = Q.elementsOn(id); if (!els.length || !m) return dt; const w = Q.weakOf(m, f).weak; return w.includes(dt) ? dt : els.find(e => w.includes(e)) || dt; };
const type0 = Q.myDtype; Q.myDtype = m => m ? Q.countsAs(m, Q.fight && Q.fight.id === m.id ? Q.fight : null, type0()) : type0();
Q.elementOpen = e => Q.skillUnlocked('enchanting') && Q.lvl('enchanting') >= D.ELEMENT[e].lvl;
Q.elementSlots = () => Q.lvl('enchanting') >= AT.twin ? 2 : 1;
/* the bench's picture of the weapon as it would be with e on it (js/hand_route.js draws it) */
Q.elementArt = (id, e) => { const A = Q.pixelArt, on = Q.elementsOn(id), els = on.includes(e) ? on : [...on, e].slice(-Q.elementSlots()), k = A && A.withElements ? A.withElements(id, els) : id;
  return A && A.itemBigUrl && A.ITEM_BIG[k] ? `<img class="px art-sprite" src="${A.itemBigUrl(k)}" width="64" height="64" alt="" draggable="false">` : ''; };
/* what putting e on this weapon would do: { ok, why, drops (the element it takes the place of) } */
Q.attunePlan = (id, e) => { const on = Q.elementsOn(id), have = Q.have(D.ELEMENT[e].shard);
  if (!isWeapon(id) || !Q.elementOpen(e)) return { ok: false, why: 'locked' }; if (on.includes(e)) return { ok: false, why: 'on' };
  return { ok: have >= AT.cost, why: have >= AT.cost ? '' : 'short', drops: on.length >= Q.elementSlots() ? on[0] : null }; };
Q.attune = (id, e) => { if (Q.forecasting || !D.ELEMENT[e]) return false; const p = Q.attunePlan(id, e); if (!p.ok) return false;
  const before = JSON.stringify(S().attune || {}), k = key(id), on = Q.elementsOn(id).filter(x => x !== p.drops);
  Q.take(D.ELEMENT[e].shard, AT.cost); (S().attune = S().attune || {})[k] = [...on, e];
  if (Q.save && Q.save(false) === false) { S().attune = JSON.parse(before); Q.give(D.ELEMENT[e].shard, AT.cost); return false; }
  Q.addXp('enchanting', AT.xp); Q.sfx('unlock'); Q.fxDirty && Q.fxDirty(); Q.toast(`Your ${D.ITEMS[id].name.toLowerCase()} now hits as ${elName(e)} too.`); Q.emit('lvl'); return true; };
/* a save's own record: known weapons, known elements, two at most */
(Q.saveChecks = Q.saveChecks || []).push(st => { if (st.attune === undefined) return; const o = {}; if (st.attune && typeof st.attune === 'object' && !Array.isArray(st.attune)) for (const [id, a] of Object.entries(st.attune)) { if (!isWeapon(id) || !Array.isArray(a)) continue; const els = [...new Set(a)].filter(e => D.ELEMENT[e]).slice(0, 2); if (els.length) o[id] = els; } st.attune = o; });

/* ---------- where it can be done something about: advice, sources ---------- */
/* the element you could put on the weapon in your hand that this creature is weak to, when nothing of yours finds its
   weak spot yet */
Q.attuneFor = m => { const id = S().equip.weapon; if (!id || !m || !Q.weakKnown(m)) return null; const w = Q.weakOf(m, Q.fight && Q.fight.id === m.id ? Q.fight : null).weak; if (w.includes(Q.myDtype(m))) return null; return w.find(e => D.ELEMENT[e] && Q.elementOpen(e)) || null; };
const src0 = Q.dtypeSources; if (src0) Q.dtypeSources = dt => { const t = src0(dt); if (!D.ELEMENT[dt] || !Q.elementOpen(dt)) return t; const add = `any weapon with ${elName(dt)} on it`; return /nothing you know yet$/.test(t) ? t.replace('nothing you know yet', add) : t.replace(/(, and more to learn)?$/, `, ${add}$1`); };
/* the boss advice: before a spell (a fifth of the damage), after a weapon you already own */
const adv0 = Q.prepAdvice; if (adv0) Q.prepAdvice = (id, ...a) => { const list = adv0(id, ...a), m = D.MON[id], e = m && Q.attuneFor(m); if (!e) return list; const i = list.findIndex(x => x.key === 'weak'); if (i >= 0 && list[i].action === 'equip') return list;
  const w = D.ITEMS[S().equip.weapon], it = { key: 'weak', title: `Put ${elName(e)} on your ${w.name.toLowerCase()}`, text: `${(m.boss && m.boss.short) || m.name} is weak to ${elName(e)}. ${AT.cost} ${D.ITEMS[D.ELEMENT[e].shard].name.toLowerCase()}s, at the enchanting bench.`, action: 'attunego', a: e };
  if (i >= 0) list.splice(i, 1, it); else list.push(it); return list; };

/* ---------- the bench: four more cards for the weapon ---------- */
/* creatures you know to be weak to it, the road's order, bosses first */
const weakTo = e => D.MONLIST.concat(D.TOWNS.map(t => D.MON[t.boss])).filter((m, i, a) => m && a.indexOf(m) === i && !m.tower && !m.huntKind && !m.champ && Q.weakKnown(m) && (m.boss ? S().towns[m.town] && S().towns[m.town].visited : true) && (D.WEAK[m.id] || { weak: [] }).weak.includes(e)).sort((a, b) => !!b.boss - !!a.boss || b.cl - a.cl);
const weakLine = e => { const l = weakTo(e); if (!l.length) return ''; const n = l.slice(0, 3).map(m => (m.boss && m.boss.short) || m.name), more = l.length - n.length; return `Weak to ${elName(e)}: ${n.join(', ')}${more > 0 ? ` and ${more} more you know` : ''}.`; };
const choices0 = Q.enchantChoices; if (choices0) Q.enchantChoices = id => { const out = choices0(id); if (!isWeapon(id)) return out; const on = Q.elementsOn(id), L = Q.lvl('enchanting'); let shut = 0;
  for (const e of EL) { const open = L >= e.lvl; if (!open && shut++) continue; const p = Q.attunePlan(id, e.id), done = on.includes(e.id);
    out.push({ key: 'el:' + e.id, el: e.id, name: open ? `Put ${elName(e.id)} on it` : '???', art: e.shard, caption: done ? 'Its hits count as ' + elName(e.id) : `Hits count as ${elName(e.id)} too`, st: !open ? 'locked' : done ? 'done' : p.ok ? 'open' : 'missing', why: open ? '' : `Level ${e.lvl}, ${e.lvl - L} to go`, detail: view }); }
  return out; };
const view = (c, id) => { const w = D.ITEMS[id].name.toLowerCase(), n = elName(c.el), e = D.ELEMENT[c.el]; if (c.st === 'locked') return { btn: `<button class="btn primary task-primary" data-do="attune" disabled>Enchanting ${e.lvl}</button>`, body: `<p class="locked-why">${ico('lock')} ${esc(c.why)}</p>` };
  const p = Q.attunePlan(id, c.el), who = weakLine(c.el);
  return { btn: `<button class="btn primary task-primary" data-do="attune" data-a="${esc(id)}" data-b="${c.el}" ${p.ok ? '' : 'disabled'}>${c.st === 'done' ? `${esc(Q.cap ? Q.cap(n) : n[0].toUpperCase() + n.slice(1))} is on it` : p.ok ? `Put ${n} on it` : 'Missing items'}</button>`,
    body: `<p>Your hits with the ${esc(w)} count as ${n} as well, so a creature that’s weak to ${n} takes the extra damage. It stays on until you change it.${p.drops && c.st !== 'done' ? ` It takes the place of ${elName(p.drops)}.` : ''}</p>${who ? `<p class="ench-weak">${esc(who)}</p>` : ''}${c.st === 'done' ? '' : `<div class="recipe-ingredients">${UI.needTile(e.shard, AT.cost, { live: true })}</div>`}` }; };
if (UI && UI.DO) Object.assign(UI.DO, {
  /* the equipment side of the page, for advice about a rank */
  enchantgo: () => { UI.tab['cross:enchanting'] = 'equipment'; Q.go('enchanting'); UI.render(false); },
  attune: (id, e) => { if (Q.attune(id, e)) UI.render(false); },
  /* from a foe card or the boss advice: the bench, on the weapon in your hand, with that element picked; nothing spent */
  attunego: e => { UI.tab['cross:enchanting'] = 'equipment'; UI.tab.enchantItem = S().equip.weapon; UI.tab.enchantChoice = 'el:' + e; Q.go('enchanting'); UI.tab.enchantItem = S().equip.weapon; UI.tab.enchantChoice = 'el:' + e; UI.render(false); }
});

/* ---------- the stage: once a fight, when the element first finds the weak spot ---------- */
Q.on && Q.on('elhit', e => { if (Q.sim.on || Q.forecasting || !Q.stageSay) return; Q.stageSay(ico(D.DTYPES[e.el].ic), `${D.DTYPES[e.el].name} finds its weak spot`); });
})();
