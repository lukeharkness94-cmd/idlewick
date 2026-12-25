/* Idlewick: Athleticism (combat rework step 4 of 8; owner, 4 Dec 2026; data in js/athletics_data.js, stations drawn in
   js/work_rig.js, tests/athletics.cjs).

   The gauntlet has three courses and each trains a stat of its own: the Bags build Speed (quicker attacks), the Pendulum
   builds Dodge (a chance to shrug off a boss's special) and the Haul builds Recovery (a shorter rest after a defeat).
   Speed and Dodge had overlapped accuracy and Defence until the owner gave them their own jobs (13 Dec 2026). A lap is an ordinary
   repeating task: it pays Athleticism XP and the same XP into its course's stat, which levels on the skills' own curve
   (D.XPF, 1 to 99). The three stats and the best lap at each station are all that is saved (S.ath).

   The stats reach the game in three places only: the time between attacks (DQ.combatInterval, DQ.athMult('speed')),
   the roll that turns a special into an ordinary blow (monsterAttack, DQ.athShrug) and the rest after a defeat (die(),
   DQ.defeatRest). Athleticism never counts towards Combat level. A lap's time is rolled
   with the game's dice and never in a forecast. */
(() => {
const Q = window.DQ, D = Q.data, UI = Q.ui, S = () => Q.S, esc = Q.esc || (s => String(s));
const STATS = D.ATH_ORDER, CAP = 2e8, REST = 5 * 60000;
const num = v => typeof v === 'number' && isFinite(v) && v > 0 ? v : 0;
/* the saved state, mended in place: three tallies and the best lap (tenths of a second) at stations that exist */
const mend = st => { let z = st.ath; if (!z || typeof z !== 'object' || Array.isArray(z)) z = st.ath = {};
  const x = z.xp && typeof z.xp === 'object' && !Array.isArray(z.xp) ? z.xp : {}; z.xp = {}; for (const k of STATS) z.xp[k] = Math.min(CAP, num(x[k]));
  const b = z.best && typeof z.best === 'object' && !Array.isArray(z.best) ? z.best : {}; z.best = {}; for (const k of Object.keys(b)) if (D.ATH_STATIONS[k] && num(b[k])) z.best[k] = Math.round(b[k] * 10) / 10;
  return z; };
const Z = () => { const s = S(), z = s.ath; return z && z.xp && z.best && STATS.every(k => typeof z.xp[k] === 'number') ? z : mend(s); };
(Q.saveChecks = Q.saveChecks || []).push(st => { if (st) mend(st); });

/* ---------- the three stats ---------- */
Q.athXp = stat => (S() && (D.ATH || {})[stat] ? Z().xp[stat] : 0) || 0;
Q.athLvl = stat => (D.ATH || {})[stat] ? D.lvlOf(Q.athXp(stat)) : 1;
Q.athPct = stat => { const l = Q.athLvl(stat); if (l >= 99) return 100; const a = D.XPF[l], b = D.XPF[l + 1]; return Math.max(0, Math.min(100, (Q.athXp(stat) - a) / (b - a) * 100)); };
const FX = () => D.ATH_FX || {}; // athletics_data.js; without it the stats give nothing
/* Speed multiplies the time between the hero's attacks (js/engine.js DQ.combatInterval): 1 at Speed 1, 0.902 at 99.
   Every other stat multiplies nothing. */
Q.athMult = stat => stat === 'speed' ? 1 - (FX().speed || 0) * (Q.athLvl('speed') - 1) : 1;
/* Dodge is the chance that a boss's, mini-boss's or tower boss's special lands as an ordinary blow instead
   (js/engine.js monsterAttack): 0 at Dodge 1, 29.4% at 99 */
Q.athShrug = () => Math.max(0, (FX().dodge || 0) * (Q.athLvl('dodge') - 1));
/* Recovery shortens the rest after a defeat (js/engine.js die()) */
Q.defeatRest = () => Math.round(REST * (1 - (FX().recovery || 0) * (Q.athLvl('recovery') - 1)) / 1000) * 1000;
/* stamina (polish sweep decision 27, owner, 21 Dec 2026: "Longer full-speed time away"; 25 Dec 2026: Recovery does it too):
   the first stretch of time away that runs at full speed grows from 2 hours to 3 by Athleticism 99, and by up to another
   hour at Recovery 99, which is Recovery's use to somebody who never loses */
const hourAt = l => Math.round((Math.max(1, Math.min(99, l)) - 1) / 98 * 60) * 60000;
Q.awayStamina = () => Q.skillUnlocked && Q.skillUnlocked('athletics') ? hourAt(Q.lvl('athletics')) + hourAt(Q.athLvl('recovery')) : 0;
Q.restWords = ms => { const s = Math.round(ms / 1000), m = Math.floor(s / 60), r = s % 60; return m && r ? `${m} min ${r} s` : m ? `${m} min` : `${r} s`; };
const pct = v => { const p = Math.round(v * 1000) / 10; return (Number.isInteger(p) ? p : p.toFixed(1)) + '%'; };
/* what a stat gives right now, in plain words */
/* at +0 the line says what a level gives, never a bare "+0%" (sweep, 12 Dec 2026) */
const gain = stat => { const v = stat === 'speed' ? 1 - Q.athMult('speed') : stat === 'dodge' ? Q.athShrug() : 0; return v > 0 ? '+' + pct(v) : '+' + Math.round((FX()[stat] || 0) * 10000) / 100 + '% a level'; };
Q.athGives = stat => stat === 'speed' ? `Attack speed ${gain('speed')}` : stat === 'dodge' ? `Chance to shrug off a boss special ${gain('dodge')}` : `Time away +${hourAt(Q.athLvl('recovery')) / 60000} min at full speed. Over a defeat in ${Q.restWords(Q.defeatRest())}`;
const lowest = () => STATS.reduce((a, b) => Q.athXp(b) < Q.athXp(a) ? b : a);
Q.athAverage = () => STATS.reduce((t, k) => t + Q.athLvl(k), 0) / STATS.length;
const train = (stat, xp) => { const z = Z(), before = Q.athLvl(stat); z.xp[stat] = Math.min(CAP, z.xp[stat] + xp); const now = Q.athLvl(stat);
  if (now > before) { Q.fxDirty && Q.fxDirty(); if (!Q.sim.on && !Q.forecasting) Q.log(`${D.ATH[stat].stat} ${now}: ${Q.athGives(stat).replace(/^[A-Z]/, c => c.toLowerCase())}.`, 'good'); } };

/* ---------- laps ---------- */
const row = id => D.ATH_STATIONS[id] || null;
Q.athBest = id => (S() && Z().best[id]) || 0;
/* a lap's time: the station's par, 0.25% quicker a level of its stat, give or take 8% */
Q.athLapTime = id => { const r = row(id); if (!r) return 0; return Math.round(r.par * (1 - .0025 * ((r.full ? Q.athAverage() : Q.athLvl(r.course)) - 1)) * Q.rnd(920, 1080) / 100) / 10; };
const secs = t => t.toFixed(1) + ' s';
Q.KIND_EXT.course = {
  valid: id => !!row(id),
  skill: 'athletics', page: 'athletics', skillFor: () => 'athletics', pageFor: () => 'athletics',
  label: a => { const r = row(a.id); return r ? r.full ? 'On the gauntlet' : `${D.ATH[r.course].verb} the ${r.name.toLowerCase()}` : 'On the gauntlet'; },
  dur: id => (row(id) || { t: 4400 }).t,
  check: id => { const r = row(id); if (!r) return 'Choose a station'; if (!Q.skillUnlocked('athletics')) return `${Q.unlockHow('athletics')} to learn Athleticism`; if (Q.lvl('athletics') < r.lvl) return `Needs Athleticism ${r.lvl}`; return ''; },
  done: a => { const r = row(a.id); if (!r) return; a.count = (a.count || 0) + 1;
    const got = Q.addXp('athletics', r.xp) || 0; if (r.full) for (const k of STATS) train(k, got * r.share); else train(r.course, got);
    if (!r.full && Q.lvl('athletics') >= D.ATH_CROSS.lvl) { const low = lowest(); if (low !== r.course) train(low, got * D.ATH_CROSS.share); }
    const st = S().stats; st.laps = (st.laps || 0) + 1;
    if (Q.forecasting) return;
    Q.qev && Q.qev('lap', a.id);
    const t = Q.athLapTime(a.id), z = Z(), old = z.best[a.id];
    if (t < r.par) Q.qev && Q.qev('parlap', a.id);
    Q.onLap(a.id, t); /* a race at this station (js/gauntlet.js) */
    if (!old || t < old) { z.best[a.id] = t; if (old && !Q.sim.on) Q.log(`${r.name}: a new best, ${secs(t)} (was ${secs(old)}).`, 'good'); }
    if (Q.eggDrop) Q.eggDrop('action'); }
};
/* the field guide counts laps like any other repeating task */
if (Q.entryPerk) { const ep0 = Q.entryPerk; Q.entryPerk = (kind, star) => kind === 'course' ? `${star * 2}% faster` : ep0(kind, star); }
if (Q.mastVerb) { const mv0 = Q.mastVerb; Q.mastVerb = (kind, id) => kind === 'course' ? 'Run' : mv0(kind, id); }

/* ---------- pictures: each station whole and at rest, a 64 x 64 drawing from the work rig's own painters ---------- */
const A = Q.pixelArt;
Q.courseArtUrl = id => { const r = row(id), rig = Q.workRig; if (!r || r.full || !A || !rig || !rig.coursePaint) return ''; const url = A.fineUrl ? (key, make) => A.fineUrl(key, 3, make) : A.url; return url('course:' + id, () => { const spr = A.Spr(64, 64); rig.coursePaint(spr, D.ATH[r.course].spec, r.v, 64, 64); return spr; }); };
/* the cards and the field guide: a 32 x 32 crop of the same drawing around the thing you hit, duck or haul */
Q.courseCardUrl = id => { const r = row(id), rig = Q.workRig; if (r && r.full) { const p = A && A.GAUNTLET && A.GAUNTLET.small(); return p ? p.url : ''; } if (!r || !A || !rig || !rig.coursePaint) return ''; return A.url('coursecard:' + id, () => { const spec = D.ATH[r.course].spec, [cx, top] = rig.courseCrop(spec), spr = A.Spr(32, 32); rig.coursePaint(spr, spec, r.v, 32 - 2 * cx, -top); return spr; }); };
Q.installCourseArt = () => { if (!A || !Q.artImage || Q.artImage._course) return; const art0 = Q.artImage;
  /* cards show the drawing as drawn; the work scene's own picture (the side view) is at the hero's 3x */
  Q.artImage = (kind, id, size = 96, cls = '', alt = '', view = 'front') => { if (kind !== 'course') return art0(kind, id, size, cls, alt, view); if (view === 'side') { const u = Q.courseArtUrl(id); return u ? A.img(u, 64, 64, 192, cls, alt || id) : ''; } const nb = size >= 64 && A.nodeBigUrl && A.nodeBigUrl('course', id); if (nb) return A.img(nb, 64, 64, size, cls + ' px-big', alt || id); const u = Q.courseCardUrl(id); return u ? A.img(u, 32, 32, size, cls, alt || id) : ''; };
  Q.artImage._course = true; };
Q.installCourseArt();

/* ---------- the page ---------- */
if (!UI || !UI.V) return;
const ico = Q.ico;
let tab = null;
const set = (e, v) => { v = String(v); if (e.textContent !== v) e.textContent = v; };
UI.B.athlvl = (e, a) => set(e, Q.athLvl(a));
UI.B.athbar = (e, a) => { const w = Q.athPct(a).toFixed(1) + '%'; if (e.style.width !== w) e.style.width = w; };
/* the course button's short line (wrap sweep, 12 Dec 2026): the full sentence is the button's tooltip and the level-up log */
Q.athShort = stat => { if (stat === 'recovery') { const m = hourAt(Q.athLvl('recovery')) / 60000; return m ? `+${m} min at full speed` : 'Longer time away'; }
  const g = gain(stat); return g.endsWith('a level') ? g : `${stat === 'speed' ? 'Attack speed' : 'Shrug off'} ${g}`; }; /* untrained: the stat's name above says what grows */
UI.B.athgives = (e, a) => set(e, Q.athShort(a));
UI.B.athbest = (e, a) => set(e, Q.athBest(a) ? 'Course record ' + secs(Q.athBest(a)) : 'No lap yet');
const statRow = (k, cur) => { const C = D.ATH[k];
  return `<span class="ath-stat ${k === cur ? 'on' : ''}" style="--c:${C.col}" data-stat="${k}" data-tip="text:${esc(`${C.stat}, from ${C.name}. ${k === 'recovery' ? 'Two things. Your time away stays at full speed for longer, up to an hour more at 99. And after a defeat you can’t fight for five minutes and other work goes at half speed, and each level takes 0.8% off that.' : k === 'speed' ? `Attack speed +${Math.round((FX().speed || 0) * 1000) / 10}% a level.` : `Chance to shrug off a boss special +${Math.round((FX().dodge || 0) * 1000) / 10}% a level (mini-bosses and tower bosses too). It lands as an ordinary blow.`}`)}"><span class="ath-k">${esc(C.stat)} <b class="mono" data-b="athlvl:${k}"></b></span><span class="bar" role="img" aria-label="${esc(C.stat)} progress"><i data-b="athbar:${k}"></i></span><span class="ath-gives" data-b="athgives:${k}"></span></span>`; };
UI.V.athletics = () => {
  if (!Q.skillUnlocked('athletics')) return UI.lockedPage('athletics');
  const lap = Q.act && Q.act.kind === 'course' && row(Q.act.id), act = lap && !lap.full && lap;
  if (!tab || !D.ATH[tab]) tab = act ? act.course : (D.ATH[(row(UI.taskChoice.athletics) || {}).course] || {}).id || 'speed';
  const C = D.ATH[tab], L = Q.lvl('athletics');
  /* left to right (owner, 11 Dec 2026): the three courses in a column, each with the stat it builds, then that course's
     stations, then the picked station; the scene only while a lap runs */
  const here = k => act && act.course === k;
  const nav = `<nav class="lr-cats panel ath-tabs" role="tablist" aria-label="Courses"><div class="phead"><h2>Courses</h2></div>${STATS.map(k => { const K = D.ATH[k];
    return `<button type="button" class="lr-cat ${k === tab ? 'on' : ''}" role="tab" aria-selected="${k === tab}" data-do="athtab" data-a="${k}"><span class="lr-c-name">${esc(K.name)}${here(k) ? '<i class="lr-dot" aria-label="Running here"></i>' : ''}</span>${statRow(k, tab)}</button>`; }).join('')}<p class="ath-stamina" data-tip="text:When you’re away you work at full speed for the first 2 hours, then at half speed, then at a quarter. Athleticism 99 adds an hour to that and so does Recovery 99.">${ico('clock')}<span>Time away at full speed: <b>${esc(Q.awayFullText ? Q.awayFullText() : '2 hours')}</b></span></p></nav>`;
  const choices = C.rows.map(r => { const locked = L < r.lvl, best = Q.athBest(r.id);
    return { id: r.id, name: r.name, artKind: 'course', artId: r.id, yieldId: null, locked, blocked: locked, reason: locked ? `Needs Athleticism ${r.lvl}` : '', short: locked ? 'Lv ' + r.lvl : '',
      caption: best ? `Course record ${secs(best)}` : `Level ${r.lvl}, ${(Q.durFor('course', r.id) / 1000).toFixed(1)}s`,
      /* the XP a lap pays sits in the selected station's detail: a row shows its picture, name and one caption (Open journal, 7 Dec 2026) */
      /* a locked station says nothing about itself (AGENTS.md section 4): only its level */
      info: locked ? '' : `<p>${esc(r.text)}</p><p class="activity-metrics">${(r.xp * Q.xpMult('athletics')).toFixed(1)} XP, ${(Q.durFor('course', r.id) / 1000).toFixed(1)}s</p><p class="activity-metrics" data-tip="text:Each lap pays Athleticism XP and the same again towards ${esc(C.stat)}.${L >= D.ATH_CROSS.lvl ? ' A tenth more goes to your lowest stat.' : ''}"><span data-b="athbest:${r.id}"></span>, par ${secs(r.par)}</p>${UI.raceLine ? UI.raceLine(r.id) : ''}` }; });
  if (!choices.some(c => c.id === UI.taskChoice.athletics)) UI.taskChoice.athletics = (act && act.course === tab ? act : [...C.rows].reverse().find(r => L >= r.lvl) || C.rows[0]).id;
  return UI.taskPanel('athletics', C.name, 'course', choices, 'Run').replace('activity-workspace task-panel lr-flow lr-list">', `activity-workspace task-panel lr-flow">${nav}`)
    .replace('<h2>Stations</h2>', `<h2>${esc(C.name)}</h2>`);
};
UI.DO.athtab = k => { if (!D.ATH[k]) return; tab = k; UI.taskChoice.athletics = null; UI.render(false); };
/* open the page on a station (the Now card, the field guide, the queue) */
UI.focusCourse = id => { const r = row(id); if (!r || r.full) return Q.go('athletics'); tab = r.course; UI.focusTask('athletics', id); };
})();
