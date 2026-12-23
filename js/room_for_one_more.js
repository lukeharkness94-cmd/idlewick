/* Idlewick: "Room for One More" (owner, 13 Dec 2026). From Beastmastery 75 a second companion's bonus and trick count
   too (DQ.setPet2, js/systems.js). The slot has always opened by level alone, and it still does: no skill or feature
   waits on a quest. This short side quest from Granny Bramble points at it and rewards using it: its one objective is
   to have a second companion along, read from the save, so a hero who already has one hands it in at once. Like the
   ladder stories it has no tier, so Questmaster does not count it; it pays plain XP and coins.
   The second companion is also shown where the first one is: beside it in the companion cards (the ranch, the
   beast card, the Collection, the paper doll on Hero, the HUD). The hearth's rug holds one beast, so the second sleeps
   in the first basket by it; work scenes have no room for a second beside the hero (see docs/beastmastery.md). */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui || (Q.ui = {}), S = () => Q.S, esc = Q.esc;
if (!Q.setPet2 || D.QM.room_for_one_more) return;
const LVL = Q.SECOND_SLOT_LVL || 75, ID = 'room_for_one_more';
const q = { id: ID, town: 'mossbarrow', name: 'Room for One More', giver: 'Granny Bramble', adv: 1, req: null, spoken: true, beastSlot: true, rtype: 'plain',
  blurb: 'You’ve one at your heel, dear, and all the rest of them lined up along the fence looking at it. You could manage two. I’ve had four at once, but there was a gate. Pick another one and take it along.',
  thanks: 'There, two of them, and nobody’s sulking. Whatever the new one’s good at, you’ll be good at as well. Swap it over at the ranch when you like, but you can’t have Peter, I need him for the brambles.',
  obj: [{ ev: 'pet2', key: 'second', n: 1, label: 'Take a second companion along', guildPage: 'beastmastery' }],
  reward: { xp: { beastmastery: 100000 }, coins: 2500 } };
D.QUESTS.push(q); D.QM[ID] = q;
const ready = () => Q.skillUnlocked('beastmastery') && Q.lvl('beastmastery') >= LVL;
{ const u0 = Q.questUnlocked; Q.questUnlocked = x => (x && x.beastSlot ? ready() : true) && u0(x); }
{ const b0 = Q.questBlockers; if (b0) Q.questBlockers = x => { const out = b0(x); if (x && x.beastSlot && !ready()) out.unshift(Q.skillUnlocked('beastmastery') ? `Beastmastery level ${LVL} (you: ${Q.lvl('beastmastery')})` : 'Learn Beastmastery'); return out; }; }
/* the objective reads the save: a second companion at your side now */
{ const p0 = Q.objProg; Q.objProg = (x, st, i) => { const o = x.obj[i]; if (o && o.ev === 'pet2') return st && Q.secondPet && Q.secondPet() ? 1 : st ? Math.min(o.n, st.p[i] || 0) : 0; return p0(x, st, i); }; }
const nudge = () => { if (!Q.forecasting && !(Q.sim && Q.sim.on) && Q.secondPet && Q.secondPet()) Q.qev('pet2', 'second'); };
{ const s0 = Q.setPet2; Q.setPet2 = id => { const r = s0(id); if (r && id) nudge(); return r; }; }
{ const s0 = Q.startQuest; Q.startQuest = id => { const r = s0(id); if (id === ID) nudge(); return r; }; }
/* Continue opens the ranch on a beast that could come along; it starts nothing */
{ const c0 = UI.DO && UI.DO.questcontinue; if (c0) UI.DO.questcontinue = qid => { if (qid !== ID) return c0(qid);
  const owned = Object.keys(S().pets.owned || {}).filter(id => D.PET[id] && id !== S().pets.active);
  UI.returnTo = { page: 'quests', label: q.name }; UI.beastSelected = owned[0] || UI.beastSelected; UI.beastMode = 'beasts'; Q.go('beastmastery'); }; }
/* its picture: the second companion once there is one, else the Beastmastery emblem */
{ const p0 = Q.objectivePicture; if (p0) Q.objectivePicture = o => { if (!o || o.ev !== 'pet2') return p0(o); const A = Q.pixelArt || {}, id = Q.secondPet && Q.secondPet(), k = id && Q.petArtKey ? Q.petArtKey(id) : null;
  return (k && A.hasCreature && A.hasCreature(k) ? { url: A.creatureUrl(k), w: 32, h: 32, mon: k } : null) || (A.emblemUrl && A.emblemUrl('beastmastery') ? { url: A.emblemUrl('beastmastery'), w: 32, h: 32 } : null); }; }

/* ---------- the second companion beside the first ---------- */
const second = () => (Q.secondPet ? Q.secondPet() : null);
/* the HUD: the first companion's badge, then the second's */
{ const b0 = UI.petBadge; if (b0) UI.petBadge = () => { const id = second(), p = id && D.PET[id]; return b0() + (p && S().pets.active ? `<button class="hud-pet hud-pet2" data-do="beastgo" data-a="${id}" aria-label="${esc(p.name)}, your second companion" data-tip="text:${esc(p.name)} the ${esc(String(p.kind).toLowerCase())}, your second companion. ${esc(p.text || '')}">${Q.petSprite(p, 34, 'bob')}</button>` : ''); }; }
UI.DO = UI.DO || {};
UI.DO.beastgo = id => { if (S().pets.owned[id]) UI.beastSelected = id; UI.beastMode = 'beasts'; Q.go('beastmastery'); };
/* the paper doll on Hero: the second stands at the figure's other side */
{ const f0 = UI.heroFigure; if (f0) UI.heroFigure = () => { const h = f0(), id = second(), p = id && D.PET[id]; if (!p || !S().pets.active) return h;
  const at = h.lastIndexOf('</div></div>'); return at < 0 ? h : h.slice(0, at) + `<span class="fig-pet fig-pet2" data-tip="text:${esc(p.name)} the ${esc(String(p.kind).toLowerCase())}, your second companion">${Q.petSprite(p, 48)}</span>` + h.slice(at); }; }
/* the beast card's label */
{ const c0 = Q.beastCompare; if (c0) Q.beastCompare = id => (second() === id ? 'Your second companion. Its bonus counts too.' : c0(id)); }
})();
