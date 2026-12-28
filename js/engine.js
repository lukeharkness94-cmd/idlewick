/* Idlewick: the rules. Activities, combat, quests, achievements, offline progress. */
(() => {
const DQ = window.DQ, D = DQ.data, { rnd, pick, chance, clamp, ico, fmt } = DQ;
const S = () => DQ.S;
const OFFLINE_CAP = 24 * 3600 * 1000;
const DMG_DIV = 400;
DQ.act = null; DQ.fight = null; DQ.hist = [{}];

DQ.log = (m, k = '') => { if (DQ.sim.on) return; const L = S().log; L.unshift({ t: Date.now(), m, k }); if (L.length > 40) L.length = 40; DQ.emit('log'); };
const townIdx = () => D.TOWN[S().town].idx;
/* ---------- Bestiary: the kill count every quest, star and achievement reads (here, not in systems.js, so the count
   survives that file going missing; tests/script-removal.cjs) ---------- */
DQ.beastStars = id => { const k = (S().beast.kills[id] || 0); return k >= 250 ? 3 : k >= 50 ? 2 : k >= 10 ? 1 : 0; };
DQ.beastBonus = id => DQ.beastStars(id) * .04;
DQ.recordKill = (m, drops) => {
  const b = S().beast, before = DQ.beastStars(m.id); b.kills[m.id] = (b.kills[m.id] || 0) + 1;
  drops.forEach(id => b.drops[m.id + ':' + id] = 1);
  const after = DQ.beastStars(m.id);
  if (after > before) DQ.notify({ kind: 'info', key: 'beast:' + m.id, icon: 'book', col: '#d8a64a', title: `Field guide: ${m.name} ${'★'.repeat(after)}`, text: `You deal ${after * 4}% more damage to this creature now.`, sound: 'perk' });
};
const itemName = id => D.ITEMS[id].name;

/* Include content added by later data files, especially farming and recipes. */
const indexUnlock = (skill, level, label) => {
  if (!skill || level <= 1) return;
  const levels = D.UNL[skill] = D.UNL[skill] || {}, names = levels[level] = levels[level] || [];
  if (!names.includes(label)) names.push(label);
};
/* a recipe renamed or moved by a later data file drops its old name, so a level never lists one thing twice (20 Nov) */
(D.UNL_SEED || []).forEach(([skill, level, name, id]) => { const r = D.RECIPES[id], list = D.UNL[skill] && D.UNL[skill][level]; if (list && (!r || r.name !== name || r.lvl !== level || r.skill !== skill)) { const i = list.indexOf(name); if (i >= 0) list.splice(i, 1); } });
Object.values(D.NODE).forEach(n => indexUnlock(n.skill, n.lvl, n.name));
Object.values(D.RECIPES).forEach(r => indexUnlock(r.skill, r.lvl, r.name));
/* batch sizes belong on the card, not in a level-up list: "Bronze arrows (12)" reads "Bronze arrows" */
for (const levels of Object.values(D.UNL)) for (const [l, names] of Object.entries(levels)) levels[l] = [...new Set(names.map(n => typeof n === 'string' ? n.replace(/\s*\(\d+\)$/, '') : n))];
Object.values(D.ITEMS).filter(it => ['gear','ammo'].includes(it.type)).forEach(it => Object.entries(it.req || {}).forEach(([sk, level]) => indexUnlock(sk, level, 'Equip: ' + it.name)));
(D.CROPS || []).forEach(c => indexUnlock('farming', c.lvl, 'Grow ' + c.name));
(D.ANIMALS || []).forEach(a => indexUnlock('farming', a.lvl, 'Keep ' + a.name));

/* ---------- Experience and levels ---------- */
/* a fighting style behind your best one learns three times as fast until it reaches 70% of it, so picking up a bow or a
   staff later in the game becomes useful within a session (Nov 2026) */
DQ.catchUp = sk => { if (!['melee', 'ranged', 'magic'].includes(sk)) return 1; const best = Math.max(DQ.lvl('melee'), DQ.lvl('ranged'), DQ.lvl('magic')); return DQ.lvl(sk) < Math.floor(best * .7) ? 3 : 1; };
DQ.addXp = (sk, base, o = {}) => {
  sk = DQ.skId(sk); if (!DQ.skillUnlocked(sk)) return 0;
  const amt = (o.raw ? base : base * DQ.xpMult(sk)) * DQ.catchUp(sk), before = DQ.lvl(sk), advB = DQ.advLvl();
  /* Attack grows with every point of fighting-style XP; a lagging style's catch-up does not count twice (state.js) */
  const style = sk === 'melee' || sk === 'ranged' || sk === 'magic', aB = style ? DQ.attackLvl() : 0, aX = style ? DQ.attackXp() + amt / DQ.catchUp(sk) : 0;
  S().xp[sk] = Math.min(2e8, S().xp[sk] + amt);
  if (style) { S().atkXp = Math.min(2e8, aX); const aN = DQ.attackLvl(); if (aN > aB && !DQ.sim.on && !DQ.forecasting) DQ.log(`Attack level ${aN}: your base hit is now ${aN}.`, 'good'); }
  if (!DQ.sim.on) DQ.hist[DQ.hist.length - 1][sk] = (DQ.hist[DQ.hist.length - 1][sk] || 0) + amt;
  if (DQ.sim.on) {
    DQ.sim.xp[sk] = (DQ.sim.xp[sk] || 0) + amt;
    const card = DQ.sim.activeSummary;
    if (card) {
      card.xp[sk] = (card.xp[sk] || 0) + amt;
      card.levels[sk] ||= { from: before, to: before };
      card.levels[sk].to = DQ.lvl(sk);
    }
  } else DQ.pulse(`[data-skill="${sk}"]`);
  const after = DQ.lvl(sk);
  if (after > before) onLevel(sk, before, after);
  const advA = DQ.advLvl(); if (advA > advB) onAdv(advB, advA);
  return amt;
};
/* the new things to do, make or catch at each level */
DQ.unlockNews = sk => Object.fromEntries(Object.entries(D.UNL[sk] || {}).filter(([, names]) => names.length));
function unlockText(sk, from, to) {
  const list = [], book = DQ.unlockNews(sk); for (let l = from + 1; l <= to; l++) list.push(...(book[l] || []));
  if (!list.length) return '';
  /* in plain sentences (owner, 12 Dec 2026): "You can now catch Trout. Nets: you fish 10% faster …" (js/plain_words.js) */
  return DQ.unlockSay ? DQ.unlockSay(sk, list) : 'Unlocked: ' + list.join(', ') + '.';
}
/* a level-up note opens what it unlocked: the new recipe in its own category, or the new gathering spot, highlighted */
function levelAction(sk, from, to) {
  const sd = D.SK[sk], recipe = (D.RLIST[sk] || []).filter(r => r.lvl > from && r.lvl <= to && !DQ.eventShut(r)).sort((a, b) => b.lvl - a.lvl)[0];
  const node = !recipe && Object.values(D.NODES || {}).flat().filter(n => n.skill === sk && n.lvl > from && n.lvl <= to && DQ.nodeHere(n)).sort((a, b) => b.lvl - a.lvl)[0];
  const target = recipe || node;
  if (target && DQ.ui && DQ.ui.focusTask) return { label: `Open ${target.name}`, fn: () => DQ.ui.focusTask(sd.page, target.id, recipe ? recipe.tab : null, sk) };
  return { label: `Open ${sd.name}`, fn: () => DQ.go(sd.page) };
}
function onLevel(sk, from, to) {
  const sd = D.SK[sk];
  if (sk === 'hitpoints') S().hp += to - from;
  const news = unlockText(sk, from, to);
  const details = [news].filter(Boolean);
  if(DQ.xpSource)details.unshift(DQ.xpSource+'.');
  const growth=DQ.combatGrowth?.(sk,from);if(growth)details.push(growth);
  const unlockedDetails = details.slice();
  if (!details.length) {
    const book = DQ.unlockNews(sk), next = Object.keys(book).map(Number).filter(level => level > to).sort((a,b) => a-b)[0];
    /* the same figure as the skill's "+N% XP" chip: the opening's slower pace is not a penalty to report (27 Nov 2026
       audit: a fresh hero read "Experience bonus is now +-66%") */
    const bon = Math.round(((DQ.xpBonusBase ? DQ.xpBonusBase(sk) : DQ.xpMult(sk)) / (DQ.earlyPace ? DQ.earlyPace(sk) : 1) - 1) * 100);
    if (bon > 0) details.push(`You now earn ${bon}% extra ${sd.name} XP.`);
    if (next) { const short = DQ.ui && DQ.ui.unlockShort ? DQ.ui.unlockShort({ what: book[next].join(', ') }) : ''; if (short) { const names = short.split(/, (?![^()]*\))/).map(x => x.replace(/ \([^()]*\)$/, '')); details.push(`At level ${next} you unlock ${names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]}.`); } }
  }
  if (DQ.sim.on) DQ.sim.levels.push([sk, to]);
  else { DQ.log(`${sd.name} level ${to} reached.`, 'quest'); DQ.emit('levelup', sk, to); }
  DQ.notify({ kind: 'level', key: 'lvl:' + sk, page: sd.page, skill: sk, from, to, news: !!news, unlocks: unlockedDetails, icon: sk, col: sd.col, title: `${sd.name} level ${to}!`, text: details.join(' '), action: levelAction(sk, from, to), sound: 'level', ttl: 14000, burst: true });
  DQ.achDirty = true; checkQuests(); DQ.emit('lvl');
}
function onAdv(from, to) {
  const gains = [];
  if (DQ.sim.on) DQ.sim.adv = to;
  D.SKILLS.forEach(s => {
    if (!s.quest && !s.actionReq && s.unlock > from && s.unlock <= to) {
      S().unlocked[s.id] = true; gains.push(s.name);
      DQ.notify({ kind: 'unlock', key: 'unlock:' + s.id, icon: s.id, col: s.col, title: `${s.name} unlocked`, text: s.blurb, action: { label: `Open ${s.name}`, fn: () => DQ.go(s.page) }, sound: 'unlock', ttl: 12000, burst: true });
    }
  });
  for (const [page, level, title, icon] of [
    ['house', D.HOUSE.adv, 'Housing', 'house'],
    ['hirelings', D.HIRE.adv, 'Workers', 'users']
  ]) if (level > from && level <= to) { gains.push(title); DQ.notify({ kind: 'unlock', key: 'feature:' + page, page, icon, title: `${title} unlocked`, text: page === 'house' ? 'Build your cottage under Town.' : 'Hire help under Town.', action: { label: `Open ${title}`, fn: () => DQ.go(page) }, sound: 'unlock', ttl: 12000 }); }
  if (!DQ.sim.on) {
    DQ.log(`Hero level ${to} reached.`, 'quest'); DQ.emit('herolevel', from, to); /* live play only: js/weight.js answers it */
  }
  DQ.notify({ kind: 'adv', key: 'adv', news: gains.length > 0, icon: 'star', col: '#d8a64a', title: `Hero level ${to}!`, text: (gains.length ? `You’ve unlocked ${gains.length > 1 ? gains.slice(0, -1).join(', ') + ' and ' + gains[gains.length - 1] : gains[0]}. ` : '') + `You now earn ${((to - 1) * .25).toFixed(1).replace(".0", "")}% more XP in every skill.`, sound: 'level', ttl: 14000, burst: true, from, to, gains: gains.slice() });
  DQ.achDirty = true; checkQuests(); DQ.emit('lvl');
}
DQ.addCoins = (n, o = {}) => {
  if (n <= 0) return; S().coins += n; if (!o.noStat) S().stats.earned += n;
  if (DQ.sim.on) DQ.sim.coins += n; else DQ.pulse('.stat.coins');
};
DQ.grant = (id, n = 1) => {
  const it = D.ITEMS[id], seen = S().seen.items || (S().seen.items = {});
  if (!Object.keys(seen).length) Object.keys({ ...S().inv, ...S().bank, ...S().equip }).forEach(k => { if (D.ITEMS[k]) seen[k] = 1; });
  const fresh = !seen[id] && DQ.have(id) === 0; DQ.give(id, n);
  if (fresh) { seen[id] = 1; if (!DQ.sim.on && !DQ.forecasting) { DQ.sfx('discover'); DQ.notify({ kind: 'discovery', key: 'discovery:' + id, icon: it.ic, col: it.col, title: `New item: ${it.name}`, text: '', sound: false }); } }
  if (DQ.sim.on) {
    DQ.sim.items[id] = (DQ.sim.items[id] || 0) + n;
    const card = DQ.sim.activeSummary;
    if (card) card.items[id] = (card.items[id] || 0) + n;
  }
  if (!DQ.sim.on && !DQ.forecasting) DQ.noteItemGain?.(id, n);
  if (it.rare) S().stats.rare++;
  return it;
};
/* said once each time the last slot goes (owner, 22 Dec 2026), then the top bar's amber Full until there is room again; a
   slot that empties and fills over and over (cooking the last raw fish) does not say it again within five minutes */
let packSaid = -Infinity;
DQ.on('packfull', () => { if (DQ.forecasting) return; const now = Date.now(); if (now - packSaid < 3e5) return; packSaid = now;
  DQ.notify({ kind: 'info', key: 'overflow', icon: 'bank', col: '#8fa09e', title: 'Your backpack is full', text: 'New kinds of item now go straight to your bank. Sell or bank things to make room.', sound: 'notify', ttl: 10000 }); });

/* ---------- Quests ---------- */
DQ.townUnlocked = id => !!S().towns[id];
DQ.questUnlocked = q => DQ.townUnlocked(q.town) && DQ.advLvl() >= q.adv && (!q.req || (S().q[q.req] && S().q[q.req].s === 'done'));
DQ.questState = q => { const s = S().q[q.id]; return s ? s.s : DQ.questUnlocked(q) ? 'new' : 'locked'; };
DQ.objProg = (q, st, i) => { const o = q.obj[i]; if (o.ev === 'level') return Math.min(DQ.lvl(o.key), o.n); if (!st) return 0; if (o.ev === 'deliver') return Math.min(DQ.have(o.key), o.n); if (o.ev === 'visit') return S().towns[o.key] && S().towns[o.key].visited ? 1 : 0; if (o.ev === 'boss' && o.before && D.MON[o.key] && S().towns[D.MON[o.key].town] && S().towns[D.MON[o.key].town].boss) return o.n; return st.p[i]; };
/* a boss objective marked `before` counts a win from before the quest (The Bells Below the Tide: Barnacle once is enough) */
DQ.questBlockers = q => { const out = []; if (!DQ.townUnlocked(q.town)) { const t = D.TOWN[q.town], prev = D.TOWNS[t.idx - 1]; out.push(`Reach ${t.name}${prev ? ` (beat ${D.MON[prev.boss].boss.short} or finish restoring ${prev.name})` : ''}`); } if (DQ.advLvl() < q.adv) out.push(`Hero level ${q.adv} (you: ${DQ.advLvl()})`); if (q.req && !(S().q[q.req] && S().q[q.req].s === 'done')) out.push(`Finish “${D.QM[q.req].name}”`); return out; };

/* One part of a multi-part quest is finished: say so and offer the next part (otherwise players keep repeating the finished one) */
const OBJ_KIND = { catch: 'fish', chop: 'wood', mine: 'mine' };
function objDone(q, st, i) {
  if (DQ.sim.on || DQ.forecasting) return;
  const next = q.obj.findIndex((o, j) => j !== i && DQ.objProg(q, st, j) < o.n);
  if (next < 0) return; /* whole quest done: the 'ready to claim' notice covers it */
  if (DQ.emit) DQ.emit('objdone', q.id, i, next);
  /* the quest row already shows the next objective for the quest it tracks, so no toast for it (owner, 18 Dec 2026) */
  if (DQ.ui && DQ.ui.trackedQuestId && DQ.ui.trackedQuestId() === q.id) return;
  const o = q.obj[next], kind = OBJ_KIND[o.ev], node = kind && D.NODE[kind + ':' + o.key];
  const go = node && DQ.nodeHere(node) && DQ.skillUnlocked(node.skill) && DQ.lvl(node.skill) >= node.lvl;
  const act = go ? { label: 'Start ' + (kind === 'mine' ? 'mining' : kind === 'wood' ? 'chopping' : 'fishing'), fn: () => DQ.startAct(kind, o.key) } : { label: 'View quest', fn: () => DQ.go('quests') };
  DQ.notify({ kind: 'quest', key: 'qo:' + q.id + ':' + i, icon: 'quest', col: '#d8a64a', title: `${q.name}: part done`, text: `${q.obj[i].label} is finished. Next: ${o.label}.`, action: act, sound: 'quest', ttl: 12000 });
}
DQ.qev = (ev, key, n = 1) => {
  let ch = false; const doneObj = [];
  for (const q of D.QUESTS) {
    const st = S().q[q.id]; if (!st || st.s !== 'active') continue;
    q.obj.forEach((o, i) => { if (o.ev === ev && (o.key === '*' || o.key === key) && st.p[i] < o.n) { st.p[i] = Math.min(o.n, st.p[i] + n); ch = true; if (st.p[i] >= o.n) doneObj.push([q, st, i]); } });
  }
  doneObj.forEach(([q, st, i]) => objDone(q, st, i));
  if (ch) checkQuests();
};
function checkQuests() {
  for (const q of D.QUESTS) {
    const st = S().q[q.id];
    if (st && st.s === 'active' && q.obj.every((o, i) => DQ.objProg(q, st, i) >= o.n)) {
      st.s = 'ready';
      DQ.log(`Quest ready: ${q.name}.`, 'quest');
      DQ.notify({ kind: 'quest', key: 'qr:' + q.id, icon: 'quest', col: '#d8a64a', title: 'Quest ready to claim', text: q.name, action: { label: 'Claim reward', fn: () => DQ.go('quests') }, sound: 'quest', ttl: 12000 });
      DQ.emit('quests');
    }
  }
  announceQuests();
}
function announceQuests() {
  if (DQ.sim.on) return;
  let fresh = D.QUESTS.filter(q => DQ.questState(q) === 'new' && !S().seen['q:' + q.id]);
  if (!fresh.length) return;
  fresh.forEach(q => S().seen['q:' + q.id] = 1);
  if (DQ.firstRun) return;
  fresh.filter(q => q.main && D.SK[q.unlocks]).forEach(q => { const s = D.SK[q.unlocks]; DQ.notify({ kind: 'unlock', key: 'mq:' + q.id, icon: q.unlocks, col: s.col, title: `Main quest: ${q.name}`, text: !DQ.skillUnlocked(q.unlocks) ? `${q.giver} in ${D.TOWN[q.town].name} can teach you ${s.name}.` : `From ${q.giver} in ${D.TOWN[q.town].name}.`, action: { label: 'View quest', fn: () => { DQ.ui.questTab = 'available'; DQ.go('quests'); } }, sound: 'unlock', ttl: 14000, burst: true }); });
  fresh = fresh.filter(q => !q.main); if (!fresh.length) { DQ.emit('quests'); return; }
  DQ.notify({ kind: 'quest', key: 'qnew', icon: 'quest', col: '#d8a64a', title: fresh.length === 1 ? 'New quest available' : `${fresh.length} new quests available`, text: fresh.length === 1 ? `${fresh[0].name}, from ${fresh[0].giver}.` : fresh.slice(0, 2).map(q => q.name).join(', ') + (fresh.length > 2 ? '…' : ''), action: { label: 'View quests', fn: () => DQ.go('quests') }, sound: 'notify', ttl: 10000 });
  DQ.emit('quests');
}
DQ.startQuest = id => {
  const q = D.QM[id]; if (DQ.questState(q) !== 'new') return;
  S().q[id] = { s: 'active', p: q.obj.map(() => 0), ...DQ.questStamp(id) }; DQ.sfx('quill'); /* the quill signs you up (27 Nov 2026) */
  const P = S().pins = S().pins || []; if (!P.includes(id)) { P.unshift(id); if (P.length > 3) P.pop(); } DQ.log(`Quest started: ${q.name}.`, 'quest');
  checkQuests(); DQ.emit('quests');
};
DQ.questReward = q => {
  if (q.id !== 'boar_hunt') return q.reward;
  const record = S().q[q.id];
  if (record?.s === 'done' && !record.weaponStyle) return q.reward;
  const style = record?.weaponStyle || DQ.weaponStyle();
  const weapons = { melee: 'iron_sword', ranged: 'bow_oak', magic: 'staff_oak' };
  const weapon = weapons[style];
  return weapon ? { ...q.reward, items: { ...q.reward.items, [weapon]: 1 } } : q.reward;
};
DQ.rewardText = (r, q) => [q && q.unlocks ? `Unlocks ${D.SK[q.unlocks].name}` : '', ...Object.entries(r.xp || {}).map(([k, v]) => `${fmt(v)} ${D.SK[k].name} XP`), r.coins ? `${fmt(r.coins)} coins` : '', ...Object.entries(r.items || {}).map(([k, v]) => `${v > 1 ? v + ' ' : ''}${itemName(k)}`)].filter(Boolean);
DQ.claimQuest = id => {
  const q = D.QM[id], st = S().q[id]; if (!st || st.s !== 'ready') return;
  const short = q.obj.find(o => o.ev === 'deliver' && DQ.have(o.key) < o.n);
  if (short) { st.s = 'active'; DQ.emit('quests'); return DQ.toast(`You need ${short.n} ${itemName(short.key).toLowerCase()} to hand in`, true); }
  q.obj.forEach(o => { if (o.ev === 'deliver') DQ.take(o.key, o.n); });
  if (id === 'boar_hunt') st.weaponStyle ||= DQ.weaponStyle();
  st.s = 'done'; const r = DQ.questReward(q);
  if (q.unlocks && !S().unlocked[q.unlocks]) { const s = D.SK[q.unlocks]; S().unlocked[q.unlocks] = true; DQ.sfx('unlock'); DQ.notify({ kind: 'unlock', key: 'unlock:' + s.id, icon: s.id, col: s.col, title: `${s.name} unlocked!`, text: `${q.giver} has taught you ${s.name.toLowerCase()}. ${s.blurb}`, action: { label: `Open ${s.name}`, fn: () => DQ.go(s.page) }, sound: false, ttl: 14000, burst: true }); DQ.emit('lvl'); }
  const xpSource=DQ.xpSource;DQ.xpSource='From the quest “'+q.name+'”';
  try{Object.entries(r.xp || {}).forEach(([k, v]) => DQ.addXp(k, v, { raw: true }));}finally{DQ.xpSource=xpSource;}
  DQ.addCoins(r.coins || 0); Object.entries(r.items || {}).forEach(([k, v]) => DQ.grant(k, v));
  DQ.log(`Quest complete: ${q.name}.`, 'quest');
  DQ.notify({ kind: 'quest', key: 'qd:' + id, icon: 'quest', col: '#f3d58a', title: `Quest complete: ${q.name}`, thanks: !!q.thanks, text: (q.thanks ? `${DQ.questSaid ? DQ.questSaid(q) : `${q.giver}: “${q.thanks}”`} ` : '') + (DQ.titleNod ? DQ.titleNod(q) : '') + 'Rewards: ' + DQ.rewardText(r, q).join(', '), sound: 'quest', burst: true, ttl: 10000 });
  DQ.achDirty = true; checkQuests(); DQ.emit('quests');
};

/* ---------- Achievements ---------- */
DQ.checkAch = () => {
  const fresh = [];
  for (const a of D.ACH) {
    if (S().ach[a.id]) continue;
    if ((a.val() || 0) >= a.goal) {
      S().ach[a.id] = Date.now(); DQ.addCoins(a.coins, { noStat: true }); fresh.push(a);
      try { window.dqNative && window.dqNative.achievement(a.id); } catch (e) {}
    }
  }
  /* no activity digest (owner, 4 Dec 2026): each achievement rises as its own note under the live-notes limits
     (one on screen, three a burst, the rest straight to the bell); only the first chimes */
  fresh.forEach((a, i) => DQ.notify({ kind: 'ach', key: 'ach:' + a.id, icon: a.ic, col: '#f3d58a', title: `Achievement: ${a.name}`, text: `${a.did || a.desc} +${fmt(a.coins)} coins.`, action: { label: 'View achievements', fn: () => DQ.go('achievements') }, sound: DQ.sim.settling || i ? false : 'ach', ttl: 8000 }));
  if (fresh.length) DQ.emit('ach');
  DQ.achDirty = false;
};

/* ---------- Activities ---------- */
const KIND_SKILL = { fish: 'fishing', wood: 'woodcutting', mine: 'mining', thieve: 'thieving', alch: 'magic' };
/* Activity kinds added by later skills (Sailing's voyages, Beastmastery's training): each registers
   { skill, page, label(a), dur(id), check(id) -> refusal text or '', done(a) } here (Nov 2026). */
const EXT = DQ.KIND_EXT = DQ.KIND_EXT || {};
DQ.actKey = a => a ? a.kind + ':' + a.id : '';
DQ.actSkill = a => { a = a || DQ.act; if (!a) return null; if (EXT[a.kind]) return EXT[a.kind].skillFor?.(a.id) || EXT[a.kind].skill; if (a.kind === 'recipe') return D.RECIPES[a.id].skill; if (a.kind === 'fight') { const st = DQ.weaponStyle(); return st === 'ranged' ? 'ranged' : st === 'magic' ? 'magic' : D.SK[meleeSkill()].id; } return KIND_SKILL[a.kind]; };
DQ.actLabel = a => {
  a = a || DQ.act; if (!a) return ''; if (EXT[a.kind]) return EXT[a.kind].label(a);
  if (a.kind === 'fish') return `Fishing ${D.NODE['fish:' + a.id].name.toLowerCase()}`;
  if (a.kind === 'wood') return `Cutting ${D.NODE['wood:' + a.id].name.toLowerCase()}`;
  if (a.kind === 'mine') return `Mining ${D.NODE['mine:' + a.id].name.toLowerCase()}`;
  if (a.kind === 'thieve') return `Pickpocketing: ${D.NODE['thieve:' + a.id].name.toLowerCase()}`;
  if (a.kind === 'alch') return `Alchemy on ${itemName(a.id).toLowerCase()}`;
  if (a.kind === 'fight') return `${D.MON[a.id].boss ? 'Challenging' : 'Fighting'} ${D.MON[a.id].name}`;
  const r = D.RECIPES[a.id]; return ({ cooking: 'Cooking', crafting: 'Crafting', enchanting: r.tab === 'Infusions' ? 'Infusing' : 0 }[r.skill] || 'Making') + ' ' + r.name.toLowerCase();
};
const baseDur = (kind, id) => kind === 'recipe' ? D.RECIPES[id].t : kind === 'alch' ? 2600 : kind === 'fight' ? 2000 : D.NODE[kind + ':' + id].t;
DQ.durFor = (kind, id) => { if (EXT[kind]) return Math.round(EXT[kind].dur(id) * DQ.speedMult(EXT[kind].skillFor?.(id) || EXT[kind].skill)); const sk = kind === 'recipe' ? D.RECIPES[id].skill : KIND_SKILL[kind]; return Math.round(baseDur(kind, id) * (sk ? DQ.speedMult(sk) : 1)); };
DQ.successChance = (kind, n) => {
  const L = DQ.lvl(n.skill);
  return kind === 'thieve' ? clamp(.5 + (L - n.lvl) * .016, .4, .95) : clamp(.58 + (L - n.lvl) * .012, .55, .96);
};
/* Cooking (Nov 2026): any fish you hold raw can be cooked, whatever your level; your Cooking level sets how often it
   burns. At the recipe's level 30%, falling 2.5% per level above it to 1%; below the recipe's level 4% more per level
   short, up to 85%. (Was 55% at level, falling 2% per level.) */
/* Cooking discovers fish through actual acquisition/history, never through Cooking level alone. */
DQ.rememberItem = id => {if(D.ITEMS[id]){const seen=S().seen.items||(S().seen.items={}),fresh=!seen[id];seen[id]=1;if(fresh&&!DQ.forecasting&&!DQ.sim.on)DQ.emit('itemfound',id);}};
DQ.itemDiscovered = id => {
 if(id==='coins')return true;
 if(S().seen.items?.[id]||DQ.have(id)>0||Object.values(S().equip).includes(id))return true;
 if(S().workers.some(w=>(w.made?.[id]||0)>0))return true;
 return Object.entries(S().mast||{}).some(([key,n])=>{if(n<=0)return false;const sep=key.indexOf(':'),kind=key.slice(0,sep),k=key.slice(sep+1);return D.NODE[kind+':'+k]?.item===id||kind==='recipe'&&!!(D.RECIPES[k]?.out[id]||D.RECIPES[k]?.in[id])||kind==='crop'&&id==='crop_'+k||kind==='animal'&&D.ANIMAL[k]?.prod===id||kind==='brew'&&k===id;});
};
/* the action word that gets an item (owner, 29 Nov 2026: "rather than 'find' it should use the action of the skill ...
   These small action words give the player cues on how they can unlock it"): Mine, Catch, Chop, Steal, Harvest, Farm,
   Smelt, Smith, Cook, Craft, Brew, Enchant, Make, Buy, Hunt or Loot; Find only when nothing says how */
const MAKE_VERB={smithing:'Smith',cooking:'Cook',crafting:'Craft',herbalism:'Brew',enchanting:'Enchant',carpentry:'Make',magic:'Make',exploration:'Make'};
const NODE_VERB={fish:'Catch',wood:'Chop',mine:'Mine',thieve:'Steal'};
DQ.ingredientDiscovery = id => {
 const node=Object.values(D.NODE).filter(n=>n.item===id).sort((a,b)=>a.lvl-b.lvl)[0];
 if(node)return {skill:node.skill,level:node.lvl,page:D.SK[node.skill].page,kind:node.kind,id:node.id,verb:NODE_VERB[node.kind]||'Find',label:`${D.SK[node.skill].name} ${node.lvl}`};
 const crop=D.CROPS?.find(c=>'crop_'+c.id===id);if(crop)return {skill:'farming',level:crop.lvl,page:'farming',verb:'Harvest',label:`Farming ${crop.lvl}`};
 const animal=D.ANIMALS?.find(a=>a.prod===id);if(animal)return {skill:'farming',level:animal.lvl,page:'farming',verb:'Farm',label:`Farming ${animal.lvl}`};
 const recipe=Object.values(D.RECIPES).filter(r=>Object.keys(r.out||{})[0]===id&&!r.treatise&&(!r.secret||DQ.recipeUsable?.(r))).sort((a,b)=>a.lvl-b.lvl)[0];
 if(recipe)return {skill:recipe.skill,level:recipe.lvl,page:D.SK[recipe.skill].page,kind:'recipe',id:recipe.id,verb:recipe.skill==='smithing'&&(recipe.id.startsWith('smelt_')||D.ITEMS[id]?.ic==='bar')?'Smelt':MAKE_VERB[recipe.skill]||'Make',label:`${D.SK[recipe.skill].name} ${recipe.lvl}`};
 if(D.ITEMS[id]?.type==='gem')return {skill:'mining',level:1,page:'mining',verb:'Mine',label:'Mining 1, rare find'};
 const shop=Object.entries(D.SHOPS||{}).find(([town,items])=>items.includes(id)&&DQ.townUnlocked(town))||Object.entries(D.SHOPS||{}).find(([,items])=>items.includes(id));
 if(shop)return {page:'shop',verb:'Buy',label:`Shop, ${DQ.townUnlocked(shop[0])?D.TOWN[shop[0]].name:'reach a later town'}`};
 const drop=D.MONLIST.find(m=>m.drops?.some(d=>d[0]===id));if(drop)return {page:'combat',verb:(drop.hl||drop.huntKind||(DQ.isAnimal&&DQ.isAnimal(drop.id)))?'Hunt':'Loot',label:(drop.boss||drop.mini)?.req?`Combat ${(drop.boss||drop.mini).req}, creature drop`:'Combat, creature drop'};
 return {page:'bestiary',label:'Guide, discover where this comes from'};
};
DQ.recipeDiscovery = r => {if(!r)return null;const fish=DQ.cookingDiscovery(r);if(fish&&!fish.known)return {...fish,item:fish.node.item,source:DQ.ingredientDiscovery(fish.node.item)};const item=Object.keys(r.in||{}).find(id=>!DQ.itemDiscovered(id)&&!(fish?.known&&(D.NODES.fish||[]).some(n=>n.item===id||n.item.replace(/^raw_/,'')===id)));if(!item)return null;const source=DQ.ingredientDiscovery(item);return {known:false,item,source,reason:`${DQ.findVerb?DQ.findVerb(item):'Find'} ${DQ.lowItem(D.ITEMS[item].name)} first (${source.label})`};};
DQ.cookingDiscovery = r => {
 if(!r||r.skill!=='cooking')return null;
 const inputs=Object.keys(r.in||{}),nodes=(D.NODES.fish||[]).filter(n=>inputs.includes(n.item)||inputs.includes(n.item.replace(/^raw_/,'')));
 if(!nodes.length)return null;
 const known=n=>{const raw=n.item,cooked=raw.replace(/^raw_/,''),seen=S().seen.items||{};return !!(seen[raw]||seen[cooked]||DQ.have(raw)||DQ.have(cooked)||(S().mast||{})['fish:'+n.id]||Object.entries(S().mast||{}).some(([k,count])=>count>0&&k.startsWith('recipe:')&&D.RECIPES[k.slice(7)]?.in[raw])||S().workers.some(w=>(w.made?.[raw]||0)>0));};
 const node=nodes.find(n=>!known(n))||nodes[0];
 return {known:nodes.every(known),node,reason:`Catch ${D.ITEMS[node.item].name} first, Fishing ${node.lvl}`};
};
DQ.recipeDiscovered = r => !DQ.recipeDiscovery(r);
DQ.recipeLvlOk = r => !!r && (DQ.lvl(r.skill) >= DQ.recipeLvl(r) || (r.skill === 'cooking' && !!r.burn && Object.keys(r.in || {}).some(k => /^raw_/.test(k) && DQ.have(k) > 0)));
DQ.burnChance = r => { const gap = DQ.lvl('cooking') - r.lvl; return gap >= 0 ? clamp(.30 - gap * .025 - DQ.fx().burn, .01, .30) : clamp(.30 - gap * .04 - DQ.fx().burn, .01, .85); };
DQ.canMake = r => !(DQ.recipeGate&&DQ.recipeGate(r)) && Object.entries(DQ.recipeIn(r)).every(([k, n]) => DQ.have(k) >= n);
const meleeSkill = () => ({ accurate: 'melee', aggressive: 'melee', defensive: 'defence' }[S().style.melee]);

const recoveryActive = () => S().recoveryLeft > 0;
/* Recovering from a defeat (owner, 4 Dec 2026: "Maybe you can't combat for five minutes but you can still do skills but
   they take twice as long as usual"): no fights, drills or scouting until it is over; every other task runs at half speed. */
DQ.restBars = kind => kind === 'fight' || kind === 'drill' || kind === 'scout';
DQ.recovering = () => !DQ.forecasting && recoveryActive();
DQ.REST_SLOW = 2;
const stopTime = () => DQ.sim.on && DQ.sim.awayNow !== undefined ? DQ.sim.awayNow : Date.now();
/* running short of what a task uses: js/restock.js buys or fetches more while nobody is there (safe defaults in js/util.js) */
DQ.startAct = (kind, id, o = {}) => {
  if (DQ.act && DQ.act.kind === kind && DQ.act.id === id && !o.quiet) return DQ.stopAct();
  const bad = m => { if (!o.quiet) DQ.toast(m, true); o.onBlocked?.(m); return false; };
  if (recoveryActive() && DQ.restBars(kind)) return bad(`Too battered to fight for another ${DQ.fmtTime(S().recoveryLeft)}. Other work still goes, at half speed.`);
  if (o.queued && !DQ.forecasting && DQ.supplyStart({ kind, id, pace: o.pace, rule: o.rule, limit: o.limit })) return true; /* gone to fetch what it lacks first */
  if (kind === 'recipe') {
    const r = D.RECIPES[id]; if(!r)return bad('Unknown recipe');const gate=DQ.recipeGate&&DQ.recipeGate(r);if(gate)return bad(gate);if (!DQ.skillUnlocked(r.skill)) return bad(`${D.SK[r.skill].name} is not unlocked yet`);
    if (!DQ.recipeLvlOk(r)) return bad(`Needs ${D.SK[r.skill].name} ${r.lvl}`);
    if (DQ.recipeUsable && !DQ.recipeUsable(r)) return bad('You haven’t found this recipe');
    const discovery=DQ.recipeDiscovery(r);if(discovery)return bad(discovery.reason);
    if (!DQ.canMake(r)) return bad('You are missing materials');
  } else if (kind === 'alch') {
    if (!DQ.skillUnlocked('magic') || DQ.lvl('magic') < D.ALCH[0].lvl) return bad(`Alchemy needs Magic ${D.ALCH[0].lvl}`);
    if (DQ.have('rune') < 2) return bad('You need Arcane runes. The shop sells them.');
    if (DQ.have(id) < DQ.alchNeed(id)) return bad(`You need ${DQ.alchNeed(id)} ${itemName(id).toLowerCase()} for that`);
  } else if (kind === 'fight') {
    const preparation = DQ.openingCombatNeed?.();
    if (preparation) return bad(preparation.detail);
    const m = D.MON[id];
    if (!m) return bad('Unknown opponent');
    if (!m.raid && m.town !== S().town) return bad(`${m.name} lives in ${D.TOWN[m.town].name}`);
    if (m.tower && DQ.towerOpen && !DQ.towerOpen()) return bad('Trial tower unlocks at Combat ' + D.TOWER_MIN);
    if (m.boss && DQ.combatLvl() < m.boss.req) return bad(`You need combat level ${m.boss.req} to challenge ${m.boss.short}`);
    if (m.mini && DQ.combatLvl() < m.mini.req) return bad(`You need combat level ${m.mini.req} to challenge ${m.mini.short}`);
    const supply = DQ.fightSupplyNeed();
    if (supply) return bad(supply.reason);
    D.rescaleFoes(); DQ.fight = { id, hp: m.hp, round: 0, mt: 0, ma: 0, pa: 0, phase: 0, st: 0 };
  } else if (EXT[kind]) {
    const skill = EXT[kind].skillFor?.(id) || EXT[kind].skill;
    if (!DQ.skillUnlocked(skill)) return bad(`${D.SK[skill].name} is not unlocked yet`);
    const why = EXT[kind].check(id); if (why) return bad(why);
  } else {
    const n = D.NODE[kind + ':' + id];
    if (!n) return bad('Unknown activity');
    if (!DQ.nodeHere(n)) return bad(DQ.nodeRegional(n) ? `That is only found in ${D.TOWN[n.town].name}` : `Reach ${D.TOWN[n.town].name} once to discover this`);
    if (!DQ.skillUnlocked(n.skill)) return bad(`${D.SK[n.skill].name} is not unlocked yet`);
    if (DQ.lvl(n.skill) < n.lvl) return bad(`Needs ${D.SK[n.skill].name} ${n.lvl}`);
  }
  if (DQ.act) { DQ.act = null; DQ.fight = kind === 'fight' ? DQ.fight : null; }
  const pace = o.pace || S().defPace || 'steady', rule = o.rule || 'none';
  DQ.act = { kind, id, t0: Date.now(), pace, rule, count: 0, elapsed: 0, progress: 0, limit: o.limit || 0 }; DQ.act.dur = DQ.actDur(DQ.act);
  const sk = DQ.actSkill(DQ.act); DQ.act.lvlTarget = sk ? Math.min(99, DQ.lvl(sk) + 1) : 0;
  const supplies = { preferredAmmo: kind === 'fight' ? S().ammo.id : null };
  Object.assign(DQ.act, supplies);
  S().act = { kind, id, pace, rule, count: 0, elapsed: 0, lvlTarget: DQ.act.lvlTarget, limit: o.limit || 0, ...supplies };
  if (!DQ.forecasting) delete S().lastPlannedStop;
  if (!DQ.forecasting) { S().seen.firstTask = true; DQ.sfx('start'); DQ.log(DQ.actLabel() + '.'); DQ.emit('act'); } return true;
};
/* Athleticism's Speed (js/athletics.js, DQ.athMult('speed')) takes up to 9.8% off the time between attacks */
const athSpeed = () => DQ.athMult ? DQ.athMult('speed') : 1;
DQ.combatInterval = () => {
  const W=D.WTYPES[D.weaponType()]||D.WTYPES.sword;
  return Math.round(W.speed*(1-Math.min(.24,Math.max(0,DQ.combatLvl()-1)*.003))*(DQ.uniqueFx&&DQ.uniqueFx().swift?.9:1)*(DQ.rareFx&&DQ.rareFx()&&DQ.rareFx().fx==='quick'?1-DQ.rareFx().spd:1)*athSpeed());
};
DQ.combatSpeedText = () => { const W=D.WTYPES[D.weaponType()]||D.WTYPES.sword,ms=DQ.combatInterval(),lv=Math.round(Math.min(.24,Math.max(0,DQ.combatLvl()-1)*.003)*100),gale=DQ.uniqueFx&&DQ.uniqueFx().swift,RX=DQ.rareFx&&DQ.rareFx(),quick=RX&&RX.fx==='quick',ath=Math.round((1-athSpeed())*1000)/10; return `${W.name}: ${(ms/1000).toFixed(2)}s per attack, ${lv}% faster from Combat level${gale?', 10% faster from Gale':''}${quick?`, ${Math.round(RX.spd*100)}% faster from ${RX.name}`:''}${ath>0?`, ${ath}% faster from Speed`:''}`; };
DQ.actDur = a => {
  let d = DQ.durFor(a.kind, a.id);
  if (a.kind === 'fight') d = DQ.combatInterval();
  else if (DQ.recovering()) d *= DQ.REST_SLOW;
  const base = Math.round(d / D.PACE[a.pace || 'steady'].speed * DQ.buffMult('slow'));
  /* a fight's breath sits inside the round; a tree's or rock's rest is added, and paid back by quicker swings after it */
  return a.kind === 'fight' ? base : base + (a.rest || 0) - (a.repay || 0);
};
DQ.recordTaskStop = (task, reason, done = false) => {
  if (DQ.forecasting) return;
  const label = task.kind === 'fight' && !D.MON[task.id] || task.kind === 'recipe' && !D.RECIPES[task.id]
    || !EXT[task.kind] && !['recipe', 'fight', 'alch'].includes(task.kind) && !D.NODE[DQ.actKey(task)]
    ? 'Unknown activity' : DQ.actLabel(task);
  const entry = { label, reason, at: stopTime(), done };
  S().lastTaskStop = entry;
  if (DQ.sim.on) {
    DQ.sim.stop = { ...entry, after: DQ.sim.elapsed };
    (DQ.sim.stops ||= []).push(DQ.sim.stop);
  }
};
/* a first boss win is a moment (owner, 11 Dec 2026: "Let the victory moment land with its full pop-up; player chooses
   when to move on"): the fight stays on the stage and the queue waits until its pop-up closes, or two minutes pass with
   nobody there (an idle game keeps working unattended). Live play only: never in a simulation, forecast or time away. */
/* the arrows an empty quiver takes: ones in the pack the hero can use, lowest rarity first, then the cheapest */
DQ.pickAmmo = () => [...new Set([...Object.keys(S().inv || {}), ...Object.keys(S().bank || {})])].filter(id => D.ITEMS[id] && D.ITEMS[id].slot === 'ammo' && DQ.have(id) > 0 && DQ.canEquip(id).ok)
  .sort((a, b) => ((DQ.itemRarityTier ? DQ.itemRarityTier(a) : 0) - (DQ.itemRarityTier ? DQ.itemRarityTier(b) : 0)) || ((D.ITEMS[a].tier || 0) - (D.ITEMS[b].tier || 0)))[0] || null;
DQ.autoLoadAmmo = () => { if (S().ammo && S().ammo.n > 0) return false; const id = DQ.pickAmmo(); if (!id) return false;
  const was = S().ammo && S().ammo.id; if (was && was !== id) { S().ammo = { id: null, n: 0 }; delete S().equip.ammo; }
  const r = DQ.equipItem(id); if (r && r.ok && !DQ.sim.on && !DQ.forecasting) DQ.log(`Loaded ${D.ITEMS[id].name.toLowerCase()} into your quiver.`); return !!(r && r.ok); };
DQ.bossHold = null;
DQ.holdForBoss = id => { if (DQ.sim.on || DQ.forecasting || typeof document === 'undefined') return;
  clearTimeout(DQ.holdForBoss.t); DQ.bossHold = id; DQ.holdForBoss.t = setTimeout(() => DQ.releaseBossHold(), 120000); };
DQ.releaseBossHold = () => { if (!DQ.bossHold) return; DQ.bossHold = null; clearTimeout(DQ.holdForBoss.t);
  if (!DQ.act && DQ.advanceQueue) DQ.advanceQueue(); if (DQ.ui && DQ.ui.view === 'combat' && DQ.ui.render) DQ.ui.render(false); };
DQ.stopAct = (silent, why, done) => { /* done: a batch finished as planned, shown as good news, not a warning */
  if (!DQ.act) return;
  const stopped = DQ.act, stoppedPage = EXT[stopped.kind] ? (EXT[stopped.kind].pageFor?.(stopped.id) || EXT[stopped.kind].page) : stopped.kind === 'recipe' ? D.RECIPES[stopped.id].skill : stopped.kind === 'fight' ? 'combat' : stopped.kind === 'alch' ? 'magic' : KIND_SKILL[stopped.kind];
  if (why && !DQ.forecasting) S().lastPlannedStop = why;
  if (why || done) DQ.recordTaskStop(stopped, why || 'Activity finished.', !!done);
  DQ.act = null; DQ.fight = null; S().act = null;
  /* while catching up on time away the next queued task starts at once; live, it waits for the current call to finish */
  if ((why || done) && !DQ.forecasting) { if (DQ.sim.on) { if (!DQ.act && DQ.advanceQueue) DQ.advanceQueue(); } else setTimeout(() => { if (!DQ.act && !DQ.bossHold) DQ.advanceQueue(); }, 0); }
  if (!DQ.sim.on) { if (!silent) { DQ.log('You stop what you were doing.'); DQ.sfx('stop'); } if (why && (S().queue || []).length) why += ' Moving on to your next queued task.'; if (why) DQ.notify(done ? { kind: 'info', key: 'stopped', page: stoppedPage, icon: 'check', col: '#5cc08a', title: 'Batch complete', text: why, sound: 'perk', ttl: 7000 } : { kind: 'warn', key: 'stopped', page: stoppedPage, icon: 'info', col: '#e5b04a', title: 'Task stopped', text: why, sound: 'stop', ttl: 9000 }); }
  if (!DQ.forecasting) DQ.emit('act');
};

/* without economy.js (D.ECONOMY) the coins are unscaled and the lucky finds never come */
const ECON = () => D.ECONOMY || { gatherCoinScale: 1, gatherTownScale: [] };
const extraCoins = () => ECON().gatherCoinScale * (ECON().gatherTownScale[townIdx()] || 1);
function floatItem(id, n) { const it = D.ITEMS[id]; DQ.floatAt(document.querySelector('.card.active .own') || document.querySelector('.card.active') || document.querySelector('.nowp'), `${DQ.ico(it.ic)}+${n} ${it.name.toLowerCase()}`, it.col); }
/* the XP drifts into that skill's row in the rail when it can (js/ui_feel.js); otherwise it rises where it was earned */
function floatXp(sk, x) { if (DQ.flowXp && DQ.flowXp(sk, x)) return; DQ.floatAt(document.querySelector('.card.active') || document.querySelector('.arena') || document.querySelector('.nowp'), `${DQ.ico(sk)}+${fmt(x)} XP`, D.SK[sk].col); }

function gatherDone(kind, n) {
  const sk = n.skill;
  /* Gathering completes through effort rather than an accuracy roll. */
  const qty = 1 + (chance(DQ.dblChance(sk)) ? 1 : 0) + (DQ.mastExtra && chance(DQ.mastExtra(kind, n.id)) ? 1 : 0);
  DQ.grant(n.item, qty);
  const x = DQ.addXp(sk, n.xp); floatXp(sk, x); floatItem(n.item, qty); if (DQ.act) DQ.act.count += qty;
  const ev = { fish: 'catch', wood: 'chop', mine: 'mine' }[kind]; S().stats[ev] += qty; DQ.qev(ev, n.id, qty);
  /* a fitted handle's extra ordinary log or ore on its count (js/modular_tools.js); no XP, rolls or stats of its own */
  if (DQ.gatherBonus) DQ.gatherBonus(kind, n);
  /* companion tricks (js/companions.js) */
  const T = k => DQ.trick && DQ.trick(k);
  if (T('fetch') && chance(1 / 40)) { fxHit('fetch'); DQ.grant(n.item, 1); DQ.trickNote(`fetched ${itemName(n.item).toLowerCase()}!`); }
  if (kind === 'fish' && T('school') && chance(1 / 12)) { fxHit('school'); DQ.grant(n.item, 1); DQ.trickNote('spotted a school! +1'); }
  if (T('echo') && chance(1 / 20)) { fxHit('echo'); DQ.grant(n.item, qty); DQ.trickNote('echo! +' + qty); }
  DQ.sfx(kind); DQ.petRoll('skill', sk); const k = extraCoins() * DQ.coinMult();
  if (kind === 'fish') {
    if (chance((ECON().fishPouchChance || 0) * (1 + DQ.fx().find))) { const c = Math.max(1, Math.round(rnd(8, 25) * k * (T('comb') ? 1.5 : 1))); if (T('comb')) fxHit('comb'); DQ.addCoins(c); DQ.floatAt(document.querySelector('.card.active'), `${ico('pouch')}+${c} coins`, '#f3d58a'); DQ.log(`You fish up a sodden coin pouch (${c} coins).`, 'good'); DQ.sfx('coin'); }
    if (chance((ECON().fishChestChance || 0) * (1 + DQ.fx().find))) {
      const coins = Math.max(1, Math.round(rnd(120, 260) * k));
      const gem = DQ.weighted(D.GEM_WEIGHTS);
      DQ.addCoins(coins);
      DQ.grant(gem);
      S().stats.rare++;
      DQ.log(`You haul up a sunken chest with ${coins} coins and ${DQ.aN(itemName(gem).toLowerCase())}.`, 'good');
    }
  } else if (kind === 'wood') {
    if (chance((ECON().woodNestChance || 0) * (1 + DQ.fx().find) * (T('nuts') ? 2 : 1))) { if (T('nuts')) fxHit('nuts');
      if (chance(.5)) { const c = Math.max(1, Math.round(rnd(15, 45) * k)); DQ.addCoins(c); DQ.log(`A bird’s nest holds ${c} coins.`, 'good'); DQ.floatAt(document.querySelector('.card.active'), `${ico('nest')}+${c} coins`, '#f3d58a'); DQ.sfx('coin'); }
      else { const g = DQ.weighted(D.GEM_WEIGHTS); DQ.grant(g); DQ.log(`A bird’s nest holds ${DQ.aN(itemName(g).toLowerCase())}.`, 'good'); DQ.sfx('gem'); }
    }
  } else if (kind === 'mine') {
    if (chance((ECON().mineGemChance || 0) * (1 + DQ.fx().find) * (T('seam') ? 2 : 1))) { if (T('seam')) fxHit('seam'); const g = DQ.weighted(D.GEM_WEIGHTS); DQ.grant(g); DQ.log(`You find an uncut ${itemName(g).toLowerCase()}!`, 'good'); DQ.floatAt(document.querySelector('.card.active .own'), `${ico('gem')}${itemName(g)}`, D.ITEMS[g].col); DQ.sfx('gem'); }
    if (chance((ECON().mineCoinChance || 0) * (1 + DQ.fx().find))) { const c = Math.max(1, Math.round(rnd(10, 30) * k)); DQ.addCoins(c); DQ.log(`You unearth old coins (${c}).`, 'good'); }
  }
}
function thieveDone(n) {
  const need = DQ.heistNeed && DQ.heistNeed(n); if (need) { const more = DQ.supplyOut(DQ.act); if (more === 'away' || more === 'done') return; if (!more) return DQ.stopAct(false, need); }
  /* a burglary's room or a heist's tumbler is a share of the target's own figures (js/thieving_jobs.js), worked out
     before the roll; a pickpocket is the whole of them */
  const st = (DQ.thiefStep && DQ.thiefStep(n)) || { xp: 1, coins: 1, loot: 1, pay: 0 };
  if (chance(DQ.riskFail(DQ.successChance('thieve', n)))) { if (DQ.act) DQ.act.count++;
    const c = st.coins ? Math.round(rnd(n.cmin, n.cmax) * st.coins * DQ.coinMult()) : 0; if (c) DQ.addCoins(c); DQ.petRoll('skill', 'thieving');
    const x = DQ.addXp('thieving', n.xp * st.xp); floatXp('thieving', x);
    if (c) DQ.floatAt(document.querySelector('.card.active .own') || document.querySelector('.card.active'), `${ico('coin')}+${c} coins`, '#f3d58a');
    S().stats.thieve++; DQ.qev('thieve', n.id); DQ.sfx('thieve'); if (st.pay && DQ.heistPay) DQ.heistPay(n, st.pay);
    if (c && DQ.trick && DQ.trick('echo') && chance(1 / 20)) { fxHit('echo'); DQ.addCoins(c); DQ.trickNote(`echo! +${c} coins`); }
    if (n.loot && st.loot) { const q = st.loot * Math.min(n.loot[1] * 2, n.loot[1] * (1 + Math.max(0, DQ.lvl('thieving') - n.lvl) * .02)), k = Math.floor(q) + (chance(q - Math.floor(q)) ? 1 : 0);
      if (k) { DQ.grant(n.loot[0], k); DQ.log(`You also lift ${k > 1 ? k + ' ' : ''}${itemName(n.loot[0]).toLowerCase()}.`, 'good'); } }
    DQ.thiefDone && DQ.thiefDone(n, true);
  } else {
    /* caught: a burglary starts again at the door; a heist's learned tumblers stay learned */
    DQ.thiefDone && DQ.thiefDone(n, false);
    if (DQ.unattended?.()) return;
    if (DQ.trick && DQ.trick('paws') && (S().gameTime || 0) - (S().pets.paws ?? -1e12) >= 60000) { S().pets.paws = S().gameTime || 0; fxHit('paws'); DQ.trickNote('covered for you!'); return; }
    const d = Math.max(1, Math.round(rnd(1, n.dmg) * DQ.pace().risk)); S().hp -= d; DQ.sfx('hurt');
    DQ.log(`You are caught! (${d} damage)`, 'bad'); DQ.floatAt(document.querySelector('.hud .hp'), `-${d} health`, '#e2574c');
    if (S().hp <= 0) return die(); autoEat();
  }
}
const missingRecipeInput = r => Object.entries(DQ.recipeIn(r)).find(([id, n]) => DQ.have(id) < n)?.[0];
/* a finished batch says what came out of it, not how many goes it took: doubles count, burnt ones are said apart */
const batchSay = r => { const got = DQ.act.got || 0, burnt = DQ.act.burnt || 0;
  return `${fmt(got)} ${r.name.toLowerCase()} made${burnt ? ` and ${fmt(burnt)} burnt` : ', as planned'}.${got ? ' Your pack is ready.' : ''}`; };
function recipeDone(r) {
  if (!DQ.canMake(r)) { const more = DQ.supplyOut(DQ.act); if (more === 'away' || more === 'done') return; if (!more) {
    const missing = missingRecipeInput(r);
    return DQ.stopAct(false, missing ? `Out of ${itemName(missing).toLowerCase()}.` : 'Recipe requirements changed.');
  } }
  const carry = DQ.infuseCarry(r);
  Object.entries(DQ.recipeIn(r)).forEach(([k, n]) => DQ.take(k, n));
  const outId = Object.keys(r.out)[0];
  if (DQ.act) DQ.act.count++;
  const taster = DQ.trick && DQ.trick('taster'); if (taster && r.burn && DQ.act && DQ.act.count === 1) fxHit('taster');
  if (r.burn && !(taster && DQ.act && DQ.act.count === 1) && chance(Math.min(.92, DQ.burnChance(r) * DQ.pace().risk * (taster ? .75 : 1)))) { DQ.grant('burnt'); S().stats.burn++; if (DQ.act) DQ.act.burnt = (DQ.act.burnt || 0) + 1; DQ.floatAt(document.querySelector('.card.active'), 'Burnt!', '#e2574c'); DQ.sfx('hurt'); }
  else {
    const dbl = !r.once && chance(DQ.dblChance(r.skill) + (DQ.mastExtra ? DQ.mastExtra('recipe', r.id) : 0) + DQ.recipeDbl(r)) ? 2 : 1;
    /* what the recipe makes this time (js/custom_weapons.js: a weapon forged with a fitted handle); the quest event below
       still names the recipe's own output */
    const out = DQ.recipeOut ? DQ.recipeOut(r) : r.out, outShown = Object.keys(out)[0];
    const had = DQ.have(outShown);
    Object.entries(out).forEach(([k, n]) => DQ.grant(k, n * dbl)); if (carry) carry();
    if (DQ.trick && DQ.trick('bellows') && r.skill === 'smithing' && r.tab === 'Bars' && chance(.1)) { fxHit('bellows'); Object.entries(r.out).forEach(([k, n]) => DQ.grant(k, n)); DQ.trickNote('an extra bar!'); }
    if (!r.once && DQ.trick && DQ.trick('echo') && chance(1 / 20)) { fxHit('echo'); Object.entries(out).forEach(([k, n]) => DQ.grant(k, n)); DQ.trickNote('echo! a free one'); }
    if (DQ.act) DQ.act.got = (DQ.act.got || 0) + Math.max(0, DQ.have(outShown) - had);
    const x = DQ.addXp(r.skill, r.xp); floatXp(r.skill, x); floatItem(outShown, out[outShown] * dbl);
    S().stats[r.ev] = (S().stats[r.ev]||0)+1; DQ.qev(r.ev, outId, 1); DQ.petRoll('skill', r.skill); DQ.sfx({ cooking: 'sizzle', smithing: 'anvil', crafting: 'stitch', herbalism:'sizzle', enchanting:'cast', exploration:'start', carpentry:'wood', farming:'grind' }[r.skill]);
  }
  const made = DQ.act ? DQ.act.count : 0;
  if (DQ.act && DQ.act.limit && made >= DQ.act.limit) DQ.stopAct(false, r.walk || r.long ? `${made} ${made === 1 ? 'walk' : 'walks'} done, as planned.` : batchSay(r), true);
  else if (!DQ.canMake(r) && !DQ.supplyOut(DQ.act)) {
    const missing = missingRecipeInput(r);
    DQ.stopAct(false, missing ? `Out of ${itemName(missing).toLowerCase()}.` : 'Recipe requirements changed.');
  }
}
DQ.alchSpell = () => [...D.ALCH].reverse().find(a => DQ.lvl('magic') >= a.lvl);
function alchDone(id) {
  /* a few of one kind can go into one of the next instead of coins (js/alchemy_next.js) */
  const a = DQ.alchSpell(), it = D.ITEMS[id], turn = DQ.alchTurn(id), need = DQ.alchNeed(id), short = () => (DQ.have(id) < 1 ? `no ${it.name.toLowerCase()} left` : `not enough ${it.name.toLowerCase()} left`);
  if (a && DQ.have(id) >= need && DQ.have('rune') < a.runes && ['away', 'done'].includes(DQ.supplyOut(DQ.act))) return;
  if (!a || DQ.have(id) < need || DQ.have('rune') < a.runes || DQ.isEquipped(id)) return DQ.stopAct(false, DQ.have(id) < need ? `${short()[0].toUpperCase()}${short().slice(1)} to transmute.` : 'Out of Arcane runes.');
  DQ.take(id, need); DQ.take('rune', a.runes);
  const x = DQ.addXp('magic', a.xp); floatXp('magic', x);
  if (turn) { DQ.grant(turn.to, 1); DQ.floatAt(document.querySelector('.card.active'), `+1 ${itemName(turn.to)}`, '#f3d58a'); }
  else { const c = Math.round(it.val * a.mult); DQ.addCoins(c); DQ.floatAt(document.querySelector('.card.active'), `${ico('coin')}+${c} coins`, '#f3d58a'); }
  S().stats.alch++; DQ.sfx('cast'); if (DQ.act) DQ.act.count++;
  if (DQ.have(id) < need || DQ.have('rune') < a.runes && !DQ.supplyOut(DQ.act)) DQ.stopAct(false, DQ.have(id) < need ? `Finished: ${short()}.` : 'Out of Arcane runes.');
}
DQ.isEquipped = id => Object.values(S().equip).includes(id);

/* ---------- Combat ---------- */
/* every unique effect and companion trick counts its triggers here (transient, never saved): tests prove each one
   fires in live play, offline catch-up and forecasts, and the arena shows the moment it happens */
const fxHit = (k, n = 1) => { DQ.companionContribution?.(k); const H = DQ.effectHits = DQ.effectHits || {}; H[k] = (H[k] || 0) + n; };
DQ.fxHit = fxHit;
/* nothing is needed to start a fight any more: arrows and runes add to it (4 Dec 2026) */
DQ.fightSupplyNeed = () => null;
/* ---- The hit (owner, 4 Dec 2026) ----
   Your hit is your Attack level plus the weapon's bonus: Attack 1 with a +2 sword hits for up to 3. Sword, bow and staff
   of one tier carry the same bonus (D.weaponHit) and the same accuracy; other gear's best Accuracy and Power line adds a
   little on top. Fighting-style levels no longer set damage: they open weapons, abilities and techniques. */
const LADDER = { melee: [[4, 1], [9, 10], [16, 20], [25, 30], [36, 40], [50, 50], [66, 60]], ranged: [[6, 1], [12, 10], [20, 20], [30, 30], [42, 40], [56, 50], [72, 60]], magic: [[5, 1], [11, 10], [19, 20], [29, 30], [41, 40], [55, 50], [70, 60]] };
const along = (pts, v, xi, yi) => { let a = pts[0], b = pts[1]; for (let i = 1; i < pts.length; i++) { a = pts[i - 1]; b = pts[i]; if (v <= b[xi]) break; } return a[yi] + (v - a[xi]) * (b[yi] - a[yi]) / (b[xi] - a[xi]); };
/* the tier a weapon stands at, as an equip level, read from its own style's ladder so named weapons keep their standing */
D.weaponTier = it => { if (!it || it.slot !== 'weapon') return 0; const b = it.b0 || it.b || {}, st = it.style || 'melee';
  const v = st === 'ranged' ? b.rng || 0 : st === 'magic' ? b.mag || 0 : (b.atk || 0) / (it.wtype === 'dagger' ? 1.15 : it.wtype === 'hammer' ? .8 : 1);
  return Math.max(1, Math.min(120, along(LADDER[st], v, 0, 1))); };
D.weaponHit = it => it && it.slot === 'weapon' ? 2 + Math.round(D.weaponTier(it) * .2) : 0;
D.weaponAcc = it => it && it.slot === 'weapon' ? Math.round(along(LADDER.melee, D.weaponTier(it), 1, 0)) : 0;
/* arrows are no longer needed to shoot; a loaded quiver adds a little to each shot */
D.arrowHit = it => it && it.slot === 'ammo' ? 1 + Math.floor((it.tier || 0) / 2) : 0;
/* Gear speaks one language now: Accuracy (atk), Attack (str, added to your hit), Defence (def) and Spell power (mag).
   Each item's old line (kept as b0) is rewritten once: a weapon to its tier's Accuracy and Attack whatever its kind,
   arrows to their Attack, other pieces to their best accuracy line, a quarter of their old power, and their magic as
   spell power. Run wherever creatures are rescaled, after every file has added its items. */
D.unifyGear = () => { for (const it of Object.values(D.ITEMS)) { if (!it || !it.b || it.b0) continue; const o = it.b, n = {};
  if (it.slot === 'weapon') { it.b0 = o; n.atk = D.weaponAcc(it); n.str = D.weaponHit(it); if (o.def) n.def = o.def; if (it.style === 'magic') n.mag = o.mag || 0; }
  else if (it.slot === 'ammo') { it.b0 = o; n.str = D.arrowHit(it); }
  else { it.b0 = o; const acc = Math.max(o.atk || 0, o.rng || 0, o.mag || 0), pow = Math.max(o.str || 0, o.rngStr || 0); if (acc) n.atk = acc; if (pow) n.str = Math.max(1, Math.round(pow / 4)); if (o.def) n.def = o.def; if (o.mag) n.mag = o.mag; }
  it.b = n; } };
DQ.pstats = () => {
  const st = DQ.weaponStyle(), b = DQ.bonus(), L = DQ.lvl, sty = S().style, A = DQ.attackLvl();
  const stance = sty[st], defStance = false;
  /* Athleticism's Speed and Dodge work on time and on specials (combatInterval, monsterAttack), never these two rolls */
  const defRoll = (L('defence') + 8 + (defStance ? 3 : 0)) * (64 + b.def);
  const KS = (D.STYLE_TUNE && D.STYLE_TUNE.level) || 1, e = A * KS + 8 + (stance === 'accurate' ? 3 : 0);
  let acc = e * (64 + b.atk), max = A + b.str + (stance === 'aggressive' ? 1 : 0);
  const T = DQ.tech ? DQ.tech(st) : { dmg: 0, acc: 0, dr: 0, special: 0, free: 0 }; acc *= 1 + T.acc;
  const f = DQ.fx(), raw = max * (1 + f.dmg + T.dmg) * DQ.buffMult('weak'); max = Math.max(1, Math.round(raw));
  return { style: st, acc, max, maxRaw: raw, base: A, gear: b.str, defRoll, red: Math.min(.75, b.def / (b.def + 320) + f.dr + T.dr), spell: DQ.castSpell ? DQ.castSpell() : null, tech: T };
};
/* what a spell's bolt (or a lingering one's burn) does when it lands: health, XP and the number over the creature */
const spellHit = (m, f, sp, sd, o) => { const HS = DQ.hpScale(m), sxp = Math.min(sd, Math.max(0, f.hp)) / HS; f.hp -= sd;
  /* the cast is told first: the stage works out when the bolt lands (UI.spellLand) and the number, in the spell's colour, waits for it */
  if (!o.tick && !DQ.sim.on && !DQ.forecasting) DQ.emit('spellcast', { id: sp.id, name: sp.name, el: o.el, dmg: sd, weak: o.weak, resist: o.resist, shape: o.shape || null });
  DQ.splat('foe', sd || sp.name, (sd ? 'hit ' + (o.weak ? 'weak' : o.resist ? 'resist' : 'spell') : 'miss') + ' el-' + o.el, 470); if (!o.tick) DQ.sfx('cast');
  if (sxp) { f.heroXp = (f.heroXp || 0) + DQ.addXp('magic', sxp * D.ATTR_XP.style); bank(f, sxp); } };
/* ---- The equipped spell ----
   One spell rides along with any weapon and casts itself on its own timer (D.SPELL_CAST), a few runes a cast. Its hit
   comes from Magic level and the spell, with robes' magic bonus on top; out of runes it rests and the fight goes on. */
/* the road to Old Tusk was the game's longest plain grind (about 45 minutes of training for one boss); the owner asked
   for the same fight in half the wait (4 Dec 2026), so Mossbarrow's ordinary creatures teach twice as fast */
D.TRAIN_PACE = { mossbarrow: 2 };
D.SPELL_CAST = 7200;
D.SPELL_SHAPE = D.SPELL_SHAPE || {}; // spell_shapes.js: what each way of casting does
DQ.spellOn = () => S().spellOn !== false;
DQ.spellKnown = () => { const sp = D.SPELLS.find(s => s.id === S().spell); return sp && DQ.lvl('magic') >= sp.lvl ? sp : [...D.SPELLS].reverse().find(s => DQ.lvl('magic') >= s.lvl) || null; };
/* a cast that costs nothing needs no rune in the pack either, so the last free one still goes (n: which cast of the fight) */
DQ.castFree = n => { const sh = D.SPELL_SHAPE && D.SPELL_SHAPE[DQ.spellShape()]; return n % 3 === 0 && (S().abilities || []).includes('thrift') || !!(sh && sh.free && n % sh.free === 0); };
DQ.castSpell = () => { if (!DQ.spellOn()) return null; const sp = DQ.spellKnown(); return sp && (DQ.have('rune') >= DQ.spellCost(sp) || DQ.fight && DQ.castFree((DQ.fight.casts || 0) + 1)) ? sp : null; };
DQ.spellMax = sp => { if (!sp) return 0; const T = DQ.tech ? DQ.tech('magic') : { dmg: 0 }, f = DQ.fx(); return Math.max(1, Math.round((DQ.lvl('magic') * .6 + sp.max * .45 + DQ.bonus().mag / 12) * (1 + f.dmg + T.dmg) * DQ.buffMult('weak'))); };
DQ.spellEvery = sp => Math.round(((sp && sp.cast) || D.SPELL_CAST) * (DQ.ability && DQ.ability('attune') ? .75 : 1) * ((D.SPELL_SHAPE[DQ.spellShape()] || {}).slow || 1));
/* ---- Creature health under the new hit ----
   Hits grew (a level-18 hero hit for 8, now about 22) while the hero's health and what creatures hit for stayed, so each
   creature's health is multiplied by how much a plain hero of its level gained: every fight takes as long as it did.
   XP and healing that count damage dealt are divided by the same figure, so levelling and lifesteal keep their pace. */
const oldMax = Lv => { const P = along(LADDER.melee, Math.min(60, Lv), 1, 0), tierP = [...LADDER.melee].reverse().find(t => t[1] <= Lv) || LADDER.melee[0]; return Math.floor(2 + (Lv * 4 / 3 + 8) * (64 + Math.round(tierP[0] * .85)) / DMG_DIV); };
const newMax = Lv => { const tierP = [...LADDER.melee].reverse().find(t => t[1] <= Lv) || LADDER.melee[0]; return Lv + 2 + Math.round(tierP[1] * .2); };
D.hitGrowth = Lv => { Lv = Math.max(1, Math.min(99, Lv)); return (newMax(Lv) + 1) / (oldMax(Lv) + 1); };
D.foeLevel = m => { const req = m.boss && m.boss.req || m.mini && m.mini.req; return Math.max(1, Math.round((req || m.cl * .8) / 1.15)); };
/* run once every creature is defined (page load, a new or loaded hero, the start of a fight); a creature is scaled once */
D.rescaleFoes = () => { D.unifyGear(); for (const m of Object.values(D.MON)) { if (m.hs != null) continue; m.hs = D.hitGrowth(D.foeLevel(m)); m.hp0 = m.hp; m.hp = Math.max(1, Math.round(m.hp * m.hs)); if (m.unedged) m.unedged = { ...m.unedged, hp0: m.unedged.hp }; } };
DQ.hpScale = m => (m && m.hs) || 1;
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => D.rescaleFoes());
const hitChance = (acc, def) => clamp(acc > def ? 1 - (def + 2) / (2 * (acc + 1)) : acc / (2 * (def + 1)), .05, .95);
/* Defence and Health are attributes (owner, 4 Dec 2026): no stance trains them and neither has a page. Each blow banks
   a share for both; Health is paid when the creature falls, Defence half on every blow turned aside and the rest for
   coming through the fight. Weapon, Defence and Health each take 4/3 a point of damage: the pace a hero who used to
   alternate Train Melee and Train Defence kept all three at. */
