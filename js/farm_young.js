/* Idlewick: which of two young to keep (Farming 60; programme step 10b, 25 Dec 2026; tests/gathering-places.cjs). An animal that
   has given forty of what it gives has two young. One takes after its mother and stays unless you say otherwise; the other
   has a different trait. Change your mind as often as you like until the next pair. Each trait has a coat of its own
   (js/hand_yard_1.js), so you can tell a hardy cow from a calm one across the yard. Saved on the animal ({ dpTrait, dpGen,
   dpYoung: [its mother's, the other one's] }); the traits themselves are D.LINE in js/depth_gather.js. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, ST = Q.standing;
if (!D.LINE || !ST) return;
const T = D.LINE.traits, KEYS = Object.keys(T), lc = s => String(s).toLowerCase(), first = s => s[0].toLowerCase() + s.slice(1);
(Q.saveChecks = Q.saveChecks || []).push(st => { const L = st.farm && st.farm.animals; if (!Array.isArray(L)) return; for (const a of L) { if (!a || typeof a !== 'object') continue; if (a.dpTrait && !T[a.dpTrait]) delete a.dpTrait; const y = a.dpYoung; if (y !== undefined && !(Array.isArray(y) && y.length === 2 && y.every(t => T[t]) && y[0] !== y[1] && y.includes(a.dpTrait))) delete a.dpYoung; } });
Q.youngBorn = (a, i) => { const other = Q.pick(KEYS.filter(t => t !== a.dpTrait)); a.dpYoung = [a.dpTrait, other];
  ST.say(`${a.name} has two young. You’ve kept the ${lc(T[a.dpTrait].name)} one, like its mother; the other’s ${lc(T[other].name)}.`);
  ST.note({ key: 'dpline:' + i, icon: 'paw', col: D.ANIMAL[a.id].col, title: `${a.name} has two young`, text: `You’ve kept the ${lc(T[a.dpTrait].name)} one, like its mother. The other’s ${lc(T[other].name)}: pick it in the pen if you’d rather have that.` }); return true; };
Q.keepYoung = (i, trait) => { const a = S() && S().farm.animals[+i]; return !!a && !!a.dpYoung && a.dpYoung.includes(trait) && a.dpTrait !== trait && ST.atomic(() => { S().farm.animals[+i].dpTrait = trait; return true; }); };
/* the coat it's drawn in: its trait's, once its line has one */
Q.coatId = a => { const V = Q.pixelArt && Q.pixelArt.VIEWS, k = a && a.dpTrait ? `${a.id}~${a.dpTrait}` : ''; return k && V && V.side && V.side[k] ? k : a.id; };

if (!UI.V || typeof document === 'undefined') return;
const esc = Q.esc;
/* the picked animal's two young, under what it does */
UI.youngHtml = i => { const a = S().farm.animals[i], y = a && a.dpYoung; if (!y || !(Q.depthSys && Q.depthSys('farming', 'lines'))) return '';
  return `<div class="fy-young"><b class="fy-head">Two young. Which one stays?</b><div class="fy-pair">${y.map(t => `<button type="button" class="illustrated-card fy-card ${a.dpTrait === t ? 'on' : ''}" data-do="keepyoung" data-a="${i}" data-b="${t}" aria-pressed="${a.dpTrait === t}"><span class="fy-art">${Q.artImage ? Q.artImage('creature', Q.coatId({ id: a.id, dpTrait: t }), 64, '', '') : ''}</span><span class="fy-words"><b>${T[t].name}</b><small>${esc(T[t].text)}</small></span></button>`).join('')}</div></div>`; };
if (UI.farmSelHtml) { const h0 = UI.farmSelHtml; UI.farmSelHtml = () => { const h = h0(), m = /class="farm-sel" data-i="(\d+)"/.exec(h); return m ? h + UI.youngHtml(+m[1]) : h; }; }
UI.DO.keepyoung = (i, t) => { if (Q.keepYoung(i, t)) { Q.sfx && Q.sfx('tab'); UI.render(false); } };
})();
