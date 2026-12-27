/* Idlewick: a weapon's enchantment is one thing (owner, 26 Dec 2026, programme step 10f: weapons go from six layers to
   three, the metal, the finish and the enchantment). Its strength (+1 to +5), its elements and its inscription are kept,
   shown and moved together.
   Strength and elements belong to the kind of weapon, whatever its handle and finish: DQ.enchKey names the kind, and
   S.enchants and S.attune are kept by it. An inscription is one copy's (js/gear_inscriptions.js).
     DQ.enchantOf(id)            { rank, els, ins } for a kind or one of its copies
     DQ.enchLine(id, place)      the same in words: "+3, fire, Homeward"
     DQ.refitRows(to)            what each enchanted piece you hold could give the worn one, and why not
     DQ.refitEnchantment(a, b)   moves all of it for 75 coins and 5 runes a rank; the old piece goes back to plain
     DQ.mergeEnchant(st, a, b)   a weapon turned into another metal (js/custom_weapons.js) takes it along
   Everything spends and saves together or not at all, and nothing happens in a forecast except what the engine's own work
   does there. */
(() => {
const Q = window.DQ, D = Q.data, S = () => Q.S;
const record = o => !!o && typeof o === 'object' && !Array.isArray(o);
const key = id => Q.enchKey(id), gear = id => { const it = D.ITEMS[id]; return !!it && it.type === 'gear' && it.slot !== 'ammo'; };
const elName = e => D.DTYPES[e] ? D.DTYPES[e].name.toLowerCase() : e;
const effect = p => (Q.INSCRIPTIONS || {})[p && p.effect] || null;

/* ---------- the copies of a kind, and what is on them ---------- */
const PLACES = ['worn', 'pack', 'bank'];
const inPlace = (st, place) => place === 'worn' ? Object.entries(st.equip || {}).filter(([s, id]) => s !== 'ammo' && id).map(([, id]) => [id, 1]) : Object.entries((place === 'pack' ? st.inv : st.bank) || {});
const copies = (k, st = S()) => PLACES.flatMap(place => inPlace(st, place).filter(([id, n]) => n > 0 && key(id) === k).map(([id, n]) => ({ id, place, n })));
const marked = (test, st = S()) => (Array.isArray(st.gearInscriptions) ? st.gearInscriptions : []).filter(p => p && test(p));
/* the inscription that would go along: the copy in your hand first, then the backpack's, then the bank's */
const inscribed = k => { const l = marked(p => key(p.item) === k); return PLACES.map(pl => l.find(p => p.place === pl)).find(Boolean) || null; };
Q.enchantOf = id => { const k = key(id); return { rank: Q.rankOf(k), els: Q.elementsOn(k).slice(), ins: inscribed(k) }; };
const words = (rank, els, ins) => [rank ? '+' + rank : '', ...els.map(elName), ins && effect(ins) ? effect(ins).name : ''].filter(Boolean).join(', ');
/* the inscription is named when every copy it is said of carries it; otherwise js/gear_inscriptions.js lists them */
Q.enchLine = (id, place) => { if (!S() || !gear(id)) return ''; const here = place ? [place] : PLACES;
  const held = here.reduce((n, pl) => n + inPlace(S(), pl).filter(([i]) => i === id).reduce((a, [, x]) => a + x, 0), 0), m = marked(p => p.item === id && here.includes(p.place));
  return words(Q.rankOf(id), Q.elementsOn(id), held && m.length === held && m.every(p => p.effect === m[0].effect) ? m[0] : null); };
Q.enchLineAll = id => { const m = marked(p => p.item === id); return !!m.length && Q.enchLine(id).endsWith((effect(m[0]) || {}).name); };

/* ---------- moving it to a better piece ---------- */
/* decision 30 (owner, 21 Dec 2026: "Same slot, better piece"): only onto a worn piece for the same slot that needs a
   higher level. Never a weaker one over a stronger one */
const gearLv = id => Math.max(0, ...Object.values((D.ITEMS[id] || {}).req || {}).filter(n => typeof n === 'number'));
Q.refitBetter = (from, to) => !!(D.ITEMS[from] && D.ITEMS[to] && D.ITEMS[from].slot === D.ITEMS[to].slot && gearLv(to) > gearLv(from));
const heldKinds = () => [...new Set(PLACES.flatMap(pl => inPlace(S(), pl).filter(([id, n]) => n > 0 && gear(id)).map(([id]) => key(id))))];
Q.refitRows = to => { if (!gear(to)) return []; const mine = Q.enchantOf(to), was = words(mine.rank, mine.els, mine.ins);
  return heldKinds().filter(k => k !== key(to) && Q.refitBetter(k, to)).map(from => { const e = Q.enchantOf(from); if (!e.rank && !e.els.length && !e.ins) return null;
    const els = e.els.length ? e.els : mine.els, ins = e.ins || mine.ins, after = words(e.rank, els, ins), n = Math.max(1, e.rank);
    const why = e.rank < mine.rank ? `That weapon has ${e.rank ? '+' + e.rank : 'no strength'}, less than this one` : after === was ? 'That enchantment adds nothing new' : '';
    return { from, to, rank: e.rank, els, ins, has: words(e.rank, e.els, e.ins), after, was, why, cost: { coins: n * 75, rune: n * 5 } }; }).filter(Boolean); };
Q.refitOptions = () => inPlace(S(), 'worn').flatMap(([to]) => Q.refitRows(to)).filter(o => !o.why);
const undo = before => { Q.S = before; if (Q.xpAliases) Q.xpAliases(Q.S); Q.fxDirty(); Q.invDirty = true; };
Q.refitEnchantment = (from, to) => { if (Q.forecasting || !Q.skillUnlocked('enchanting')) return false;
  const k = key(from), o = Q.refitOptions().find(o => o.from === k && o.to === to); if (!o || !Q.canAfford(o.cost)) return false;
  const before = JSON.parse(JSON.stringify(S())), st = S(), t = key(to), ench = st.enchants || (st.enchants = {});
  st.coins -= o.cost.coins; Q.take('rune', o.cost.rune);
  delete ench[k]; if (o.rank) ench[t] = o.rank;
  if (st.attune) delete st.attune[k]; if (o.els.length) (st.attune = st.attune || {})[t] = o.els.slice();
  if (o.ins && key(o.ins.item) === k) { st.gearInscriptions = st.gearInscriptions.filter(p => p === o.ins || !(p.item === to && p.place === 'worn')); o.ins.item = to; o.ins.place = 'worn'; }
  Q.fxDirty(); Q.invDirty = true; if (!Q.save()) { undo(before); return false; }
  Q.toast(`Your ${Q.lowItem(D.ITEMS[to].name)} now has ${o.after}.`); Q.emit('shop'); return true; };

/* ---------- a weapon turned into another metal takes it along ---------- */
/* the strength and elements of one kind go to another. Where both had a strength the higher one stays, and what the other
   cost comes back to the bank; two elements at most. Returns { moved, back } */
Q.mergeEnchant = (st, from, to) => { const E = record(st.enchants) ? st.enchants : {}, T = record(st.attune) ? st.attune : {}, a = E[from] | 0, b = E[to] | 0, out = { moved: !!(a || T[from]), back: 0 };
  if (a) { const low = Math.min(a, b); if (low) { out.back = low; st.bank = record(st.bank) ? st.bank : {}; for (const [id, n] of Object.entries(Q.rankCost(low))) st.bank[id] = (st.bank[id] || 0) + n; } E[to] = Math.max(a, b); }
  delete E[from];
  if (Array.isArray(T[from])) { T[to] = [...new Set([...T[from], ...(Array.isArray(T[to]) ? T[to] : [])])].slice(0, 2); delete T[from]; }
  return out; };
/* Enchanting's Infusions list works on plain pieces and armour. When the last copy of an enchanted kind goes in, its
   enchantment goes with it, and an inscribed piece stays inscribed. Called before the recipe spends; the function it
   returns runs once the piece is made (js/engine.js) */
Q.infuseCarry = r => { if (!r || !/^infuse_/.test(r.id)) return null; const from = Object.keys(r.in).find(gear), to = Object.keys(r.out)[0]; if (!from || !gear(to)) return null;
  const was = marked(p => p.item === from).slice();
  return () => { const st = S(), now = new Set(marked(p => p.item === from)), lost = was.find(p => !now.has(p));
    if (lost) { const place = (st.inv[to] || 0) > marked(p => p.item === to && p.place === 'pack').length ? 'pack' : 'bank'; if (((place === 'pack' ? st.inv : st.bank)[to] || 0) > marked(p => p.item === to && p.place === place).length) st.gearInscriptions.push({ ...lost, item: to, place }); }
    if (!copies(from).length) { Q.mergeEnchant(st, from, to); Q.fxDirty(); } }; };

/* ---------- saves from before 26 Dec 2026 (revision 8) ----------
   strength was kept by the exact item, so a new handle or finish left it behind on the old name, and infusing left it on a
   sword that was gone. Both come back: every kind has one strength, the highest it had, and what a second one cost is
   returned; a strength or an element left on a metal you no longer hold goes to what it was turned into */
const kindOf = id => { const b = Q.buildOf && Q.buildOf(id); return b ? b.base : id; };
(Q.savePrechecks = Q.savePrechecks || []).push(o => { if (!record(o) || o.rev >= 8 || !record(o.enchants)) return; const named = []; let back = false;
  for (const [id, n] of Object.entries(o.enchants)) { const k = kindOf(id); if (k === id) continue; if (!Number.isInteger(n) || n < 1) { delete o.enchants[id]; continue; }
    const r = Q.mergeEnchant(o, id, k); back = back || !!r.back; if (!named.includes(k)) named.push(k); }
  const held = new Set([...Object.values(record(o.equip) ? o.equip : {}), ...Object.keys(record(o.inv) ? o.inv : {}), ...Object.keys(record(o.bank) ? o.bank : {})].filter(id => typeof id === 'string').map(kindOf));
  const next = {}; for (const r of Object.values(D.RECIPES)) if (/^infuse_/.test(r.id)) { const a = Object.keys(r.in).find(gear); if (a) next[a] = Object.keys(r.out)[0]; }
  for (const from of Object.keys(next)) { if (held.has(from) || !(o.enchants[from] || (record(o.attune) && o.attune[from]))) continue; let to = next[from]; while (to && !held.has(to)) to = next[to]; if (!to) continue;
    const r = Q.mergeEnchant(o, from, to); back = back || !!r.back; const i = named.indexOf(from); if (i >= 0) named.splice(i, 1); if (!named.includes(to)) named.push(to); }
  const seen = named.filter(k => held.has(k) && o.enchants[k]); if (!(seen.length || back) || !Array.isArray(o.bell) || !Q.bellRecord) return;
  const list = seen.map(k => `your ${Q.lowItem(D.ITEMS[k].name)} is +${o.enchants[k]}`), said = list.length > 1 ? list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1] : list[0] || '';
  o.bell.unshift(Q.bellRecord({ kind: 'info', key: 'enchantkept', icon: 'enchanting', title: 'Your enchantments are back', text: `A weapon keeps its enchantment now, whatever you do to its handle, finish or metal.${said ? ' ' + Q.cap(said) + '.' : ''}${back ? ' The runes and gems from a second one are in your bank.' : ''}` })); });
})();