D.ATTR_XP = { style: 4 / 3, defence: 4 / 3, hitpoints: 4 / 3 };
DQ.xpSplit = st => [[st === 'ranged' ? 'ranged' : st === 'magic' ? 'magic' : 'melee', D.ATTR_XP.style]];
const bank = (f, x) => { f.dxp = (f.dxp || 0) + x * D.ATTR_XP.defence; f.hxp = (f.hxp || 0) + x * D.ATTR_XP.hitpoints; };
const payBlock = f => { if (f.dxp > 0) { const x = f.dxp / 2; f.dxp -= x; f.heroXp = (f.heroXp || 0) + DQ.addXp('defence', x); } };
const payWin = f => { if (f.dxp > 0) { f.heroXp = (f.heroXp || 0) + DQ.addXp('defence', f.dxp); f.dxp = 0; } if (f.hxp > 0) { f.heroXp = (f.heroXp || 0) + DQ.addXp('hitpoints', f.hxp); f.hxp = 0; } };
/* Second wind (owner, 4 Dec 2026): from Health 20 it is automatic. Once a fight, when health is at the retreat floor
   and food has not lifted it, the hero rallies to half health instead of leaving; it works away and in forecasts. */
D.SECOND_WIND = { lvl: 20, to: .5 };
/* how it comes is a choice on the board from Health 50 (js/stances.js, DQ.windNow): how often in a fight, back to how
   much, and any harder blows after it; always a little over the retreat floor, so it is never wasted */
