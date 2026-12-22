/* Idlewick: Mother Silt's Ledger pays what it says (owner, 22 Dec 2026). The decision shows both rewards and what they do
   before you confirm (js/adventures.js DQ.questChoiceSub). Once The Bells Below the Tide is handed in, the one you turned
   down can be bought from the person you turned down, for as long as you like (js/kept_offers.js).
   The Warden's greathelm keeps pace: its Defence follows the hero's Defence level, one step behind the best helm the anvil
   makes for that level, and never under the +6 it is given with. The two infused helms past astral are enchanted, not
   smithed, and stay ahead of it: a step behind those lifted a plain hero 15 to 20 points at the last five bosses. Its evidence is HELM=wardens_greathelm node
   scripts/sim-bosses.cjs (docs/combat-balance.md). The smuggler's knot is unchanged. */
(() => {
const Q = window.DQ, D = Q.data, helm = D.ITEMS.wardens_greathelm, knot = D.ITEMS.smugglers_knot; if (!helm || !knot) return;
/* ---------- the helm ---------- */
const BASE = (helm.b && helm.b.def) || 6;
const RUNGS = Object.values(D.ITEMS).filter(it => it && it.slot === 'head' && it.b && it.b.def && !it.unique && /_helm$/.test(it.id) && Object.values(D.RECIPES).some(r => r.skill === 'smithing' && r.out && r.out[it.id]))
  .map(it => [(it.req && it.req.defence) || 1, it.b.def]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
Q.greathelmDef = lvl => { const open = RUNGS.filter(r => r[0] <= lvl); return Math.max(BASE, open.length > 1 ? open[open.length - 2][1] : 0); };
const own = { ...helm.b };
Object.defineProperty(helm, 'b', { configurable: true, enumerable: true, get: () => ({ ...own, def: Q.S && Q.S.xp ? Q.greathelmDef(Q.lvl('defence')) : BASE }), set: v => { Object.assign(own, v); } });
if (helm.unique) helm.unique = { ...helm.unique, text: 'Boss specials: −35% damage. Its Defence grows with yours.' };
/* ---------- the other reward, later ---------- */
D.LEDGER_PRICE = 5000;
const SAY = {
  wardens_greathelm: { giver: 'Harbourmaster Ilsa', text: 'Boss specials do 35% less damage, and its Defence grows with yours', title: 'Ilsa has a helm going spare',
    line: '“You gave Silt the ledger back. I haven’t forgotten. But the wardens had this made in your size, and the armourer wants paying.”', done: 'Ilsa counts the coins twice and hands you the helm: Warden’s greathelm.' },
  smugglers_knot: { giver: 'Mother Silt', text: 'Drops are 25% more likely, and you get 5% more coins', title: 'Mother Silt is open to offers',
    line: '“You gave the harbour my ledger. Cost me a cousin and two good boats. Still, business is business, and I’ve a knot here in your size.”', done: 'Mother Silt pockets the coins and ties it on herself: a smuggler’s knot.' } };
Q.ledgerSay = id => SAY[id] || null;
const turnedDown = st => { const q = st.q && st.q.bl_tide; if (!q || q.s !== 'done' || (st.shelfDone && st.shelfDone.ledger)) return null;
  const id = st.choices && st.choices.bl_ledger === 'silt' ? 'wardens_greathelm' : 'smugglers_knot';
  const has = (st.inv && st.inv[id] > 0) || (st.bank && st.bank[id] > 0) || Object.values(st.equip || {}).includes(id);
  return has ? null : { id, item: id, name: D.ITEMS[id].name, giver: SAY[id].giver, text: SAY[id].text }; };
Q.keptOffer({ key: 'ledgergift', town: 'saltmere', price: D.LEDGER_PRICE, left: turnedDown,
  row: x => ({ title: SAY[x.id].title, text: SAY[x.id].line, item: x.id }),
  buy: x => { Q.give(x.id, 1); (Q.S.shelfDone = Q.S.shelfDone || {}).ledger = true; return SAY[x.id].done; } });
(Q.saveChecks = Q.saveChecks || []).push(st => { if (!st) return; const z = st.shelfDone; if (z === undefined) return; if (z && typeof z === 'object' && z.ledger === true) st.shelfDone = { ledger: true }; else delete st.shelfDone; });
})();