const secondWind = f => { const W = DQ.windNow() || D.SECOND_WIND; if (!f || (f.sw || 0) >= (W.times || 1) || DQ.lvl('hitpoints') < D.SECOND_WIND.lvl || S().hp <= 0 || S().hp > DQ.maxHp() * retreatFloor()) return false;
  f.sw = (f.sw || 0) + 1; const to = Math.round(DQ.maxHp() * Math.max(W.to, retreatFloor() + .08)), h = to - S().hp; if (h <= 0) return false; S().hp = to; if (W.blows) f.swing = W.blows; if (!DQ.forecasting) S().stats.rallies = (S().stats.rallies || 0) + 1;
  if (!DQ.sim.on && !DQ.forecasting) { DQ.splat('you', 'Second wind +' + h, 'heal', 950); DQ.log(W.log && retreatFloor() < .3 ? W.log : `Second wind: you’re back to ${W.log ? 'nearly ' : ''}half your health.`, 'good'); } return true; };

/* every cooked dish that heals is fight food (owner, 29 Nov 2026, systems pass): fish and bread, and the pies, stews and
   Hunting's roasts too; raw crops are not. The list is built once, after every data file has loaded. */
let FOOD_IDS = null, FOOD_N = 0;
DQ.foodIds = () => { const ids = Object.keys(D.ITEMS); if (!FOOD_IDS || ids.length !== FOOD_N) { FOOD_N = ids.length; FOOD_IDS = ids.filter(id => D.ITEMS[id].type === 'food' && D.ITEMS[id].heal > 0); } return FOOD_IDS; };
DQ.foods = () => DQ.foodIds().filter(id => DQ.have(id)).sort((a, b) => D.ITEMS[a].heal - D.ITEMS[b].heal);
/* A first fight against a town boss allows D.BOSS_MEALS meals, by hand or by Auto-eat, live, away and in forecasts; the
   count is the fight's own (f.meals), and once that boss has been beaten there is no limit (owner, 25 Dec 2026). */
DQ.mealCap = m => m && m.boss && !(S().towns[m.town] && S().towns[m.town].boss) && !(S().beast.kills[m.id] > 0) ? D.BOSS_MEALS : Infinity;
DQ.mealsLeft = (f = DQ.fight) => f ? Math.max(0, DQ.mealCap(D.MON[f.id]) - (f.meals || 0)) : Infinity;
/* Auto-eat's chosen food (settings.eatPick), '' for Best fit; an id that is no longer a food reads as Best fit */
DQ.eatPick = () => { const id = S().settings.eatPick; return id && D.ITEMS[id] && D.ITEMS[id].heal ? id : ''; };
const canEat = () => (DQ.eatPick() ? DQ.have(DQ.eatPick()) > 0 : DQ.foods().length > 0) && DQ.mealsLeft() > 0;
DQ.eat = (id, auto) => {
  const it = D.ITEMS[id]; if (!it || !it.heal || !DQ.have(id)) return false;
  if (DQ.mealsLeft() <= 0) { if (!auto) DQ.toast(`You’ve eaten ${D.BOSS_MEALS} times in this fight, and that’s the limit until you’ve beaten ${D.MON[DQ.fight.id].boss.short}`); return false; }
  if (S().hp >= DQ.maxHp() && !auto) { DQ.toast('You are already at full health'); return false; }
  DQ.take(id, 1); if (DQ.fight) DQ.fight.meals = (DQ.fight.meals || 0) + 1; const h = Math.min(Math.round(it.heal * (1 + DQ.fx().heal)), DQ.maxHp() - S().hp); S().hp += h;
  DQ.floatAt(document.querySelector('.hud .hp'), `${ico('heart')}+${h} health`, '#5cc08a'); DQ.sfx('eat');
  if (DQ.sim.on) DQ.sim.eaten = (DQ.sim.eaten || 0) + 1; else DQ.log(`You eat the ${it.name.toLowerCase()} and recover ${h} health.`, 'good');
  return true;
};
function autoEat() {
  const s = S().settings; if (!s.autoEat) return;
  const max = DQ.maxHp(); if (S().hp > max * s.eatAt / 100) return;
  if (DQ.mealsLeft() <= 0) return;
  /* the food the player picked for Auto-eat is the only one it eats; with none of it left it eats nothing until they pick
     again (owner, 27 Dec 2026: "you choose what auto-eat does"). No pick is Best fit, as before */
  const pick = DQ.eatPick(); if (pick) { if (DQ.have(pick)) DQ.eat(pick, true); return; }
  let foods = DQ.foods(); if (!foods.length) { if (!DQ.buyFood()) return; foods = DQ.foods(); }
  const miss = max - S().hp, fit = foods.filter(f => D.ITEMS[f].heal <= miss).pop() || foods[0];
  DQ.eat(fit, true);
}
function die() {
  /* first-armour protection (js/town_second_key.js): a hero who has never worn armour gets away on 1 health; never in a forecast */
  if (DQ.firstArmourGuard && DQ.firstArmourGuard()) return;
  /* recovering after a defeat: five minutes, shortened by Athleticism's Recovery (js/athletics.js); no fighting, other work at half speed */
  const rest = DQ.defeatRest ? DQ.defeatRest() : 5 * 60000, restWords = rest === 5 * 60000 ? 'five minutes' : DQ.restWords ? DQ.restWords(rest) : 'a while';
  if (!DQ.forecasting) S().recoveryLeft = rest;
  DQ.stopAct(true, `Defeated in combat. No fighting for ${restWords}.`);
  S().hp = DQ.forecasting ? DQ.maxHp() : 0; S().stats.deaths++; DQ.achDirty = true;
  if (!DQ.sim.on) { DQ.log(`You were defeated. No fighting for ${restWords}; other work goes at half speed.`, 'bad'); DQ.sfx('death'); }
  else DQ.sim.died = true;
  DQ.notify({ kind: 'death', key: 'death', icon: 'skull', col: '#e2574c', title: 'You were defeated', text: `No fighting for ${restWords}. Skills still work, at half speed.`, sound: false, ttl: 10000 });
}
DQ.splat = (side, text, kind, delay) => { if (!DQ.sim.on) DQ.emit('splat', side, text, kind, delay); };

/* Tracking (20 Nov 2026, owner): a tracked creature takes a few seconds to find before each fight. Those rounds
   pass with no attacks either way, so a chosen target costs some kill rate, live and away alike. */
DQ.TRACK_MS = 4000;
DQ.trackMs = () => { const t = DQ.uniqueFx && DQ.uniqueFx().tracker; return Math.round(DQ.TRACK_MS * (t ? 1 - t.cut : 1)); }; /* the Wanted board's tricorn (js/wanted_pieces.js) */
DQ.trackRounds = () => Math.max(1, Math.round(DQ.trackMs() / Math.max(600, DQ.combatInterval())));
/* a breath between targets (owner, 6 Dec 2026: "It can take a little longer in between fighters if it means the game
   looks better", then "go through all places in skills and use the same logic where the character could pause if it
   means it gives animations and the new thing time to load"): after a kill the next creature of a fight that is not
   tracked, after a run of logs the next tree, after a run of ores the next rock, waits a short rest at the start of the
   next action (`a.rest`, in ms), so the stage can play the fall and the new one arriving. Nobody works or attacks
   meanwhile. The rests are free: see complete().
   Decided here so live play, time away and forecasts agree; js/work_progress_rules.js keeps the same runs and draws the
   fall in exactly this time (tests/work-progress.cjs checks they match). */
DQ.REST_MS = { fight: { normal: 1200, mini: 1600, boss: 2000 }, wood: 2350, mine: 1550 };
DQ.TARGET_RUN = { wood: [5, 8, 'fell'], mine: [6, 10, 'break'] };
DQ.fightRest = m => DQ.REST_MS.fight[m && m.boss ? 'boss' : m && m.mini ? 'mini' : 'normal'];
/* the n-th tree (rock) of an activity falls after this many yields: the same seeded hash as WORK_PROGRESS.fellAt */
DQ.targetRunAt = (kind, key, n) => { const r = DQ.TARGET_RUN[kind]; if (!r) return Infinity; const s = r[2] + '|' + key + '|' + n; let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return r[0] + (h >>> 0) % (r[1] - r[0] + 1); };
/* how far into its rest the current action is (0 when it has none or the rest is over) */
DQ.restLeft = (a = DQ.act, now = Date.now()) => a && a.rest > 0 ? Math.max(0, a.rest - (now - a.t0)) : 0;
/* how far the work itself has got, the rest left out: 0 through the rest, 1 when the action completes */
DQ.workFrac = (a = DQ.act, now = Date.now()) => { if (!a || !a.dur) return 0; const r = Math.min(a.rest || 0, a.dur - 1); return Math.max(0, Math.min(1, (now - a.t0 - r) / (a.dur - r))); };
function combatRound() {
  if (DQ.tacticalRetreat?.()) return;
  if (DQ.unattended?.() && !DQ.forecasting && S().hp <= DQ.maxHp() * retreatFloor()) {
    autoEat(); secondWind(DQ.fight);
    if (S().hp <= DQ.maxHp() * retreatFloor()) return withdraw('at low health');
  }
  if (DQ.fight && DQ.fight.tracking > 0) { DQ.fight.tracking--; return; }
  const f = DQ.fight, m = D.MON[f.id], ps = DQ.pstats(), A = DQ.tacticalAbility || DQ.ability, U = DQ.uniqueFx(), RX = DQ.rareFx(), rx = k => RX && RX.fx === k; DQ.lastFoe = f.id; f.round++; f.pa = (f.pa || 0) + 1;
  const sty = ps.style, W = D.WTYPES[D.weaponType()], mhp = m.hp;
  /* an empty quiver loads itself from the pack, the most common arrows first (owner, 11 Dec 2026: "auto-equip the
     lowest-rarity ammo ... auto top-up"); live, away and in forecasts alike */
  if (sty === 'ranged' && !DQ.throwsKnives() && !(S().ammo.n > 0) && !(S().ammo.id && DQ.have(S().ammo.id))) DQ.autoLoadAmmo();
  if (sty === 'ranged' && S().ammo.id && !DQ.throwsKnives()) { /* throwing knives use no arrows (js/weapon_kinds.js) */
    /* arrows are a bonus now: a loaded quiver adds to each shot and empties as you shoot; an empty one never stops the fight */
    if (S().ammo.n <= 0 && DQ.have(S().ammo.id)) { const n = Math.min(DQ.have(S().ammo.id), 500); DQ.take(S().ammo.id, n); S().ammo.n += n; }
    if (S().ammo.n > 0 && !(ps.tech && ps.tech.free && chance(ps.tech.free))) S().ammo.n--;
    if (S().ammo.n <= 0 && !DQ.have(S().ammo.id)) { const was = S().ammo.id; S().ammo = { id: null, n: 0 }; delete S().equip.ammo;
      if (!DQ.autoLoadAmmo() && !DQ.sim.on && !DQ.forecasting) DQ.log(`Out of ${D.ITEMS[was] ? D.ITEMS[was].name.toLowerCase() : 'arrows'}. You shoot plain shafts until you have more arrows.`); }
  }
  const ownType = ps.dtype || W.dtype, dtype = DQ.countsAs(m, f, ownType); f.lastEl = dtype; /* a combat art can change the damage type (combat_arts.js), and an element on the weapon counts when it finds the weak spot (js/attune.js) */
  /* Hollow King changes form */
  if (m.id === 'hollowking') { const ph = f.hp > mhp * 2 / 3 ? 0 : f.hp > mhp / 3 ? 1 : 2; if (ph !== f.phase) { f.phase = ph; if (!DQ.sim.on) DQ.log(`The Hollow King changes! He’s now weak to ${D.HOLLOW_PHASES[ph].weak.join(' and ')}.`, 'bad'); } }
  let dealt = 0, tag = '';
  if (f.frozen && dtype !== 'fire') { f.frozen = 0; DQ.splat('you', 'Frozen', 'miss', 0); if (!DQ.sim.on) DQ.log('You’re frozen and lose your attack.', 'bad'); }
  else {
    f.frozen = 0;
    const wr = DQ.weakOf(m, f), grounded = m.id === 'zephyrion' && f.pinned > 0;
    const weak = wr.weak.includes(dtype), resist = wr.resist.includes(dtype) && !(grounded && D.PHYSICAL.includes(dtype));
    /* bosses are counter checks, not locks: a weakness helps a lot and a resistance hurts, but less than on ordinary
       monsters, so preparation matters without guaranteeing the fight (scripts/sim-bosses.cjs COUNTER=1) */
    let mult = weak ? DQ.typeMult(m, 'weak') : resist ? DQ.typeMult(m, 'resist') : 1; tag = weak ? 'weak' : resist ? 'resist' : '';
    let acc = ps.acc * W.acc * (weak ? DQ.typeRules(m).acc : 1), max = ps.max * W.dmg * mult * (1 + DQ.beastBonus(m.id)) * (m.boss || m.mini ? DQ.buffMult('boss') : 1) * DQ.guardOut(m), sure = false;
    if (f.swing > 0) { f.swing--; max *= (DQ.windNow() || {}).hit || 1; } /* the blows after a second wind that comes back swinging */
    /* ability triggers and the Opening Move (js/ability_triggers.js): OA asks whether an ability acts, slotted or opening */
    const OA = id => A(id) || (DQ.opensWith ? DQ.opensWith(id) : false);
    if (OA('aimed') && (DQ.burstReady ? DQ.burstReady('aimed', 3) : f.pa % 3 === 0)) { sure = true; max *= 1.5; }
    if (OA('power') && (DQ.burstReady ? DQ.burstReady('power', 4) : f.pa % 4 === 0)) { max *= 2; tag = 'power'; }
    if (A('execute') && f.hp < mhp * .3) max *= 1.5;
    /* the ladders' abilities (js/combat_trials.js, 4 Dec 2026): alternatives to the level abilities, never stronger than the best of them */
    if (OA('feint') && (DQ.burstReady ? DQ.burstReady('feint', 4) : f.pa % 4 === 0)) sure = true;
    if (OA('steady') && f.pa === 1) { sure = true; max *= 2; if (DQ.opensWith && DQ.opensWith('steady')) DQ.planned('steady', 'open'); }
    if (f.pa === 1 && DQ.opensWith && DQ.opensWith('bash')) { f.stun = 1; DQ.planned('bash', 'open'); }
    if (A('longshot') && f.hp > mhp * .7) max *= 1.25;
    if (A('counter') && f.turned) { max *= 1.5; f.turned = 0; }
    if (OA('overcharge') && (DQ.burstReady ? DQ.burstReady('overcharge', 5) : f.pa % 5 === 0)) { max *= 2; tag = 'power'; }
    if (A('bloodlust')) max *= 1 + .05 * Math.min(5, f.streak || 0);
    /* unique gear (data.js unique.key) */
    if (U.marked && f.pa <= 3) { sure = true; max *= 1.5; fxHit('marked'); }
    if (U.fury) { max *= 1.1 + .3 * (1 - clamp(S().hp / DQ.maxHp(), 0, 1)); fxHit('fury'); } /* always +10%, up to +40% as health falls */
    /* named weapons (js/rare_weapons.js): each applies its own signature with its own numbers */
    let everyNow = false;
    if (RX) {
      if (rx('opener') && f.pa <= RX.n) { sure = true; max *= RX.m; fxHit(RX.key); }
      if (rx('every') && f.pa % RX.n === 0) { everyNow = true; if (RX.sure) sure = true; max *= RX.m; if (RX.pierce && mult < 1) max /= mult; fxHit(RX.key); }
      if (rx('reap') && f.hp < mhp * RX.below) { max *= RX.m; fxHit(RX.key); }
      if (rx('momentum') && f.streak) { max *= 1 + Math.min(RX.cap, RX.step * f.streak); fxHit(RX.key); }
      if (rx('snowball') && f.landed) { max *= 1 + Math.min(RX.cap, RX.step * f.landed); fxHit(RX.key); }
      if (rx('quick')) { max *= 1 - RX.dmg; fxHit(RX.key); }
      if (rx('stunplus') && f.stunBonus) { max *= 1 + RX.bonus; f.stunBonus = 0; }
    }
    const defCut = Math.min(.6, (rx('breach') ? RX.d : 0) + (rx('sunder') ? f.sunder || 0 : 0)), effDef = m.def * (1 - defCut); if (defCut && rx('breach')) fxHit(RX.key);
    const mDef = (effDef + 8) * (64 + effDef);
    if (sure || Math.random() < hitChance(acc, mDef)) dealt = rnd(1, Math.max(1, Math.round(max)));
    if (dealt && A('deadeye')) dealt = Math.max(dealt, Math.ceil(max / 2));
    f.streak = dealt ? (f.streak || 0) + 1 : 0;
    if (dealt && ((OA('cleave') && (DQ.burstReady ? DQ.burstReady('cleave', 5) : f.pa % 5 === 0)) || (OA('volley') && (DQ.burstReady ? DQ.burstReady('volley', 4) : f.pa % 4 === 0)))) { dealt += rnd(1, Math.max(1, Math.round(max))); tag += ' twin'; DQ.splat('foe', OA('cleave') ? 'Cleave' : 'Volley', 'hit', 180); }
    if (dealt && A('echo') && chance(.2)) { dealt += Math.max(1, Math.round(dealt * .5)); DQ.splat('foe', 'Echo', 'hit', 180); }
    if (dealt && A('pin')) f.pinned = 2;
    if (dealt && RX) {
      if (rx('floor')) { const lo = Math.ceil(max * RX.f); if (dealt < lo) { dealt = lo; fxHit(RX.key); } }
      if (rx('crit') && chance(RX.p)) { dealt = Math.max(1, Math.round(dealt * RX.m)); tag += ' power'; fxHit(RX.key); DQ.splat('foe', RX.name, 'hit', 150); }
      if (rx('double') && chance(RX.p)) { dealt += rnd(1, Math.max(1, Math.round(max * RX.m))); tag += ' twin'; fxHit(RX.key); DQ.splat('foe', RX.name, 'hit', 180); }
      if (rx('volley') && f.pa % RX.every === 0) { for (let i = 0; i < RX.n; i++) dealt += rnd(1, Math.max(1, Math.round(max * RX.m))); tag += ' twin'; fxHit(RX.key); DQ.splat('foe', RX.name, 'hit', 180); }
      if (rx('spellshot') && chance(RX.p)) { const best = (D.SPELLS || []).filter(x => DQ.lvl('magic') >= x.lvl).pop() || (D.SPELLS || [])[0], el = best && D.SPELL_EL[best.id], wr2 = DQ.weakOf(m, f); let e = rnd(1, Math.max(1, Math.round(ps.max * RX.f))); if (el && wr2.weak.includes(el)) e = Math.round(e * 1.5); else if (el && wr2.resist.includes(el)) e = Math.max(1, Math.round(e * .5)); dealt += e; fxHit(RX.key); DQ.splat('foe', RX.name, 'hit', 200); }
      if (rx('chill') && chance(RX.p)) { f.chill = RX.n; fxHit(RX.key); }
      if (rx('stunplus') && chance(RX.p)) { f.stun = 1; f.stunBonus = 1; fxHit(RX.key); }
      if (everyNow && RX.stun) f.stun = 1;
      if (rx('sunder')) { f.sunder = Math.min(RX.cap, (f.sunder || 0) + RX.step); fxHit(RX.key); }
      if (rx('dot')) f.dot = Math.min(RX.max, (f.dot || 0) + 1);
    }
    if (dealt) f.landed = (f.landed || 0) + 1;
    if (dealt && weak && dtype !== ownType && !f.elSaid) { f.elSaid = 1; if (!DQ.sim.on && !DQ.forecasting) DQ.emit('elhit', { el: dtype, id: m.id }); }
    if (dealt && U.twin && chance(.2)) { dealt += rnd(1, Math.max(1, Math.round(max))); tag += ' twin'; fxHit('twin'); DQ.splat('foe', 'Twin cut', 'hit', 180); }
    if (dealt && U.arc && sty === 'magic' && chance(.2)) { dealt += Math.max(1, Math.round(dealt * .5)); fxHit('arc'); DQ.splat('foe', 'Arc', 'hit', 180); }
    if (dealt && U.stun && chance(.12)) { f.stun = 1; fxHit('stun'); }
    if (dealt && U.poison) { f.poison = Math.min(3, (f.poison || 0) + 1); fxHit('poison'); }
    if (dealt && U.curse && sty === 'magic') { f.curse = Math.min(3, (f.curse || 0) + 1); fxHit('curse'); }
    if (dealt && DQ.artHit) dealt = DQ.artHit(ps, dealt, m, f, max);
    if (DQ.beastHeroHit) dealt = DQ.beastHeroHit(dealt, m, f);
  }
  /* XP counts the damage the creature could actually take: overkill on weak creatures teaches nothing extra */
  const HS = DQ.hpScale(m);
  const xpDealt = Math.min(dealt, Math.max(0, f.hp)) / HS * (rx('scholar') ? RX.m : 1) * (!m.boss && !m.mini && D.TRAIN_PACE[m.town] || 1); if (xpDealt && rx('scholar')) fxHit(RX.key);
  f.hp -= dealt; DQ.splat('foe', dealt, dealt ? 'hit ' + tag : 'miss', 0);
  if (dealt && (U.lifesteal || U.sovereign)) { const before = S().hp; S().hp = Math.min(DQ.maxHp(), S().hp + Math.max(1, Math.round(dealt / HS * (U.lifesteal ? .2 : .08)))); const h = Math.round(S().hp - before); if (h > 0) { fxHit(U.lifesteal ? 'lifesteal' : 'sovereign'); DQ.splat('you', '+' + h, 'heal', 300); } }
  if (dealt && rx('drain') && f.hp + dealt < mhp * RX.below) { const before = S().hp; S().hp = Math.min(DQ.maxHp(), S().hp + Math.max(1, Math.round(dealt / HS * RX.p))); const h = Math.round(S().hp - before); if (h > 0) { fxHit(RX.key); DQ.splat('you', '+' + h, 'heal', 300); } }
  if (dealt && rx('dawn') && f.pa % RX.n === 0) { const before = S().hp; S().hp = Math.min(DQ.maxHp(), S().hp + Math.max(1, Math.round(dealt / HS))); const h = Math.round(S().hp - before); if (h > 0) { fxHit(RX.key); DQ.splat('you', '+' + h, 'heal', 300); } }
  if (rx('blaze') && sty === 'magic' && dealt) { const wr = DQ.weakOf(m, f); let e = rnd(1, Math.max(2, Math.round(ps.max * RX.f))); if (wr.weak.includes('fire')) e = Math.round(e * 1.5); else if (wr.resist.includes('fire')) e = Math.max(1, Math.round(e * .5)); f.hp -= e; DQ.splat('foe', e, 'hit weak', 300); fxHit(RX.key); }
  if (U.ember && sty === 'ranged') { const wr = DQ.weakOf(m, f); let e = rnd(1, Math.max(2, Math.round(ps.max * .25))); if (wr.weak.includes('fire')) e = Math.round(e * 1.5); else if (wr.resist.includes('fire')) e = Math.max(1, Math.round(e * .5)); f.hp -= e; DQ.splat('foe', e, 'hit weak', 300); fxHit('ember'); }
  if (DQ.trick && DQ.trick('charge') && f.round === 1) { fxHit('charge'); const c = Math.max(1, Math.round(ps.max * W.dmg * .5)); f.hp -= c; DQ.splat('foe', c, 'hit power', 250); }
  if (DQ.trick && DQ.trick('ember') && f.pa % 6 === 0) { fxHit('trickember'); const wr = DQ.weakOf(m, f); let e = rnd(1, Math.max(1, Math.round(ps.max * .5))); if (wr.weak.includes('fire')) e = Math.round(e * 1.5); else if (wr.resist.includes('fire')) e = Math.max(1, Math.round(e * .5)); f.hp -= e; DQ.splat('foe', e, 'hit weak', 320); }
  DQ.sfx(sty === 'ranged' ? 'bow' : sty === 'magic' ? 'cast' : dealt ? 'hit' : 'miss');
  if (xpDealt) {
    let first = null;
    DQ.xpSplit(sty).forEach(([sk, per], i) => { const x = DQ.addXp(sk, xpDealt * per); f.heroXp = (f.heroXp || 0) + x; if (!i) first = [sk, x]; });
    bank(f, xpDealt);
    /* the XP shows when the blow visibly lands, not while the arrow or spell is still in flight (27 Nov 2026 audit) */
    if (first) { const fl = () => { const foe = document.getElementById('av-foe'); if (!(DQ.flowXp && DQ.flowXp(first[0], first[1], foe))) DQ.floatAt(foe, `${ico(first[0])}+${fmt(first[1])} XP`, D.SK[first[0]].col); }; if (DQ.ui && DQ.ui.afterImpact && !DQ.sim.on && !DQ.forecasting) DQ.ui.afterImpact(fl, DQ.battleTiming?.impact || 390); else fl(); }
  }
  /* the equipped spell casts on its own timer, whatever the weapon */
  /* the spell's timer runs on every blow, a killing one included (owner, 11 Dec 2026); it casts only at a standing creature */
  f.st = (f.st || 0) + (DQ.act ? DQ.act.dur * D.PACE[DQ.act.pace || 'steady'].speed : 2000);
  if (!DQ.sim.on && !DQ.forecasting) { const now = Date.now(), gain = DQ.act ? DQ.act.dur * D.PACE[DQ.act.pace || 'steady'].speed : 2000; f.stRate = f.stAt && now > f.stAt ? gain / (now - f.stAt) : 0; f.stGain = gain; f.stAt = now; }
  if (f.hp > 0) { const sp = DQ.castSpell();
    if (!sp) { if (DQ.spellOn() && DQ.spellKnown() && !f.dry && S().seen.spellCast && !DQ.sim.on && !DQ.forecasting) { f.dry = 1; DQ.log('Out of Arcane runes: your spell rests until you have more.'); DQ.emit('spelldry', { name: DQ.spellKnown().name }); } f.st = Math.min(f.st, DQ.spellEvery(DQ.spellKnown())); }
    else if (f.st >= DQ.spellEvery(sp)) { f.st -= DQ.spellEvery(sp); f.casts = (f.casts || 0) + 1; const shape = DQ.spellShape(), sh = (shape && D.SPELL_SHAPE[shape]) || null;
      if (!DQ.castFree(f.casts) && !(ps.tech && ps.tech.free && chance(ps.tech.free)) && !(rx('runesave') && chance(RX.p) && (fxHit(RX.key), true))) DQ.take('rune', DQ.spellCost(sp));
      /* as it's written, one bolt; the shapes (js/spell_shapes.js) send it as two, make it sure, or let it burn on */
      const el0 = D.SPELL_EL[sp.id], bolts = sh && sh.twin ? [[el0, sh.k], [DQ.spellTwin(sp, m), sh.k]] : [[el0, sh ? sh.k : 1]];
      for (const [el, k] of bolts) { if (f.hp <= 0) break;
        const wr = DQ.weakOf(m, f), weak = wr.weak.includes(el), resist = wr.resist.includes(el);
        const smax = DQ.spellMax(sp) * k * (weak ? DQ.typeMult(m, 'weak') : resist ? DQ.typeMult(m, 'resist') : 1) * (rx('runesave') ? 1 + RX.dmg : 1);
        const sAcc = (DQ.lvl('magic') * ((D.STYLE_TUNE && D.STYLE_TUNE.level) || 1) + 8) * (64 + DQ.bonus().atk) * (weak ? DQ.typeRules(m).acc : 1);
        let sd = (sh && sh.sure) || Math.random() < hitChance(sAcc, (m.def + 8) * (64 + m.def)) ? rnd(1, Math.max(1, Math.round(smax))) : 0;
        f.lastSpell = el; if (!S().seen.spellCast) S().seen.spellCast = 1;
        if (sh && sh.over) { f.burn = { n: sh.over, d: (sd + (f.burn ? f.burn.n * f.burn.d : 0)) / sh.over, el, weak, resist, name: sp.name }; /* cast again before it's burnt out, and what was left goes in with it */ if (!DQ.sim.on && !DQ.forecasting) DQ.emit('spellcast', { id: sp.id, name: sp.name, el, dmg: 0, lasts: true, weak, resist, shape }); DQ.sfx('cast'); break; }
        spellHit(m, f, sp, sd, { el, weak, resist, shape }); } }
    /* a spell that lingers does its damage over the blows after it */
    const bn = f.burn; if (bn && bn.n > 0 && f.hp > 0) { bn.n--; spellHit(m, f, { name: bn.name }, Math.max(1, Math.round(bn.d)), { el: bn.el, weak: bn.weak, resist: bn.resist, tick: true }); if (!bn.n) f.burn = null; } }
  if (f.hp <= 0) return kill(m);
  if (DQ.beastAttack) { f.hp -= DQ.beastAttack(f, m); if (f.hp <= 0) return kill(m); }
  /* the monster attacks on its own clock: faster weapons get more swings in between */
  f.mt = (f.mt || 0) + (DQ.act ? DQ.act.dur * D.PACE[DQ.act.pace || 'steady'].speed : 2000);
  const clock = (m.attackMs || 2000) * (U.slow ? 1.15 : 1) * (f.chill > 0 && rx('chill') ? 1 + RX.slow : 1); if (U.slow) fxHit('slow');
  while (f.mt >= clock && DQ.fight) { f.mt -= clock; if (monsterAttack(f, m, ps, sty) === 'dead') return; }
}
DQ.RETREAT_FLOORS = { careful: .4, steady: .25, push: .15 };
const retreatFloor = () => DQ.RETREAT_FLOORS[DQ.act?.pace || 'steady'];
function withdraw(reason) {
  if (DQ.refeed()) return 'dead'; /* out of food while you're away: the hero gets some and goes back (js/restock.js) */
  const tip = !DQ.forecasting && DQ.mostUsefulChange && DQ.act && DQ.act.kind === 'fight' ? DQ.mostUsefulChange(D.MON[DQ.act.id] ? DQ.act.id : DQ.lastFoe) : '';
  DQ.stopAct(false, `You retreated ${reason}. ${tip || 'Next time: bring more food or armour.'}`);
  return 'dead';
}
function monsterAttack(f, m, ps, sty) {
  const A = DQ.ability, U = DQ.uniqueFx(), RX = DQ.rareFx(), rx = k => RX && RX.fx === k; f.ma = (f.ma || 0) + 1;
  const stagger = f.stagger; f.stagger = 0; /* a burst landed on its wind-up (js/ability_triggers.js) */
  if (f.chill > 0) f.chill--;
  if (f.dot && rx('dot')) { const pd = f.dot * Math.max(1, Math.round(ps.max * RX.per)); f.hp -= pd; DQ.splat('foe', pd, 'hit poison', 300); fxHit(RX.key); if (f.hp <= 0) { kill(m); return 'dead'; } }
  if (f.poison) { const pd = f.poison * Math.max(1, Math.round(ps.max * .12)); f.hp -= pd; DQ.splat('foe', pd, 'hit poison', 300); fxHit('poisontick'); if (f.hp <= 0) { kill(m); return 'dead'; } }
  if (f.stun) { f.stun = 0; DQ.splat('foe', 'Stunned', 'miss', 600); return; }
  if (U.roar && !f.roared) { f.roared = 1; fxHit('roar'); DQ.splat('you', 'Roar!', 'miss', 600); return; }
  const bm = m.boss || m.mini || m.capt; let special = bm && bm.special && f.ma % bm.special.every === 0; const sp = special && bm.special;
  if (special && A('bash') && f.ma - (f.lastBash || -99) >= 8 && (!DQ.answerNow || DQ.answerNow('bash'))) { f.lastBash = f.ma; if (!DQ.forecasting) beastNote('answered', m.id); DQ.qev('special', '*'); DQ.splat('you', 'Bash!', 'miss', 600); if (!DQ.sim.on) DQ.log(`Your shield bash interrupts ${sp.name}!`, 'good'); return; }
  if (special && A('ward') && f.ma - (f.lastWard || -99) >= 6 && (!DQ.answerNow || DQ.answerNow('ward'))) { f.lastWard = f.ma; if (!DQ.forecasting) beastNote('answered', m.id); DQ.qev('special', '*'); DQ.splat('you', 'Ward', 'miss', 600); if (!DQ.sim.on) DQ.log(`Your ward absorbs ${sp.name}.`, 'good'); return; }
  /* Athleticism's Dodge (js/athletics.js): a chance to shrug the special off, so it lands as an ordinary blow (it can
     miss, it hits for an ordinary amount and leaves no freeze or hex). No roll at Dodge 1, so an untrained hero's dice
     run as before; live, away and in forecasts alike. The label is not a 'miss' splat, so the stage reads it as riding
     on the blow that follows (js/combat_motion_rules.js plan) and plays one ordinary attack. */
  if (special) { const sh = DQ.athShrug ? DQ.athShrug() : 0; if (sh > 0 && chance(sh)) { special = false; DQ.qev('special', '*'); fxHit('shrug'); DQ.splat('you', 'Shrugged off', 'resist', 600); if (!DQ.sim.on && !DQ.forecasting) DQ.log(`You duck under ${sp.name}. It lands as an ordinary blow.`, 'good'); } }
  if (DQ.trick && DQ.trick('heckle') && !f.heckled && f.ma >= 2) { f.heckled = 1; fxHit('heckle'); DQ.splat('you', 'Oi!', 'miss', 600); if (!DQ.sim.on) DQ.trickNote('heckled it into missing!', document.getElementById('av-foe')); return; }
  if (!special && rx('parry') && chance(RX.p)) { fxHit(RX.key); DQ.splat('you', RX.name, 'miss', 600); return; }
  let acc = hitChance((m.att + 8) * (64 + m.att), ps.defRoll); if (f.pinned > 0) { acc *= DQ.typeRules(m).pin; f.pinned--; } const acc0 = acc; if (U.keen) acc *= 1 - U.keen.miss;
  let taken = 0; const roll = Math.random(); if (!special && U.keen && roll >= acc && roll < acc0) fxHit('keen');
  if (special || roll < acc) {
    taken = special ? m.max * sp.mult : rnd(1, m.max);
    if (m.id === 'grubnash' && f.hp < m.hp * .5) taken *= 1.25;
    if (special) {
      taken *= DQ.buffMult('specialGuard');
      if (m.id === 'oldtusk' && sty === 'ranged') taken *= .75;
      if (m.id === 'pyrrhax' && f.lastEl === 'frost') taken *= .5;
      if (A('brace')) { taken *= .5; DQ.planned && DQ.planned('brace', 'tell'); DQ.qev('special', '*'); }
      if (stagger) taken *= 1 - DQ.TRIG_T.stagger;
      if (ps.tech && ps.tech.special) taken *= 1 - ps.tech.special;
      if (U.bulwark) { taken *= .65; fxHit('bulwark'); } else if (U.sovereign) { taken *= .8; fxHit('sovereign'); }
      if (DQ.trick && DQ.trick('cold')) { const saved=taken*.2;taken *= .8;fxHit('cold');f.companionGuard=(f.companionGuard||0)+saved;if(!f.guardShown&&!DQ.sim.on&&!DQ.forecasting){f.guardShown=true;DQ.log(`${D.PET[S().pets.active].name} softens the special attack.`, 'good');} }
      if(sp.frostMult&&f.lastEl==='frost')taken*=sp.frostMult;
      if(sp.rangedMult&&sty==='ranged')taken*=sp.rangedMult;
      /* a special knocked off its stride (stagger) leaves no freeze or hex behind */
      if(sp.freeze&&!stagger)f.frozen=sp.freeze;
      if(sp.hex&&!stagger)f.hex=sp.hex;
      if (m.id === 'frostmaw' && !stagger) f.frozen = 1;
      if (m.id === 'morwenna' && !stagger) f.hex = 4;
    } else { if (A('kite')) taken *= DQ.typeRules(m).kite; if (A('fortress')) taken *= .85; if (U.hide) { taken *= .85; fxHit('hide'); } }
    if (f.curse) { taken *= 1 - .05 * f.curse; fxHit('cursed'); }
    if (rx('guard') && (f.guarded || 0) < RX.n) { f.guarded = (f.guarded || 0) + 1; taken *= 1 - RX.red; fxHit(RX.key); }
    if (rx('rally') && S().hp < DQ.maxHp() * RX.below) { taken *= 1 - RX.red; fxHit(RX.key); }
    if (rx('dot') && RX.weaken && f.dot) taken *= 1 - RX.weaken * f.dot;
    taken *= DQ.buffMult('guard') * DQ.guardIn(m, special); /* how the hero stands (js/stances.js) */
    taken = Math.max(1, Math.round(taken * (1 - ps.red) * ({ careful: .85, steady: 1, push: 1.25 }[(DQ.act && DQ.act.pace) || 'steady'])));
  }
  if (taken && !special && U.steady) { const cap = Math.max(1, Math.round(DQ.maxHp() * U.steady.cap)); if (taken > cap) { taken = cap; fxHit('steady'); } }
  if (f.hex > 0) { f.hex--; taken += Math.max(1, Math.round(m.max * .25)); }
  if (!DQ.forecasting && DQ.unattended?.() && taken >= S().hp) return withdraw(special ? `before ${sp.name} could defeat you` : 'before a lethal hit');
  if (taken && U.thorns) { const t = Math.max(1, Math.round(taken * .35)); f.hp -= t; fxHit('thorns'); DQ.splat('foe', t, 'hit', 650); }
  if (taken && U.riposte && chance(.2)) { const r = rnd(1, Math.max(1, ps.max)); f.hp -= r; fxHit('riposte'); DQ.splat('foe', r, 'hit', 700); }
  S().hp -= taken; if (!taken) { payBlock(f); f.turned = 1; } DQ.splat('you', special ? taken + '!' : taken, taken ? 'hit' : 'miss', 900);
  if (S().hp <= 0 && A('unbreakable') && !f.unbroken) { f.unbroken = 1; S().hp = 1; DQ.splat('you', 'Unbreakable!', 'miss', 1000); }
  if (S().hp <= 0 && U.laststand && !f.last) { f.last = 1; S().hp = 1; fxHit('laststand'); DQ.splat('you', 'Last stand!', 'miss', 1000); }
  /* never from a forecast or simulation: the delayed call used to fire after the forecast flag was cleared, so the
     hero "got hurt" out loud while untouched (27 Nov 2026 audit) */
  if (taken && !DQ.sim.on && !DQ.forecasting) setTimeout(() => DQ.sfx('hurt'), 900);
  if (special && !DQ.sim.on) { DQ.log(`${m.name} unleashes ${sp.name}!`, 'bad'); DQ.emit('bossSpecial', m); }
  { const tb = m.boss || m.mini || m.capt; if (!DQ.sim.on && tb && tb.special) DQ.emit('bossTell', m, (f.ma + 1) % tb.special.every === 0); }
  if (S().hp <= 0) { die(); return 'dead'; }
  if (special && !DQ.forecasting) beastNote('answered', m.id);
  if (f.hp <= 0) { kill(m); return 'dead'; }
  autoEat();
  /* Healing draught: an emergency drink once the food is gone and health is low, at most once per fight */
  if (S().settings.autoEat && !f.drank && !canEat() && S().hp < DQ.maxHp() * .25 && DQ.have('potion_heal')) {
    f.drank = 1; const heal = DQ.brewedEffect?.('potion_heal')?.heal || .4; DQ.take('potion_heal', 1); const h = Math.min(Math.round(DQ.maxHp() * heal), DQ.maxHp() - S().hp); S().hp += h; fxHit('draught'); DQ.splat('you', 'Draught +' + h, 'heal', 950);
  }
  secondWind(f);
  if (DQ.act && S().hp <= DQ.maxHp() * retreatFloor() && !canEat()) return withdraw(DQ.mealsLeft() <= 0 ? `at low health with all ${D.BOSS_MEALS} meals eaten` : DQ.eatPick() && DQ.foods().length ? `at low health with no ${D.ITEMS[DQ.eatPick()].name.toLowerCase()} left` : 'at low health with no food left');
}
/* field-guide understanding (bestiary.js): wins whose finishing blow used a weak point, and boss specials you answered */
const beastNote = (key, id) => { const B = S().beast; const T = B[key] = B[key] || {}; T[id] = (T[id] || 0) + 1; };
function kill(m) {
  const f = DQ.fight; if (f) payWin(f);
  if (DQ.beastVictory) DQ.beastVictory(f, m);
  if (!DQ.sim.on && !DQ.forecasting) DQ.emit('foedefeated', m);
  if (f && !DQ.forecasting) { const wr = DQ.weakOf(m, f); if (f.lastEl && wr.weak.includes(f.lastEl)) beastNote('weakWins', m.id); } S().stats.kill++; if (DQ.act) DQ.act.count++;
  /* kill achievements count only creatures near your level (owner, 5 Dec 2026); the ordinary counts above are untouched */
  if (DQ.fairKill(m)) { const F = S().fairKills || (S().fairKills = { n: 0, by: {} }); F.by = F.by || {}; F.n = (F.n || 0) + 1; F.by[m.id] = (F.by[m.id] || 0) + 1; DQ.qev('fairkill', '*'); }
  const RX = DQ.rareFx(), rx = k => RX && RX.fx === k;
  const U = DQ.uniqueFx();
  const c = Math.round(rnd(m.coins[0], m.coins[1]) * DQ.coinMult() * (rx('steal') ? 1 + RX.coin : 1) * (U.wpurse ? 1 + U.wpurse.coin : 1)); DQ.addCoins(c); if (rx('steal') && c) fxHit(RX.key); if (U.wpurse && c) fxHit('wpurse');
  if (U.mend && S().hp > 0) { const h = Math.min(DQ.maxHp() - S().hp, Math.max(1, Math.round(DQ.maxHp() * U.mend.heal))); if (h > 0) { S().hp += h; fxHit('mend'); } }
  if (rx('steal') && D.ITEMS.coin_pouch && chance(RX.pouch)) DQ.give('coin_pouch', 1);
  if (rx('feast')) { const before = S().hp; S().hp = Math.min(DQ.maxHp(), S().hp + Math.round(DQ.maxHp() * RX.heal)); if (S().hp > before) { fxHit(RX.key); DQ.splat('you', '+' + Math.round(S().hp - before), 'heal', 300); } }
  const loot = c ? [`${fmt(c)} coin${c === 1 ? "" : "s"}`] : [], got = [], drops = [];
  const first = m.boss && !(S().towns[m.town] && S().towns[m.town].boss), firstMini = m.mini && !(S().minis && S().minis[m.id]);
  if (DQ.uniqueFx().fortune) fxHit('fortune');
  let extraCoins = 0;
  for (const [id, [a, b], p] of m.drops) {
    const guaranteed = (first && m.boss.first === id) || (firstMini && m.mini.first === id);
    /* weapons and armour for a skill you have not learned yet (bows before Ranged, staves before Magic) do not drop */
    if (!guaranteed && D.ITEMS[id] && (D.ITEMS[id].type === 'gear' || D.ITEMS[id].type === 'ammo') && DQ.lockedSkillFor(id)) continue;
    const uniq = !m.boss && D.ITEMS[id] && D.ITEMS[id].unique, found = S().uniqFound = S().uniqFound || {};
    let pity = false;
    if (uniq && !guaranteed && !found[id]) { const P = S().upity = S().upity || {}; P[id] = (P[id] || 0) + 1; pity = P[id] >= Math.ceil(2.5 / p); }
    /* what a tracked creature is hunted for (js/treatises.js): past certain, the rest of the chance is for a second helping */
    const pull = DQ.dropPull(m, id), odds = p * pull * DQ.buffMult('luck') * (DQ.uniqueFx().fortune ? 1.25 : 1);
    if (!(guaranteed || pity || chance(Math.min(1, odds)))) continue;
    if (uniq) { const firstCopy = !found[id]; found[id] = 1; if (S().upity) delete S().upity[id];
      if (firstCopy && !DQ.forecasting) { DQ.notify({ kind: 'unlock', key: 'unique:' + id, art: { kind: 'item', id }, icon: D.ITEMS[id].ic, col: D.ITEMS[id].col, title: `Unique find: ${D.ITEMS[id].name}`, text: `${D.ITEMS[id].unique.name}: ${D.ITEMS[id].unique.text}${D.UNIQUE_USE && D.UNIQUE_USE[D.ITEMS[id].unique.key] ? ` Good for ${D.UNIQUE_USE[D.ITEMS[id].unique.key]}.` : ''}`, action: { label: 'Compare equipment', fn: () => { DQ.ui.sel = id; DQ.ui.selFrom = 'pack'; DQ.go('character'); DQ.ui.render(false); } }, sound: 'unique', burst: true, ttl: 14000 }); S().freshUnique = id; if (DQ.journal) DQ.journal('loot', `${m.name} dropped ${D.ITEMS[id].name}. ${D.ITEMS[id].unique.name}: ${D.ITEMS[id].unique.text}`, D.ITEMS[id].ic); } }
    const n = rnd(a, b) + (pull > 1 && odds > 1 && chance(odds - 1) ? rnd(a, b) : 0), rar = D.rarityOf(guaranteed ? 0 : p); got.push(id);
    if (id === 'coin_pouch') { const cc = Math.round(rnd(m.coins[0] + 5, m.coins[1] * 3 + 10) * DQ.coinMult() * (DQ.trick && DQ.trick('comb') ? 1.5 : 1)); if (DQ.trick && DQ.trick('comb')) fxHit('comb'); extraCoins += cc; drops.push({ id, n: cc, rar, coins: true }); loot.push(`a pouch of ${fmt(cc)} coins`); continue; }
    if (id === 'treasure_chest') {
      const cc = Math.round((rnd(m.coins[1] * 5, m.coins[1] * 12) + 50) * DQ.coinMult() * (1 + .01 * DQ.thiefLvl())); extraCoins += cc; const gem = DQ.weighted(D.GEM_WEIGHTS); DQ.grant(gem); S().stats.rare++;
      if (DQ.thiefLvl() >= 30) { const g2 = DQ.weighted(D.GEM_WEIGHTS); DQ.grant(g2); drops.push({ id: g2, n: 1, rar: D.RARITY[2] }); }
      const gl = (D.TOWN_GEAR[m.town] || []).filter(g => !DQ.lockedSkillFor(g)), gi = gl.length && chance(.35) ? DQ.pick(gl) : null; if (gi) DQ.grant(gi);
      drops.push({ id, n: cc, rar, coins: true }, { id: gem, n: 1, rar: D.RARITY[2] }); if (gi) drops.push({ id: gi, n: 1, rar: D.RARITY[3] });
      loot.push(`a treasure chest (${fmt(cc)} coins, ${itemName(gem).toLowerCase()}${gi ? ', ' + itemName(gi).toLowerCase() : ''})`);
      continue;
    }
    DQ.grant(id, n); drops.push({ id, n, rar }); loot.push(`${n > 1 ? n + ' ' : ''}${itemName(id).toLowerCase()}`);
  }
  if (extraCoins) DQ.addCoins(extraCoins);
  if (!DQ.sim.on) DQ.emit('loot', m, drops, c);
  if (!DQ.sim.on) { DQ.log(`You defeat ${m.boss ? '' : 'the '}${m.name}.${loot.length ? ' ' + loot.join(', ') : ''}`, 'good'); if (loot.length) DQ.floatAt(document.getElementById('av-foe'), loot.slice(0, 2).join(', '), '#f3d58a'); /* no loot: the stage's own caption names the fall */ DQ.emit('slain'); }
  else DQ.sim.kills++;
  DQ.qev('kill', m.id); DQ.recordKill(m, got);
  /* World Life hooks (hidden recipes, towers, the museum): never in forecasts */
  if (!DQ.forecasting) { for (const h of DQ.killHooks || []) h(m); if (DQ.recipeOnKill) DQ.recipeOnKill(m); if (DQ.museumScan && (m.boss || m.mini || (S().beast.kills[m.id] || 0) <= 1)) DQ.museumScan(); }
  if (m.boss) {
    DQ.qev('boss', m.id); DQ.petRoll('boss', m.id);
    if (first) {
      const t = S().towns[m.town] || (S().towns[m.town] = { visited: true, boss: false }); t.boss = true; const next = D.TOWNS[D.TOWN[m.town].idx + 1];
      if (next && !S().towns[next.id]) S().towns[next.id] = { visited: false, boss: false };
      DQ.sfx('boss');
      DQ.notify({ kind: 'boss', key: 'boss:' + m.id, icon: 'skull', art: { kind: 'creature', id: m.id }, col: '#f3d58a', title: `${m.boss.short} is defeated`, text: (next ? `The road to ${next.name} is open.` : 'That’s all eight roads open.') + (D.BOSS_VOICES && D.BOSS_VOICES[m.id] ? ` ${D.BOSS_VOICES[m.id][0]}: “${D.BOSS_VOICES[m.id][1]}”` : ''), action: next ? { label: 'Open the map', fn: () => DQ.go('map') } : null, sound: false, burst: true, ttl: 15000 });
      DQ.log(`${m.name} falls. ${next ? 'The road to ' + next.name + ' opens.' : ''}`, 'quest');
      DQ.achDirty = true; DQ.fxDirty(); DQ.emit('travelunlock');
      /* a first victory ends the fight: no instant rematch at whatever health is left (repeat fights for loot continue) */
      if (!DQ.forecasting) { if (DQ.creatureGainXp) DQ.creatureGainXp(m); if (DQ.holdForBoss) DQ.holdForBoss(m.id); DQ.stopAct(true, `Defeated ${m.name}.`, true); return; }
    }
  }
  /* a mini-boss: the first victory is recorded and noted, and ends the fight like a boss's */
  if (firstMini) {
    S().minis = S().minis || {}; S().minis[m.id] = true;
    if (!DQ.sim.on && !DQ.forecasting) { DQ.sfx('boss'); DQ.notify({ kind: 'boss', key: 'mini:' + m.id, icon: 'skull', col: '#f3d58a', title: `${m.mini.short.charAt(0).toUpperCase() + m.mini.short.slice(1)} is defeated`, text: m.mini.won || `${D.TOWN[m.town].name} breathes a little easier.`, burst: true }); DQ.log(`${m.name} falls.`, 'quest'); }
    DQ.achDirty = true;
    if (!DQ.forecasting) { if (DQ.creatureGainXp) DQ.creatureGainXp(m); if (DQ.holdForBoss) DQ.holdForBoss(m.id); DQ.stopAct(true, `Defeated ${m.name}.`, true);
      /* its win is a note, with no pop-up to close: the stage and the queue wait only for the fall (28 Dec 2026) */
      if (DQ.releaseBossHold && !DQ.sim.on && typeof document !== 'undefined') setTimeout(DQ.releaseBossHold, Math.max(0, ((DQ.ui && DQ.ui.stageOutroUntil) || 0) - performance.now()) + 60);
      return; }
  }
  if (DQ.creatureGainXp) DQ.creatureGainXp(m);
  const next = DQ.nextEncounter && DQ.nextEncounter(m);
  if (next) {
    DQ.act.id = next.id; S().act.id = next.id; f.id = next.id; f.hp = next.hp; if (DQ.act.track) f.tracking = DQ.trackRounds(); else DQ.act.restNext = DQ.fightRest(next);
    if (!DQ.sim.on) { DQ.log(`You encounter ${/^[AEIOU]/.test(next.name) ? 'an' : 'a'} ${next.name.toLowerCase()}.`); DQ.emit('encounter', next); }
  } else { f.hp = m.hp; if (DQ.act) DQ.act.restNext = DQ.fightRest(m); }
  f.round = 0; f.burn = null; /* a lingering spell stays with the creature it was cast on */
  f.heroXp = 0; // Keep the companion cadence across consecutive encounters.
}

/* ---------- Dispatch ---------- */
function complete() {
  const a = DQ.act; if (!a) return;
  const beforeCount = a.count;
  const brew = a.kind === 'recipe' && D.RECIPES[a.id]?.skill === 'herbalism' ? D.RECIPES[a.id] : null;
  const batch = brew ? Object.keys(brew.out).map(id => [id, DQ.have(id)]) : null;
  const brewerLevel = brew ? DQ.lvl('herbalism') : 0;
  if (DQ.depthBegin) DQ.depthBegin(a); /* skill depth (js/depth.js) watches what this cycle yields */
  if (a.kind === 'recipe') recipeDone(D.RECIPES[a.id]);
  else if (a.kind === 'alch') alchDone(a.id);
  else if (a.kind === 'fight') combatRound();
  else if (a.kind === 'thieve') thieveDone(D.NODE['thieve:' + a.id]);
  else if (EXT[a.kind]) EXT[a.kind].done(a);
  else gatherDone(a.kind, D.NODE[a.kind + ':' + a.id]);
  if (DQ.depthCycle) DQ.depthCycle(a, a.count - beforeCount);
  if (a.kind === 'recipe' && a.count > beforeCount) DQ.walkDone(a.id);
  if (brew && a.count > beforeCount) for (const [id,before] of batch) DQ.recordBrew?.(id,DQ.have(id)-before,brewerLevel,DQ.recipeLvl(brew));
  DQ.companionActivity?.(a, a.count - beforeCount);
  if (a.count > beforeCount && DQ.mastTick) DQ.mastTick(a);
  DQ.checkActionUnlocks?.();
  if (!DQ.sim.on && a.kind !== 'fight') DQ.emit('workcycle', { kind: a.kind, id: a.id, quantity: a.count - beforeCount });
  /* a run of logs fells the tree, a run of ores breaks the rock: the next action starts with the rest for the new one */
  if (DQ.act === a && DQ.TARGET_RUN[a.kind] && a.count > beforeCount) { a.tgtRun = (a.tgtRun || 0) + a.count - beforeCount;
    if (a.tgtRun >= DQ.targetRunAt(a.kind, a.kind + ':' + a.id, a.tgtN || 0)) { a.tgtRun = 0; a.tgtN = (a.tgtN || 0) + 1; a.restNext = DQ.REST_MS[a.kind];
      if (!DQ.sim.on && !DQ.forecasting) DQ.emit('targetdone', { kind: a.kind, id: a.id, n: a.tgtN - 1 }); } }
  /* a standing plan can move the hero on between actions: the next mark on a thieving round (js/thief_round.js), the next town after the herd (js/herd.js) */
  if (DQ.act === a && a.moveTo) { if (a.moveTo !== a.id) { a.id = a.moveTo; if (S().act) S().act.id = a.id; a.moved = true; } delete a.moveTo; }
  if (DQ.act === a) { a.elapsed += a.dur; a.restDebt = Math.max(0, (a.restDebt || 0) - (a.repay || 0)); a.rest = a.restNext || 0; a.restNext = 0; a.repay = 0;
    /* the pauses cost nothing (owner, 6 Dec 2026: "Free pauses"): a fight's breath comes out of the next round (at most
       half of it), so the next blow lands when it always did; a tree's or rock's rest is owed and repaid by swings up to a
       30% quicker until it is paid back (a run of 5 logs or 6 ores repays it whole) */
    if (a.kind === 'fight') a.rest = Math.min(a.rest, Math.round(DQ.actDur(a) * .5));
    else if (a.rest || a.restDebt) { a.restDebt += a.rest; a.repay = Math.min(a.restDebt, Math.round((DQ.actDur(a) - a.rest) * .3)); }
    S().act && Object.assign(S().act, { count: a.count, elapsed: a.elapsed, got: a.got || 0, burnt: a.burnt || 0 }); a.dur = DQ.actDur(a); if (a.fetch) DQ.fetchTick(a); else DQ.checkRule();
    if (a.moved) { delete a.moved; if (!DQ.sim.on && !DQ.forecasting) DQ.emit('act'); } }
}

/* ---------- Travel ---------- */
DQ.travel = id => {
  if (!DQ.townUnlocked(id)) { const t = D.TOWN[id], prev = t && D.TOWNS[t.idx - 1], boss = prev && D.MON[prev.boss]; return DQ.toast(boss ? `That road isn’t open yet. Beat ${boss.boss.short} or finish restoring ${prev.name}.` : 'That road isn’t open yet.', true); }
  if (S().town === id) return DQ.toast('You are already here');
  const from = S().town; DQ.stopAct(true); S().town = id; S().towns[id].visited = true;
  DQ.sfx('travel'); DQ.log(`You travel to ${D.TOWN[id].name}.`); DQ.musicMode(id); DQ.achDirty = true; announceQuests(); DQ.emit('travel', from, id);
};

/* ---------- Shop ---------- */
/* gear for a skill you have not learned yet (Ranged, Magic) is not sold until you can use it */
DQ.lockedSkillFor = id => { const it = D.ITEMS[id]; return it && it.req ? Object.keys(it.req).find(k => D.SK[k] && !DQ.skillUnlocked(k)) || null : null; };
DQ.skillTeacher = sk => { const s = D.SK[sk]; if (!s) return ''; const q = s.quest && D.QM[s.quest];
  return q ? `${q.giver} in ${D.TOWN[q.town].name} teaches ${s.name} (“${q.name}”, from Hero ${q.adv})` : s.actionReq ? DQ.unlockHow(sk) : `${s.name} unlocks at Hero level ${s.unlock}`; };
/* Thieving's purpose (Nov 2026). A trained thief haggles, picks locks and knows where the good stuff is:
   - Silver tongue: every shop sells to you 0.15% cheaper and buys from you 0.2% dearer per Thieving level
     (about 15% off and 20% more at 99);
   - Lockpicking: treasure chests from creatures hold 1% more coins per Thieving level, with a second gem from 30;
   - Signature hauls: each target's special item turns up more often the further your level is above the target. */
DQ.thiefLvl = () => DQ.skillUnlocked && DQ.skillUnlocked('thieving') ? DQ.lvl('thieving') : 0;
DQ.buyPrice = id => { const it = D.ITEMS[id]; if (!it) return 0; const base = ((D.TOWN_PRICE || {})[S().town] || {})[id] || it.buy; return Math.max(1, Math.round(base * (1 - .0015 * DQ.thiefLvl()))); };
DQ.sellPrice = id => { const it = D.ITEMS[id]; return it ? Math.round((it.val || 0) * (1 + .002 * DQ.thiefLvl())) : 0; };
DQ.buy = (id, qty = 1) => {
  const it = D.ITEMS[id]; let price = DQ.buyPrice(id) * qty;
  const lock = DQ.lockedSkillFor(id); if (lock) return DQ.toast(`Learn ${D.SK[lock].name} first. ${DQ.skillTeacher(lock)}.`, true);
  if (it.type === 'tool') { if (DQ.have(id)) return DQ.toast('You already own that', true); qty = 1; price = DQ.buyPrice(id); }
  if (S().coins < price) return DQ.toast('Not enough coins', true);
  S().coins -= price; DQ.give(id, qty); S().stats.bought += qty; if (it.type === 'tool') S().stats.tools++;
  DQ.sfx('buy'); DQ.achDirty = true; DQ.emit('shop'); return true;
};
/* Keepsakes (adventure relics and anything marked keepsake) belong to a story and can never be sold, from any screen. */
DQ.sellable = id => { const it = D.ITEMS[id]; return !!it && it.type !== 'relic' && !it.keepsake; };
DQ.KEEPSAKE_NOTE = 'A keepsake from a quest.';
DQ.sell = (id, qty, from, bulk = false) => {
  const it = D.ITEMS[id], store = from === 'pack' ? S().inv : from === 'bank' ? S().bank : null;
  if (!it || !Number.isFinite(qty) || qty <= 0) return;
  if (!DQ.sellable(id)) { if (DQ.toast) DQ.toast(`${it.name} is a keepsake and cannot be sold`, true); return; }
  qty = Math.min(Math.floor(qty), store ? store[id] || 0 : DQ.have(id));
  if (!qty) return;
  if (DQ.wardedSale?.(id,qty,from,bulk)) { DQ.toast('A ward inscription keeps this out of bulk sales. Sell it on its own.',true); return; }
  if (store) { DQ.moveInscriptions?.(id,from,null,qty); store[id] -= qty; if (!store[id]) delete store[id]; DQ.invDirty = true; }
  else DQ.take(id, qty);
  const coins = DQ.sellPrice(id) * qty;
  DQ.addCoins(coins); S().stats.sold += qty; DQ.sfx('sell'); DQ.achDirty = true; DQ.emit('shop'); return coins;
};
DQ.junkSale = () => {
  const required = new Set();
  for (const quest of D.QUESTS.filter(q => ['active', 'ready'].includes(DQ.questState(q)))) {
    for (const objective of quest.obj) {
      if (objective.ev === 'deliver') required.add(objective.key);
      for (const task of DQ.questObjectiveTasks?.(objective) || []) {
        if (task.kind === 'recipe') for (const input of Object.keys(D.RECIPES[task.id]?.in || {})) required.add(input);
      }
    }
  }
  const equipped = new Set([...Object.values(S().equip), S().ammo.id]);
  const entries = Object.keys({ ...S().inv, ...S().bank }).filter(id => D.ITEMS[id]?.type === 'junk' && DQ.sellable(id) &&
    !equipped.has(id) && !required.has(id) && !(DQ.bundleNeeds?.(id).length) &&
    !Object.keys(D.PROJECTS || {}).some(project => DQ.projectNeed(project)[id] > 0)).map(id => [id, DQ.have(id)]);
  return { entries, quantity: entries.reduce((sum, [, n]) => sum + n, 0),
    coins: entries.reduce((sum, [id, n]) => sum + n * DQ.sellPrice(id), 0) };
};
DQ.sellJunk = () => DQ.junkSale().entries.reduce((total, [id, n]) => total + (DQ.sell(id, n) || 0), 0);

DQ.buyMax = id => {
  const item = D.ITEMS[id];
  if (!item || !Number.isFinite(item.buy) || item.buy <= 0 || DQ.shopBuyLock(id)) return 0;
  const materials = Object.entries(DQ.shopMaterialCost?.(id) || {}).map(([key, n]) => Math.floor(DQ.have(key) / n));
  // Normal stacks can overflow to the bank. Explicit item limits still bound the purchase.
  const cap = Number.isFinite(item.stackLimit) ? Math.max(0, item.stackLimit - DQ.have(id)) : Number.MAX_SAFE_INTEGER;
  return Math.max(0, Math.min(cap, item.type === 'tool' ? DQ.have(id) ? 0 : 1 : cap,
    Math.floor(S().coins / DQ.buyPrice(id)), ...materials));
};
DQ.shopBuyLock = id => {
  const item = D.ITEMS[id], locked = DQ.lockedSkillFor(id);
  if (!item) return 'Unavailable';
  if (locked) return `Learn ${D.SK[locked].name}`;
  if (item.slot && item.slot !== 'ammo') {
    const requirement = Object.entries(item.req || {}).find(([skill, level]) => D.SK[skill] && DQ.lvl(skill) < level);
    if (requirement) return `${D.SK[requirement[0]].name} ${requirement[1]}`;
  }
  return '';
};


/* ---------- Offline and catch-up simulation ---------- */
const HOUR = 3600000;
/* the full-speed band grows with Athleticism's stamina (up to an hour more at 99) and Recovery (another; owner, 25 Dec 2026: "Longer time away") */
const awayFull = () => 2 * HOUR + Math.max(0, Math.min(2 * HOUR, +(DQ.awayStamina ? DQ.awayStamina() : 0) || 0));
const awayBands = gap => {
  let remaining = Math.min(Math.max(0, gap), OFFLINE_CAP);
  return [[awayFull(), 1], [6 * HOUR, .5], [16 * HOUR, .25]].map(([duration, rate]) => {
    const real = Math.min(remaining, duration);
    remaining -= real;
    return { real, worked: real * rate };
  }).filter(band => band.real > 0);
};
DQ.OFFLINE_CAP = OFFLINE_CAP;
DQ.offlineEff = gap => awayBands(gap).reduce((sum, band) => sum + band.worked, 0);
DQ.awayFullText = () => { const m = Math.round(awayFull() / 60000); return m % 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m / 60} hours`; };
DQ.offlinePolicy = () => `First ${DQ.awayFullText()} at full speed, next 6 hours at half speed, then a quarter speed.`;
const activitySummary = a => {
  const key = a.kind + ':' + (a.area || a.id);
  if (!DQ.sim.activities[key]) {
    DQ.sim.activities[key] = { label: DQ.actLabel(a), worked: 0, xp: {}, levels: {}, items: {} };
  }
  return DQ.sim.activities[key];
};
/* Count time spent outside the app (every absence over 5 seconds), and remember the last few for the playtest report */
DQ.noteAway = (gap, eff) => {
  const st = S(); st.awayMs = (st.awayMs || 0) + gap; st.awayEff = (st.awayEff || 0) + eff;
  const t = st.tele = st.tele || { adv: {}, skill: {}, first: {}, away: [], sessions: 0 };
  t.away.push({ at: Date.now(), gap, eff }); if (t.away.length > 20) t.away.shift();
};
/* One elapsed-time budget drives live play, forecasts and offline catch-up. */
DQ.advanceTime = (effectiveMs, realMs = effectiveMs, partial = 0) => {
  let realLeft = Math.max(0, realMs), effectiveLeft = Math.max(0, effectiveMs), actions = 0;
  let progress = DQ.act ? partial : 0;
  while (realLeft > .001) {
    if (!DQ.act && !DQ.forecasting && recoveryActive() && (S().queue || []).length) DQ.advanceQueue?.(); /* queued skills carry on while the hero recovers */
    const a = DQ.act, duration = a ? Math.max(1, DQ.actDur(a)) : Infinity;
    const ratio = effectiveLeft / realLeft;
    let step = Math.min(1000, realLeft);
    if (a && ratio > 0) step = Math.min(step, Math.max(0, duration - progress) / ratio);
    if (ratio > 0) {
      for (const buff of DQ.buffs ? DQ.buffs() : []) step = Math.min(step, (buff.until - S().gameTime) / ratio);
      for (const research of S().research.active) step = Math.min(step, research.left / ratio);
    }
    if (!DQ.forecasting && recoveryActive()) step = Math.min(step, S().recoveryLeft);
    step = Math.max(.001, step);
    const worked = Math.min(effectiveLeft, step * ratio);
    if ((!a || a.kind !== 'fight') && !recoveryActive()) {
      S().hp = Math.min(DQ.maxHp(), S().hp + Math.ceil(DQ.maxHp() / 50) * (1 + DQ.fx().regen) * worked / 3000);
    }
    progress += a ? worked : 0;
    const card = DQ.sim.on && DQ.sim.activities && a ? activitySummary(a) : null;
    if (DQ.sim.on) {
      DQ.sim.elapsed += step;
      if (DQ.sim.awayStart !== undefined) DQ.sim.awayNow = DQ.sim.awayStart + DQ.sim.elapsed;
    }
    if (card) card.worked += worked;
    if (worked > 0) DQ.advanceWorld(worked);
    if (!DQ.forecasting && recoveryActive()) {
      S().recoveryLeft = Math.max(0, S().recoveryLeft - step);
      if (S().recoveryLeft < .001) {
        S().recoveryLeft = 0;
        S().hp = DQ.maxHp();
        DQ.advanceQueue?.();
      }
    }
    realLeft = Math.max(0, realLeft - step);
    effectiveLeft = Math.max(0, effectiveLeft - worked);
    if (a && DQ.act === a && progress + .001 >= duration) {
      a.dur = duration;
      if (card) DQ.sim.activeSummary = card;
      try { complete(); } finally { if (card) DQ.sim.activeSummary = null; }
      actions++;
      progress = 0;
    }
    if (DQ.act !== a) progress = 0;
    if (DQ.act) DQ.act.dur = DQ.actDur(DQ.act);
  }
  if (DQ.act) {
    DQ.act.progress = progress;
    DQ.act.t0 = Date.now() - progress;
    if (S().act) S().act.progress = progress;
  }
  return actions;
};
DQ.simulateAway = (gap, options) => {
  const bands = awayBands(gap);
  const worked = bands.reduce((sum, band) => sum + band.worked, 0);
  DQ.noteAway(gap, worked);
  return DQ.simulate(worked, Math.min(gap, OFFLINE_CAP), { ...options, bands, awayStart: Date.now() - gap });
};
DQ.simulate = (ms, real = ms, { report = false, bands = [{ real, worked: ms }], awayStart } = {}) => {
  const sim = DQ.sim = { on: true, xp: {}, items: {}, coins: 0, kills: 0, levels: [], notes: [], adv: null, ms, real, advFrom: DQ.advLvl(), eaten: 0, died: false, label: DQ.act ? DQ.actLabel() : '' };
  sim.elapsed = 0; sim.awayStart = awayStart; sim.stops = [];
  if (!DQ.forecasting) sim.trip = DQ.newTrip(); /* what it may spend on supplies, and what it did */
  if (report) sim.activities = {};
  try {
    sim.actions = 0;
    for (const band of bands) sim.actions += DQ.advanceTime(band.worked, band.real, DQ.act?.progress || 0);
    sim.stopped = !DQ.act;
  } finally { sim.on = false; }
  /* achievements earned by time away are noted without a chime: a simulation plays nothing */
  /* their coins are paid now, after the simulation, so they are added to the report here: Welcome back's coin total is
     what the purse really gained while away */
  if (!DQ.forecasting) {
    const before = S().coins;
    sim.settling = true; try { DQ.checkAch(); } finally { sim.settling = false; }
    sim.achCoins = Math.max(0, S().coins - before); sim.coins += sim.achCoins;
  }
  const summaries = new Map();
  for (const note of sim.notes.filter(n => ['level', 'adv', 'unlock', 'boss'].includes(n.kind))) {
    let n = { ...note };
    const key = n.key || n.title, previous = summaries.get(key);
    if (previous && n.kind === 'level') {
      n.from = previous.from;
      n.unlocks = [...new Set([...(previous.unlocks || []), ...(n.unlocks || [])])];
      n.title = `${D.SK[n.skill].name} levels ${n.from + 1}–${n.to}!`;
      if (n.unlocks.length) n.text = n.unlocks.join(' ');
    }
    /* several Hero levels while away become one card that still lists everything they unlocked */
    if (previous && n.kind === 'adv') {
      n.gains = [...new Set([...(previous.gains || []), ...(n.gains || [])])]; n.from = Number.isFinite(previous.from) ? previous.from : previous.to - 1;
      n.title = `Hero levels ${n.from + 1}–${n.to}!`;
      n.text = (n.gains.length ? `Unlocked: ${n.gains.join(', ')}. ` : '') + n.text.replace(/^Unlocked: [^.]*\. /, '');
    }
    summaries.set(key, n);
  }
  const keep = [...summaries.values()];
  /* every note time away raised goes to the bell and Welcome Back lists them; at most one big moment follows
     (DQ.awayNotes, js/fx.js; owner 7 Dec 2026: no backlog of pop-ups) */
  const others = sim.notes.filter(n => !['level', 'adv', 'unlock', 'boss'].includes(n.kind) || n.kind === 'unlock' && !n.key);
  sim.awayNotes = [...keep, ...others].map(n => Object.assign({}, n, { burst: false }));
  if (!DQ.forecasting && DQ.awayNotes) { const L = sim.awayNotes; setTimeout(() => DQ.awayNotes(L, !!report), 900); }
  if (!DQ.forecasting) DQ.emit('act'); return sim;
};

/* ---------- Main loop ---------- */
/* Errors inside the game loop must never freeze the game quietly: keep a record, tell the player once */
let errRun = 0, errShown = '';
DQ.errors = DQ.errors || [];
function softFail(e) {
  const msg = String(e && e.stack ? e.stack.split('\n').slice(0, 3).join(' < ') : e).slice(0, 400);
  DQ.errors.push({ at: Date.now(), msg }); if (DQ.errors.length > 20) DQ.errors.shift();
  if (errShown !== msg && !DQ.forecasting) { errShown = msg; try { console.error('[Idlewick]', msg); DQ.toast('Game hiccup: ' + msg.slice(0, 140), true); } catch (x) {} }
}
let lastTick = Date.now(), regenAcc = 0, uiAcc = 0, histAcc = 0, saveAcc = 0, achAcc = 0;
DQ.tick = () => {
  if (DQ.backgroundSince != null) return;
  const now = Date.now(), gap = now - lastTick; lastTick = now;
  if (DQ.paused) return;
  DQ.tripTick();
  if (gap > 5000) {
    /* the game was open but hidden (another Space, a minimised window, a sleeping laptop): the time is caught up by the
       same rules as time away, but only a closed game says Welcome Back (owner, 7 Dec 2026: "it should only do that
       when the game is closed"; the closed case is boot.js) */
    const sum = DQ.simulateAway(gap, { report: false }); return;
  }
  S().playtime += gap; DQ.sessMs = (DQ.sessMs || 0) + gap;
  try { DQ.advanceTime(gap, gap, DQ.act ? DQ.act.progress || 0 : 0); errRun = 0; }
  catch (e) { softFail(e); if (++errRun >= 3) DQ.stopAct(true, 'This task stopped after an error. Your hero is safe.'); }
  if ((uiAcc += gap) >= 250) { uiAcc = 0; DQ.emit('ui'); }
  if ((histAcc += gap) >= 5000) { histAcc = 0; DQ.hist.push({}); if (DQ.hist.length > 60) DQ.hist.shift(); }
  if ((achAcc += gap) >= 1500) { achAcc = 0; DQ.checkAch(); checkQuests(); }
  if ((saveAcc += gap) >= 10000) { saveAcc = 0; DQ.save(); }
};
/* pick a saved task back up: after a load, and when a trip for supplies is over */
DQ.resumeAct = s => {
  S().act = s || null; DQ.act = null;
  if (s) {
    try {
      let ok = false; const k = s.kind;
      if (k === 'recipe') ok = !!D.RECIPES[s.id]; else if (k === 'alch') ok = !!D.ITEMS[s.id]; else if (k === 'fight') ok = !!D.MON[s.id] && (D.MON[s.id].raid || D.MON[s.id].town === S().town) && (!DQ.isAnimal?.(s.id) || DQ.questWantsAnimal(s.id)); else if (EXT[k]) ok = !EXT[k].check(s.id); else ok = !!D.NODE[k + ':' + s.id] && DQ.nodeHere(D.NODE[k + ':' + s.id]);
      if (ok) { DQ.act = { kind: k, id: s.id, area: s.area || null, target: s.target || null, questTarget: !!s.questTarget, track: !!s.track, t0: Date.now(), pace: s.pace || 'steady', rule: s.rule || 'none', count: s.count || 0, got: s.got || 0, burnt: s.burnt || 0, limit: s.limit || 0, elapsed: s.elapsed || 0, lvlTarget: s.lvlTarget || (s.rule === 'level' && DQ.actSkill(s) ? Math.min(99, DQ.lvl(DQ.actSkill(s)) + 1) : 0), progress: s.progress || 0, fetch: s.fetch || null, fetchedAt: Number.isFinite(s.fetchedAt) ? s.fetchedAt : -1, preferredAmmo: s.preferredAmmo || S().ammo.id }; DQ.act.dur = DQ.actDur(DQ.act); DQ.act.t0 -= DQ.act.progress; if (k === 'fight') DQ.fight = { id: s.id, hp: D.MON[s.id].hp, round: 0, mt: 0, ma: 0, pa: 0, phase: 0, tracking: s.track ? DQ.trackRounds() : 0 }; }
    } catch (e) {}
    if (!DQ.act) S().act = null;
  }
  return !!DQ.act;
};
DQ.resumeAfterLoad = () => { DQ.resumeAct(S().act); lastTick = Date.now(); };
DQ.startLoop = () => {
  lastTick = Date.now();
  setInterval(DQ.tick, 100);
  addEventListener('pagehide', DQ.save);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      DQ.backgroundSince = lastTick;
      DQ.save();
    } else if (DQ.backgroundSince != null) {
      DQ.backgroundSince = null;
      DQ.tick();
      DQ.save();
    }
  });
};
D.FISH_IDS = D.NODES.fish.map(n => n.id);
})();
